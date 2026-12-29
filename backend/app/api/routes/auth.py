import hashlib
import uuid
from fastapi import APIRouter, Depends, Header, HTTPException, status
from pydantic import BaseModel, Field

from app.core.security import (
    create_session_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.database import create_user_default_workspace, get_db

router = APIRouter(prefix="/auth", tags=["auth"])


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=200)
    password: str = Field(..., min_length=8, max_length=200)
    organisation: str = Field(..., min_length=1, max_length=120)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=200)
    password: str = Field(..., min_length=1, max_length=200)


class AuthUser(BaseModel):
    id: str
    email: str
    organisation: str


class AuthResponse(BaseModel):
    token: str
    user: AuthUser


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    org = payload.organisation.strip()
    user_id = f"usr-{uuid.uuid4().hex[:8]}"
    pw_hash = hash_password(payload.password)

    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )
        conn.execute(
            "INSERT INTO users (id, email, organisation, password_hash) VALUES (?, ?, ?, ?)",
            (user_id, email, org, pw_hash),
        )
        create_user_default_workspace(conn, user_id, email, org)

    token = create_session_token(user_id)
    return AuthResponse(token=token, user=AuthUser(id=user_id, email=email, organisation=org))


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    email = payload.email.strip().lower()
    with get_db() as conn:
        row = conn.execute(
            "SELECT id, email, organisation, password_hash FROM users WHERE email = ?",
            (email,),
        ).fetchone()

    if not row or not verify_password(payload.password, row["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_session_token(row["id"])
    return AuthResponse(
        token=token,
        user=AuthUser(id=row["id"], email=row["email"], organisation=row["organisation"]),
    )


@router.get("/me", response_model=AuthUser)
def me(user: dict[str, str] = Depends(get_current_user)) -> AuthUser:
    return AuthUser(**user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(authorization: str | None = Header(default=None)) -> None:
    if authorization and authorization.startswith("Bearer "):
        raw_token = authorization.removeprefix("Bearer ").strip()
        token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
        with get_db() as conn:
            conn.execute("DELETE FROM sessions WHERE token_hash = ?", (token_hash,))
