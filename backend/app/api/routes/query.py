import json
import re
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from app.core.security import require_workspace_access
from app.db.database import get_db, log_activity
from app.schemas.workspace import ChatRequest, ChatResponse, SearchRequest, SearchResponse
from app.services.openrouter import generate_chat_completion, stream_chat_completion
from app.services.retrieval import retrieve_citations

router = APIRouter(prefix="/workspaces/{workspace_id}", tags=["query"])


def _format_plain_text(text: str) -> str:
    """Strip raw Markdown symbols while preserving clean paragraphs and line spacing."""
    text = re.sub(r"【[^】]+】", "", text)
    text = re.sub(r"(?m)^#{1,6}\s+(.+)$", r"\n\1", text)
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"(?<!\w)\*([^*\n]+)\*(?!\w)", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def _prepare_chat_prompt(workspace_id: str, question: str):
    with get_db() as conn:
        ws = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found.")
        if ws["status"] == "Paused":
            raise HTTPException(status_code=423, detail="Workspace is paused.")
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


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(require_workspace_access)])
async def chat_workspace(workspace_id: str, payload: ChatRequest) -> ChatResponse:
    messages, citations, supported = _prepare_chat_prompt(workspace_id, payload.question)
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


@router.post("/chat/stream", dependencies=[Depends(require_workspace_access)])
async def chat_workspace_stream(workspace_id: str, payload: ChatRequest) -> StreamingResponse:
    messages, citations, supported = _prepare_chat_prompt(workspace_id, payload.question)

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


@router.post("/search", response_model=SearchResponse, dependencies=[Depends(require_workspace_access)])
def search_workspace(workspace_id: str, payload: SearchRequest) -> SearchResponse:
    with get_db() as conn:
        ws = conn.execute("SELECT id FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found.")
        results = retrieve_citations(conn, workspace_id, payload.query, limit=payload.limit)
    return SearchResponse(workspace_id=workspace_id, results=results)
