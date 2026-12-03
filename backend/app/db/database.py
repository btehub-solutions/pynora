import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

from app.core.config import get_settings


def _connect() -> sqlite3.Connection:
    db_path = Path(get_settings().database_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


@contextmanager
def get_db() -> Iterator[sqlite3.Connection]:
    conn = _connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS workspaces (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Draft',
                policy TEXT NOT NULL DEFAULT 'Mask',
                assistant_name TEXT NOT NULL DEFAULT 'Workspace assistant',
                assistant_instructions TEXT NOT NULL DEFAULT 'Answer using only verified workspace sources and cite the source.',
                assistant_no_answer TEXT NOT NULL DEFAULT 'I could not find a supported answer in the uploaded workspace sources.',
                queries_used INTEGER NOT NULL DEFAULT 0,
                storage_mb REAL NOT NULL DEFAULT 0.0,
                evaluation_status TEXT NOT NULL DEFAULT 'Not run',
                reviewed INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS sources (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                size_mb REAL NOT NULL,
                status TEXT NOT NULL,
                reason TEXT,
                pii_tokens TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS source_chunks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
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
                id INTEGER PRIMARY KEY AUTOINCREMENT,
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


def log_activity(conn: sqlite3.Connection, workspace_id: str, message: str) -> None:
    conn.execute(
        "INSERT INTO activity_logs (workspace_id, message) VALUES (?, ?)",
        (workspace_id, message),
    )
