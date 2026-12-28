import json
import re
import time
from collections import defaultdict, deque
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from app.core.security import require_workspace_access
from app.db.database import get_db, log_activity
from app.schemas.workspace import ChatRequest, ChatResponse, SearchRequest, SearchResponse
from app.services.openrouter import generate_chat_completion, stream_chat_completion
from app.services.retrieval import retrieve_citations

router = APIRouter(prefix="/workspaces/{workspace_id}", tags=["query"])

WORKSPACE_QUERY_QUOTA = 1000
RATE_LIMIT_REQUESTS = 60
RATE_LIMIT_WINDOW_SECONDS = 60
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def _enforce_workspace_limits(ws, workspace_id: str, auth_mode: str) -> None:
    """Enforce workspace lifecycle status, query quota, and per-minute rate limit."""
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found.")
    if ws["status"] == "Paused":
        raise HTTPException(status_code=423, detail="Workspace is paused.")
    if auth_mode == "api_key" and ws["status"] != "Live":
        raise HTTPException(
            status_code=403,
            detail="Workspace is in Draft mode. Set workspace status to Live to accept external API key requests.",
        )
    if ws["queries_used"] >= WORKSPACE_QUERY_QUOTA:
        raise HTTPException(
            status_code=429,
            detail=f"Workspace query quota reached ({WORKSPACE_QUERY_QUOTA} queries).",
            headers={"Retry-After": "3600"},
        )

    now = time.monotonic()
    bucket = _rate_buckets[workspace_id]
    while bucket and now - bucket[0] >= RATE_LIMIT_WINDOW_SECONDS:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_REQUESTS:
        retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - bucket[0])))
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please retry shortly.",
            headers={"Retry-After": str(retry_after)},
        )
    bucket.append(now)


def _format_plain_text(text: str) -> str:
    """Strip raw Markdown symbols while preserving clean paragraphs and line spacing."""
    text = re.sub(r"【[^】]+】", "", text)
    text = re.sub(r"(?m)^#{1,6}\s+(.+)$", r"\n\1", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"(?<!\w)\*([^*\n]+)\*(?!\w)", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _prepare_chat_prompt(workspace_id: str, question: str, auth_mode: str):
    with get_db() as conn:
        ws = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        _enforce_workspace_limits(ws, workspace_id, auth_mode)
        citations = retrieve_citations(conn, workspace_id, question, limit=4)

    if citations:
        context = "\n\n".join(
            f"[{c.source_name}{f' p.{c.page}' if c.page else ''}]: {c.excerpt}"
            for c in citations
        )
        user_content = (
            f"Use the following workspace source excerpts to answer the question.\n\n"
            f"{context}\n\nQuestion: {question}"
        )
        supported = True
    else:
        user_content = question
        supported = False

    messages = [
        {
            "role": "system",
            "content": (
                f"{ws['assistant_instructions']} "
                "Format your response as clean, readable plain text using well-spaced paragraphs. "
                "Do NOT use Markdown syntax (no #, ##, **, *, backticks, or 【...】 citation brackets). "
                "Separate sections with blank lines and write natural, clear sentences. "
                "If no workspace sources are provided, still answer helpfully or state clearly that no sources are uploaded yet."
            ),
        },
        {"role": "user", "content": user_content},
    ]
    return messages, citations, supported


@router.post("/chat", response_model=ChatResponse)
async def chat_workspace(
    workspace_id: str,
    payload: ChatRequest,
    auth_mode: str = Depends(require_workspace_access),
) -> ChatResponse:
    messages, citations, supported = _prepare_chat_prompt(workspace_id, payload.question, auth_mode)
    raw_answer, model_used = await generate_chat_completion(messages=messages)
    answer = _format_plain_text(raw_answer)

    with get_db() as conn:
        conn.execute(
            "UPDATE workspaces SET queries_used = queries_used + 1 WHERE id = ?",
            (workspace_id,),
        )
        log_activity(conn, workspace_id, f"Query answered via {model_used}")

    return ChatResponse(
        workspace_id=workspace_id,
        answer=answer,
        supported=supported,
        model=model_used,
        citations=citations,
    )


@router.post("/chat/stream")
async def chat_workspace_stream(
    workspace_id: str,
    payload: ChatRequest,
    auth_mode: str = Depends(require_workspace_access),
) -> StreamingResponse:
    messages, citations, supported = _prepare_chat_prompt(workspace_id, payload.question, auth_mode)

    async def event_stream():
        meta = {
            "type": "meta",
            "supported": supported,
            "citations": [c.model_dump() for c in citations],
        }
        yield f"data: {json.dumps(meta)}\n\n"

        full_text = ""
        model_used = "openrouter"
        async for delta, model in stream_chat_completion(messages=messages):
            full_text += delta
            model_used = model
            yield f"data: {json.dumps({'type': 'delta', 'text': delta, 'model': model})}\n\n"

        cleaned = _format_plain_text(full_text)
        with get_db() as conn:
            conn.execute(
                "UPDATE workspaces SET queries_used = queries_used + 1 WHERE id = ?",
                (workspace_id,),
            )
            log_activity(conn, workspace_id, f"Query answered via {model_used}")

        yield f"data: {json.dumps({'type': 'done', 'answer': cleaned, 'model': model_used})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.post("/search", response_model=SearchResponse)
def search_workspace(
    workspace_id: str,
    payload: SearchRequest,
    auth_mode: str = Depends(require_workspace_access),
) -> SearchResponse:
    with get_db() as conn:
        ws = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        _enforce_workspace_limits(ws, workspace_id, auth_mode)
        results = retrieve_citations(conn, workspace_id, payload.query, limit=payload.limit)
    return SearchResponse(workspace_id=workspace_id, results=results)
