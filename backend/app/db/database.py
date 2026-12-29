import sqlite3
import threading
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

import psycopg
from psycopg.rows import dict_row

try:
    from psycopg_pool import ConnectionPool
except ImportError:  # pragma: no cover - optional in local SQLite-only venvs
    ConnectionPool = None  # type: ignore[assignment,misc]

from app.core.config import get_settings

_pg_pool: Any = None
_pg_pool_url: str = ""
_pg_pool_lock = threading.Lock()


def _get_pg_pool(database_url: str) -> Any:
    global _pg_pool, _pg_pool_url
    if ConnectionPool is None:
        return None
    if _pg_pool is not None and _pg_pool_url == database_url:
        return _pg_pool
    with _pg_pool_lock:
        if _pg_pool is None or _pg_pool_url != database_url:
            if _pg_pool is not None:
                _pg_pool.close()
            _pg_pool = ConnectionPool(
                conninfo=database_url,
                min_size=1,
                max_size=10,
                kwargs={"row_factory": dict_row},
            )
            _pg_pool_url = database_url
    return _pg_pool


def close_db_pool() -> None:
    global _pg_pool, _pg_pool_url
    with _pg_pool_lock:
        if _pg_pool is not None:
            _pg_pool.close()
            _pg_pool = None
            _pg_pool_url = ""


class DBConnection:
    """Unified connection wrapper supporting Supabase Postgres (DATABASE_URL) and SQLite."""

    def __init__(self, raw: Any, is_postgres: bool) -> None:
        self._raw = raw
        self.is_postgres = is_postgres

    def execute(self, sql: str, params: tuple[Any, ...] | list[Any] = ()) -> Any:
        if self.is_postgres:
            pg_sql = sql.replace("?", "%s")
            return self._raw.execute(pg_sql, params)
        return self._raw.execute(sql, params)

    def executescript(self, script: str) -> None:
        if self.is_postgres:
            for stmt in script.split(";"):
                cleaned = stmt.strip()
                if cleaned:
                    self._raw.execute(cleaned)
        else:
            self._raw.executescript(script)


def _is_postgres_url(url: str) -> bool:
    return url.startswith("postgresql://") or url.startswith("postgres://")


@contextmanager
def get_db() -> Iterator[DBConnection]:
    settings = get_settings()
    if _is_postgres_url(settings.database_url):
        pool = _get_pg_pool(settings.database_url)
        if pool is not None:
            with pool.connection() as conn:
                wrapped = DBConnection(conn, is_postgres=True)
                try:
                    yield wrapped
                    conn.commit()
                except Exception:
                    conn.rollback()
                    raise
        else:
            conn = psycopg.connect(settings.database_url, row_factory=dict_row)
            wrapped = DBConnection(conn, is_postgres=True)
            try:
                yield wrapped
                conn.commit()
            except Exception:
                conn.rollback()
                raise
            finally:
                conn.close()
    else:
        db_path = Path(settings.database_path)
        db_path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(db_path), check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        wrapped = DBConnection(conn, is_postgres=False)
        try:
            yield wrapped
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()


def init_db() -> None:
    with get_db() as conn:
        id_col = (
            "SERIAL PRIMARY KEY" if conn.is_postgres else "INTEGER PRIMARY KEY AUTOINCREMENT"
        )
        real_col = "DOUBLE PRECISION" if conn.is_postgres else "REAL"
        conn.executescript(
            f"""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                organisation TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS workspaces (
                id TEXT PRIMARY KEY,
                owner_id TEXT REFERENCES users(id) ON DELETE CASCADE,
                name TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Draft',
                policy TEXT NOT NULL DEFAULT 'Mask',
                assistant_name TEXT NOT NULL DEFAULT 'Workspace assistant',
                assistant_instructions TEXT NOT NULL DEFAULT 'Answer using only verified workspace sources and cite the source.',
                assistant_no_answer TEXT NOT NULL DEFAULT 'I could not find a supported answer in the uploaded workspace sources.',
                queries_used INTEGER NOT NULL DEFAULT 0,
                storage_mb {real_col} NOT NULL DEFAULT 0.0,
                evaluation_status TEXT NOT NULL DEFAULT 'Not run',
                reviewed INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS sources (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                size_mb {real_col} NOT NULL,
                status TEXT NOT NULL,
                reason TEXT,
                pii_tokens TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS source_chunks (
                id {id_col},
                source_id TEXT NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
                workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                source_name TEXT NOT NULL,
                chunk_index INTEGER NOT NULL,
                page INTEGER,
                content TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS api_keys (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                name TEXT NOT NULL,
                prefix TEXT NOT NULL,
                key_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS members (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                role TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Active',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS activity_logs (
                id {id_col},
                workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            """
        )

        if conn.is_postgres:
            conn.execute(
                "ALTER TABLE workspaces ADD COLUMN IF NOT EXISTS owner_id TEXT REFERENCES users(id) ON DELETE CASCADE"
            )
        else:
            cols = [r["name"] for r in conn.execute("PRAGMA table_info(workspaces)").fetchall()]
            if "owner_id" not in cols:
                conn.execute(
                    "ALTER TABLE workspaces ADD COLUMN owner_id TEXT REFERENCES users(id) ON DELETE CASCADE"
                )


def create_user_default_workspace(
    conn: DBConnection,
    user_id: str,
    email: str,
    organisation: str,
) -> str:
    """Provision an isolated default workspace owned by a newly registered or migrated user."""
    wid = f"ws-{uuid.uuid4().hex[:8]}"
    ws_name = f"{organisation.strip()} workspace" if organisation.strip() else "Primary workspace"
    conn.execute(
        """
        INSERT INTO workspaces (id, owner_id, name, status, policy, assistant_name)
        VALUES (?, ?, ?, 'Draft', 'Mask', ?)
        """,
        (wid, user_id, ws_name, f"{ws_name} assistant"),
    )
    conn.execute(
        """
        INSERT INTO members (id, workspace_id, name, email, role, status)
        VALUES (?, ?, ?, ?, 'Owner', 'Active')
        """,
        (f"mem-{uuid.uuid4().hex[:8]}", wid, email.split("@")[0], email.strip().lower()),
    )
    log_activity(conn, wid, "Workspace initialized")
    return wid


def log_activity(conn: DBConnection, workspace_id: str, message: str) -> None:
    conn.execute(
        "INSERT INTO activity_logs (workspace_id, message) VALUES (?, ?)",
        (workspace_id, message),
    )
