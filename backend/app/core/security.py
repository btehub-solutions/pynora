import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from fastapi import Header, HTTPException, status

from app.core.config import get_settings
from app.db.database import get_db


def hash_password(password: str) -> str:
    """Hash a password using salted scrypt."""
    salt = secrets.token_hex(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        dklen=64,
    )
    return f"{salt}${derived.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a password against a stored salted scrypt hash."""
    try:
        salt, expected_hex = stored_hash.split("$", 1)
    except ValueError:
        return False
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt.encode("utf-8"),
        n=16384,
        r=8,
        p=1,
        dklen=64,
    )
    return hmac.compare_digest(derived.hex(), expected_hex)


def create_session_token(user_id: str, ttl_days: int = 7) -> str:
    """Create a cryptographically random bearer token and store its SHA-256 hash."""
    raw_token = f"pn_sess_{secrets.token_urlsafe(32)}"
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    expires_at = (datetime.now(timezone.utc) + timedelta(days=ttl_days)).isoformat()
    with get_db() as conn:
        conn.execute(
            "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
            (token_hash, user_id, expires_at),
        )
    return raw_token


def get_current_user(authorization: str | None = Header(default=None)) -> dict[str, str]:
    """Validate Bearer session token and return the authenticated user."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    raw_token = authorization.removeprefix("Bearer ").strip()
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
    with get_db() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.email, u.organisation, s.expires_at
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token_hash = ?
            """,
            (token_hash,),
        ).fetchone()
        if not row:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired session.",
            )
        if datetime.fromisoformat(row["expires_at"]) < datetime.now(timezone.utc):
            conn.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session expired.",
            )
        return {"id": row["id"], "email": row["email"], "organisation": row["organisation"]}


def verify_api_key(x_api_key: str | None = Header(default=None)) -> str:
    """Validate the x-api-key header for workspace API routes."""
    settings = get_settings()
    if not x_api_key or (
        settings.environment != "development" and x_api_key != settings.pynora_api_key
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing x-api-key header.",
        )
    return x_api_key


def require_workspace_access(
    workspace_id: str,
    x_api_key: str | None = Header(default=None),
    authorization: str | None = Header(default=None),
) -> str:
    """Authorize workspace query endpoints via workspace-scoped x-api-key or user session."""
    if x_api_key:
        key_hash = hashlib.sha256(x_api_key.strip().encode("utf-8")).hexdigest()
        with get_db() as conn:
            row = conn.execute(
                "SELECT id FROM api_keys WHERE workspace_id = ? AND key_hash = ?",
                (workspace_id, key_hash),
            ).fetchone()
        if not row:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or revoked x-api-key for this workspace.",
            )
        return "api_key"

    if authorization and authorization.startswith("Bearer "):
        get_current_user(authorization)
        return "session"

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing authentication. Provide an x-api-key header or Bearer session token.",
    )
