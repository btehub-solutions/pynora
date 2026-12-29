import json
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.core.security import require_workspace_member
from app.db.database import get_db, log_activity
from app.schemas.workspace import SourceItem
from app.services.ingestion import chunk_pages, extract_pages

router = APIRouter(prefix="/workspaces/{workspace_id}/sources", tags=["sources"])


@router.get("", response_model=list[SourceItem])
def list_sources(
    workspace_id: str,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> list[SourceItem]:
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, name, type, size_mb, status, reason, pii_tokens FROM sources WHERE workspace_id = ? ORDER BY created_at DESC",
            (workspace_id,),
        ).fetchall()
        return [
            SourceItem(
                id=r["id"],
                name=r["name"],
                type=r["type"],
                size_mb=r["size_mb"],
                status=r["status"],
                reason=r["reason"],
                pii_tokens=json.loads(r["pii_tokens"] or "[]"),
            )
            for r in rows
        ]


@router.post("", response_model=SourceItem, status_code=201)
async def upload_source(
    workspace_id: str,
    file: UploadFile = File(...),
    _user: dict[str, str] = Depends(require_workspace_member),
) -> SourceItem:
    raw = await file.read()
    filename = file.filename or "document.txt"
    size_mb = round(max(0.01, len(raw) / (1024 * 1024)), 2)
    ext = filename.rsplit(".", 1)[-1].upper() if "." in filename else "FILE"
    source_id = f"src-{uuid.uuid4().hex[:8]}"

    with get_db() as conn:
        ws = conn.execute("SELECT policy, storage_mb FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found.")

        pages = extract_pages(filename, raw)
        if not pages:
            conn.execute(
                """
                INSERT INTO sources (id, workspace_id, name, type, size_mb, status, reason, pii_tokens)
                VALUES (?, ?, ?, ?, ?, 'Failed', ?, '[]')
                """,
                (source_id, workspace_id, filename, ext, size_mb, "No readable text found in file."),
            )
            log_activity(conn, workspace_id, f"Source failed: {filename}")
            return SourceItem(
                id=source_id,
                name=filename,
                type=ext,
                size_mb=size_mb,
                status="Failed",
                reason="No readable text found in file.",
                pii_tokens=[],
            )

        chunks, pii_tokens = chunk_pages(pages, policy=ws["policy"])
        conn.execute(
            """
            INSERT INTO sources (id, workspace_id, name, type, size_mb, status, reason, pii_tokens)
            VALUES (?, ?, ?, ?, ?, 'Ready', NULL, ?)
            """,
            (source_id, workspace_id, filename, ext, size_mb, json.dumps(pii_tokens)),
        )
        for idx, (page_num, chunk_text) in enumerate(chunks):
            conn.execute(
                """
                INSERT INTO source_chunks (source_id, workspace_id, source_name, chunk_index, page, content)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (source_id, workspace_id, filename, idx, page_num, chunk_text),
            )

        conn.execute(
            "UPDATE workspaces SET storage_mb = storage_mb + ? WHERE id = ?",
            (size_mb, workspace_id),
        )
        log_activity(conn, workspace_id, f"Source indexed: {filename} ({len(chunks)} chunks)")

        return SourceItem(
            id=source_id,
            name=filename,
            type=ext,
            size_mb=size_mb,
            status="Ready",
            pii_tokens=pii_tokens,
        )


@router.delete("/{source_id}", status_code=204)
def delete_source(
    workspace_id: str,
    source_id: str,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> None:
    with get_db() as conn:
        row = conn.execute(
            "SELECT name, size_mb, status FROM sources WHERE id = ? AND workspace_id = ?",
            (source_id, workspace_id),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Source not found.")
        conn.execute("DELETE FROM sources WHERE id = ? AND workspace_id = ?", (source_id, workspace_id))
        if row["status"] == "Ready":
            conn.execute(
                "UPDATE workspaces SET storage_mb = MAX(0, storage_mb - ?) WHERE id = ?",
                (row["size_mb"], workspace_id),
            )
        log_activity(conn, workspace_id, f"Source removed: {row['name']}")
