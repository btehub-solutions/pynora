import asyncio
import hashlib
import json
import secrets
import uuid
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import get_current_user, require_workspace_member
from app.db.database import DBConnection, create_user_default_workspace, get_db, log_activity
from app.schemas.workspace import (
    ApiKeyCreate,
    ApiKeyCreated,
    ApiKeyItem,
    AssistantConfig,
    EvaluationItem,
    EvaluationRequest,
    EvaluationResponse,
    EvaluationResult,
    MemberCreate,
    MemberItem,
    SourceItem,
    WorkspaceCreate,
    WorkspaceDetail,
    WorkspaceUpdate,
)
from app.services.openrouter import generate_chat_completion
from app.services.retrieval import retrieve_citations

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


def _assemble_workspace_detail(
    row: Any,
    sources_rows: list[Any],
    keys_rows: list[Any],
    members_rows: list[Any],
    activity_rows: list[Any],
) -> WorkspaceDetail:
    return WorkspaceDetail(
        id=row["id"],
        name=row["name"],
        status=row["status"],
        policy=row["policy"],
        assistant=AssistantConfig(
            name=row["assistant_name"],
            instructions=row["assistant_instructions"],
            no_answer=row["assistant_no_answer"],
        ),
        queries_used=row["queries_used"],
        storage_mb=round(row["storage_mb"], 2),
        evaluation_status=row["evaluation_status"],
        reviewed=bool(row["reviewed"]),
        sources=[
            SourceItem(
                id=s["id"],
                name=s["name"],
                type=s["type"],
                size_mb=s["size_mb"],
                status=s["status"],
                reason=s["reason"],
                pii_tokens=json.loads(s["pii_tokens"] or "[]"),
            )
            for s in sources_rows
        ],
        api_keys=[
            ApiKeyItem(id=k["id"], name=k["name"], prefix=k["prefix"], created_at=k["created_at"])
            for k in keys_rows
        ],
        members=[
            MemberItem(id=m["id"], name=m["name"], email=m["email"], role=m["role"], status=m["status"])
            for m in members_rows
        ],
        activity=[a["message"] for a in activity_rows],
    )


def _build_workspace_detail(conn: DBConnection, row: Any) -> WorkspaceDetail:
    wid = row["id"]
    sources_rows = conn.execute(
        "SELECT id, name, type, size_mb, status, reason, pii_tokens FROM sources WHERE workspace_id = ? ORDER BY created_at DESC",
        (wid,),
    ).fetchall()
    keys_rows = conn.execute(
        "SELECT id, name, prefix, created_at FROM api_keys WHERE workspace_id = ? ORDER BY created_at DESC",
        (wid,),
    ).fetchall()
    members_rows = conn.execute(
        "SELECT id, name, email, role, status FROM members WHERE workspace_id = ? ORDER BY created_at ASC",
        (wid,),
    ).fetchall()
    activity_rows = conn.execute(
        "SELECT message FROM activity_logs WHERE workspace_id = ? ORDER BY id DESC LIMIT 20",
        (wid,),
    ).fetchall()
    return _assemble_workspace_detail(row, sources_rows, keys_rows, members_rows, activity_rows)


