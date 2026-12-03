import re
from fastapi import APIRouter, HTTPException

from app.db.database import get_db, log_activity
from app.schemas.workspace import ChatRequest, ChatResponse, SearchRequest, SearchResponse
from app.services.openrouter import generate_chat_completion
from app.services.retrieval import retrieve_citations

router = APIRouter(prefix="/workspaces/{workspace_id}", tags=["query"])


def _format_plain_text(text: str) -> str:
    """Strip raw Markdown symbols while preserving clean paragraphs and line spacing."""
    # Remove inline bracketed citations like 【file.pdf p.13】 (already shown in citations UI)
    text = re.sub(r"【[^】]+】", "", text)
    # Convert markdown headings (## Heading) into clean standalone lines with spacing
    text = re.sub(r"(?m)^#{1,6}\s+(.+)$", r"\n\1", text)
    # Remove bold/italic/code markers
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"(?<!\w)\*([^*\n]+)\*(?!\w)", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    # Collapse excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


@router.post("/chat", response_model=ChatResponse)
async def chat_workspace(workspace_id: str, payload: ChatRequest) -> ChatResponse:
    with get_db() as conn:
        ws = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found.")
        if ws["status"] == "Paused":
            raise HTTPException(status_code=423, detail="Workspace is paused.")
        citations = retrieve_citations(conn, workspace_id, payload.question, limit=4)

    if citations:
        context = "\n\n".join(
            f"[{c.source_name}{f' p.{c.page}' if c.page else ''}]: {c.excerpt}"
            for c in citations
        )
        user_content = (
            f"Use the following workspace source excerpts to answer the question.\n\n"
            f"{context}\n\nQuestion: {payload.question}"
        )
        supported = True
    else:
        user_content = payload.question
        supported = False

    raw_answer, model_used = await generate_chat_completion(
        messages=[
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
    )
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


@router.post("/search", response_model=SearchResponse)
def search_workspace(workspace_id: str, payload: SearchRequest) -> SearchResponse:
    with get_db() as conn:
        ws = conn.execute("SELECT id FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found.")
        results = retrieve_citations(conn, workspace_id, payload.query, limit=payload.limit)
    return SearchResponse(workspace_id=workspace_id, results=results)
