import re
import sqlite3

from app.schemas.workspace import Citation

WORD_RE = re.compile(r"[A-Za-z0-9]{2,}")


def retrieve_citations(
    conn: sqlite3.Connection,
    workspace_id: str,
    query: str,
    limit: int = 4,
) -> list[Citation]:
    terms = {w.lower() for w in WORD_RE.findall(query)}
    rows = conn.execute(
        """
        SELECT source_id, source_name, page, content
        FROM source_chunks
        WHERE workspace_id = ?
        """,
        (workspace_id,),
    ).fetchall()

    if not rows:
        return []

    scored: list[tuple[int, sqlite3.Row]] = []
    for row in rows:
        content_lower = row["content"].lower()
        score = sum(1 for term in terms if term in content_lower)
        scored.append((score, row))

    scored.sort(key=lambda item: item[0], reverse=True)
    top = [row for score, row in scored[:limit] if score > 0]
    if not top:
        top = [row for _, row in scored[: min(2, len(scored))]]

    return [
        Citation(
            source_id=row["source_id"],
            source_name=row["source_name"],
            page=row["page"],
            excerpt=row["content"][:360],
        )
        for row in top
    ]