def _build_workspaces_batch(conn: DBConnection, rows: list[Any]) -> list[WorkspaceDetail]:
    """Fetch child records for all workspaces in 4 batched queries instead of 4*N queries."""
    if not rows:
        return []
    if len(rows) == 1:
        return [_build_workspace_detail(conn, rows[0])]

    wids = [r["id"] for r in rows]
    placeholders = ", ".join("?" for _ in wids)

    sources_by_ws: dict[str, list[Any]] = {wid: [] for wid in wids}
    for s in conn.execute(
        f"SELECT id, workspace_id, name, type, size_mb, status, reason, pii_tokens FROM sources WHERE workspace_id IN ({placeholders}) ORDER BY created_at DESC",
        wids,
    ).fetchall():
        sources_by_ws[s["workspace_id"]].append(s)

    keys_by_ws: dict[str, list[Any]] = {wid: [] for wid in wids}
    for k in conn.execute(
        f"SELECT id, workspace_id, name, prefix, created_at FROM api_keys WHERE workspace_id IN ({placeholders}) ORDER BY created_at DESC",
        wids,
    ).fetchall():
        keys_by_ws[k["workspace_id"]].append(k)

    members_by_ws: dict[str, list[Any]] = {wid: [] for wid in wids}
    for m in conn.execute(
        f"SELECT id, workspace_id, name, email, role, status FROM members WHERE workspace_id IN ({placeholders}) ORDER BY created_at ASC",
        wids,
    ).fetchall():
        members_by_ws[m["workspace_id"]].append(m)

    activity_by_ws: dict[str, list[Any]] = {wid: [] for wid in wids}
    for a in conn.execute(
        f"SELECT workspace_id, message FROM activity_logs WHERE workspace_id IN ({placeholders}) ORDER BY id DESC",
        wids,
    ).fetchall():
        bucket = activity_by_ws[a["workspace_id"]]
        if len(bucket) < 20:
            bucket.append(a)

    return [
        _assemble_workspace_detail(
            r,
            sources_by_ws[r["id"]],
            keys_by_ws[r["id"]],
            members_by_ws[r["id"]],
            activity_by_ws[r["id"]],
        )
        for r in rows
    ]


@router.get("", response_model=list[WorkspaceDetail])
def list_workspaces(user: dict[str, str] = Depends(get_current_user)) -> list[WorkspaceDetail]:
    with get_db() as conn:
        query = """
            SELECT * FROM workspaces w
            WHERE w.owner_id = ?
               OR EXISTS (
                 SELECT 1 FROM members m
                 WHERE m.workspace_id = w.id AND LOWER(m.email) = LOWER(?)
               )
            ORDER BY w.created_at ASC
        """
        rows = conn.execute(query, (user["id"], user["email"])).fetchall()
        if not rows:
            create_user_default_workspace(conn, user["id"], user["email"], user["organisation"])
            rows = conn.execute(query, (user["id"], user["email"])).fetchall()
        return _build_workspaces_batch(conn, rows)


@router.post("", response_model=WorkspaceDetail, status_code=status.HTTP_201_CREATED)
def create_workspace(
    payload: WorkspaceCreate,
    user: dict[str, str] = Depends(get_current_user),
) -> WorkspaceDetail:
    wid = f"ws-{uuid.uuid4().hex[:8]}"
    name = payload.name.strip()
    with get_db() as conn:
        conn.execute(
            "INSERT INTO workspaces (id, owner_id, name, status, policy, assistant_name) VALUES (?, ?, ?, 'Draft', 'Mask', ?)",
            (wid, user["id"], name, f"{name} assistant"),
        )
        conn.execute(
            "INSERT INTO members (id, workspace_id, name, email, role, status) VALUES (?, ?, ?, ?, 'Owner', 'Active')",
            (f"mem-{uuid.uuid4().hex[:8]}", wid, user["email"].split("@")[0], user["email"].lower()),
        )
        log_activity(conn, wid, f"Workspace '{name}' created")
        row = conn.execute("SELECT * FROM workspaces WHERE id = ?", (wid,)).fetchone()
        return _build_workspace_detail(conn, row)


@router.get("/{workspace_id}", response_model=WorkspaceDetail)
def get_workspace(
    workspace_id: str,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> WorkspaceDetail:
    with get_db() as conn:
        row = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Workspace '{workspace_id}' not found.",
            )
        return _build_workspace_detail(conn, row)


