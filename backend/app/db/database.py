import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

import psycopg
from psycopg.rows import dict_row

from app.core.config import get_settings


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

        row = conn.execute("SELECT COUNT(*) AS count FROM workspaces").fetchone()
        if row and row["count"] == 0:
            conn.execute(
                """
                INSERT INTO workspaces (id, name, status, policy, assistant_name)
                VALUES ('default', 'Primary workspace', 'Draft', 'Mask', 'Workspace assistant')
                """
            )
            conn.execute(
                """
                INSERT INTO activity_logs (workspace_id, message)
                VALUES ('default', 'Workspace initialized')
                """
            )


def log_activity(conn: DBConnection, workspace_id: str, message: str) -> None:
    conn.execute(
        "INSERT INTO activity_logs (workspace_id, message) VALUES (?, ?)",
        (workspace_id, message),
    )