@router.patch("/{workspace_id}", response_model=WorkspaceDetail)
def update_workspace(
    workspace_id: str,
    payload: WorkspaceUpdate,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> WorkspaceDetail:
    with get_db() as conn:
        row = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Workspace not found.")

        updates: list[str] = []
        values: list[object] = []

        if payload.name is not None:
            updates.append("name = ?")
            values.append(payload.name.strip())
        if payload.status is not None:
            updates.append("status = ?")
            values.append(payload.status)
            log_activity(conn, workspace_id, f"Workspace status set to {payload.status}")
        if payload.policy is not None:
            updates.append("policy = ?")
            values.append(payload.policy)
            log_activity(conn, workspace_id, f"PII policy updated to {payload.policy}")
        if payload.reviewed is not None:
            updates.append("reviewed = ?")
            values.append(1 if payload.reviewed else 0)
            if payload.reviewed:
                log_activity(conn, workspace_id, "PII settings marked reviewed")
        if payload.evaluation_status is not None:
            updates.append("evaluation_status = ?")
            values.append(payload.evaluation_status)
        if payload.assistant is not None:
            updates.extend(["assistant_name = ?", "assistant_instructions = ?", "assistant_no_answer = ?"])
            values.extend(
                [
                    payload.assistant.name,
                    payload.assistant.instructions,
                    payload.assistant.no_answer,
                ]
            )
            log_activity(conn, workspace_id, "Assistant settings saved")

        if updates:
            values.append(workspace_id)
            conn.execute(f"UPDATE workspaces SET {', '.join(updates)} WHERE id = ?", values)

        updated = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        return _build_workspace_detail(conn, updated)


@router.post("/{workspace_id}/keys", response_model=ApiKeyCreated, status_code=201)
def create_api_key(
    workspace_id: str,
    payload: ApiKeyCreate,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> ApiKeyCreated:
    key_id = f"key-{uuid.uuid4().hex[:8]}"
    raw_secret = f"pn_live_{secrets.token_urlsafe(24)}"
    prefix = raw_secret[:14] + "..."
    key_hash = hashlib.sha256(raw_secret.encode("utf-8")).hexdigest()

    with get_db() as conn:
        row = conn.execute("SELECT id FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Workspace not found.")
        conn.execute(
            "INSERT INTO api_keys (id, workspace_id, name, prefix, key_hash) VALUES (?, ?, ?, ?, ?)",
            (key_id, workspace_id, payload.name.strip(), prefix, key_hash),
        )
        log_activity(conn, workspace_id, f"API key '{payload.name.strip()}' created")
        created = conn.execute("SELECT id, name, prefix, created_at FROM api_keys WHERE id = ?", (key_id,)).fetchone()
        return ApiKeyCreated(
            id=created["id"],
            name=created["name"],
            prefix=created["prefix"],
            created_at=created["created_at"],
            secret=raw_secret,
        )


@router.delete("/{workspace_id}/keys/{key_id}", status_code=204)
def delete_api_key(
    workspace_id: str,
    key_id: str,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> None:
    with get_db() as conn:
        conn.execute("DELETE FROM api_keys WHERE id = ? AND workspace_id = ?", (key_id, workspace_id))
        log_activity(conn, workspace_id, "API key revoked")


@router.post("/{workspace_id}/members", response_model=MemberItem, status_code=201)
def add_member(
    workspace_id: str,
    payload: MemberCreate,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> MemberItem:
    member_id = f"mem-{uuid.uuid4().hex[:8]}"
    with get_db() as conn:
        row = conn.execute("SELECT id FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Workspace not found.")
        conn.execute(
            "INSERT INTO members (id, workspace_id, name, email, role, status) VALUES (?, ?, ?, ?, ?, 'Active')",
            (member_id, workspace_id, payload.name.strip(), payload.email.strip(), payload.role.strip()),
        )
        log_activity(conn, workspace_id, f"Member added: {payload.email.strip()}")
        return MemberItem(
            id=member_id,
            name=payload.name.strip(),
            email=payload.email.strip(),
            role=payload.role.strip(),
            status="Active",
        )


@router.post("/{workspace_id}/evaluate/generate", response_model=list[EvaluationItem])
async def generate_evaluation_cases(
    workspace_id: str,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> list[EvaluationItem]:
    with get_db() as conn:
        ws = conn.execute("SELECT id FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found.")
        chunks = conn.execute(
            "SELECT source_name, content FROM source_chunks WHERE workspace_id = ? LIMIT 6",
            (workspace_id,),
        ).fetchall()

    if not chunks:
        raise HTTPException(
            status_code=400,
            detail="Upload at least one readable source in Knowledge before generating test cases.",
        )

    excerpt_block = "\n\n".join(f"[{c['source_name']}]: {c['content'][:400]}" for c in chunks)
    try:
        raw, _ = await generate_chat_completion(
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Generate 4 concise evaluation test cases from the provided excerpts. "
                        "Output ONLY 4 lines in the exact format: question | expected_keyword"
                    ),
                },
                {"role": "user", "content": excerpt_block},
            ]
        )
        items: list[EvaluationItem] = []
        for line in raw.splitlines():
            if "|" in line:
                q, exp = line.split("|", 1)
                q = q.strip(" -0123456789.)")
                exp = exp.strip()
                if q:
                    items.append(EvaluationItem(question=q, expected_keyword=exp))
        if items:
            return items[:6]
    except Exception:
        pass

    fallback: list[EvaluationItem] = []
    for chunk in chunks[:4]:
        words = [w.strip(".,:;!?()[]{}\"'") for w in chunk["content"].split() if len(w) > 5]
        keyword = words[0] if words else ""
        fallback.append(
            EvaluationItem(
                question=f"What does {chunk['source_name']} say about {keyword or 'this topic'}?",
                expected_keyword=keyword,
            )
        )
    return fallback


@router.post("/{workspace_id}/evaluate", response_model=EvaluationResponse)
async def evaluate_workspace(
    workspace_id: str,
    payload: EvaluationRequest,
    _user: dict[str, str] = Depends(require_workspace_member),
) -> EvaluationResponse:
    with get_db() as conn:
        ws = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if not ws:
            raise HTTPException(status_code=404, detail="Workspace not found.")

    instructions = ws["assistant_instructions"]
    sem = asyncio.Semaphore(4)

    async def grade_case(case: EvaluationItem) -> tuple[EvaluationResult, bool]:
        with get_db() as conn:
            citations = retrieve_citations(conn, workspace_id, case.question, limit=3)
        has_citations = bool(citations)
        context = "\n\n".join(
            f"[{c.source_name}{f' p.{c.page}' if c.page else ''}]: {c.excerpt}"
            for c in citations
        )
        prompt = (
            f"Context:\n{context}\n\nQuestion: {case.question}"
            if context
            else case.question
        )
        async with sem:
            answer, model_used = await generate_chat_completion(
                messages=[
                    {"role": "system", "content": instructions},
                    {"role": "user", "content": prompt},
                ]
            )
        ok = (
            case.expected_keyword.lower() in answer.lower()
            if case.expected_keyword.strip()
            else bool(answer.strip())
        )
        return (
            EvaluationResult(question=case.question, passed=ok, answer=answer, model=model_used),
            has_citations,
        )

    graded = await asyncio.gather(*(grade_case(case) for case in payload.cases))
    results = [item for item, _ in graded]
    passed = sum(1 for r in results if r.passed)
    cited_count = sum(1 for _, has_cit in graded if has_cit)

    total = len(results)
    correctness = round((100 * passed) / total) if total else 0
    citations_rate = round((100 * cited_count) / total) if total else 0
    refusal = 100
    pass_gate = total > 0 and correctness >= 70
    status_label = "Pass" if pass_gate else ("Fail" if total > 0 else "Not run")
    with get_db() as conn:
        conn.execute(
            "UPDATE workspaces SET evaluation_status = ? WHERE id = ?",
            (status_label, workspace_id),
        )
        log_activity(conn, workspace_id, f"Evaluation {status_label.lower()}: {passed}/{total} passed")

    return EvaluationResponse(
        workspace_id=workspace_id,
        passed=passed,
        total=total,
        correctness=correctness,
        refusal=refusal,
        citations_rate=citations_rate,
        status=status_label,
        results=results,
    )
