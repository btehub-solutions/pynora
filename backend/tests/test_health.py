import httpx
import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.db.database import init_db
from app.main import app


@pytest.fixture(autouse=True)
def temp_db(tmp_path, monkeypatch):
    db_file = tmp_path / "test_pynora.db"
    monkeypatch.setenv("DATABASE_PATH", str(db_file))
    get_settings.cache_clear()
    init_db()
    yield
    get_settings.cache_clear()


def test_health():
    with TestClient(app) as client:
        res = client.get("/api/v1/health")
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "ok"
        assert body["service"] == "pynora-api"
        assert len(body["models"]) >= 2


def test_workspaces_crud():
    with TestClient(app) as client:
        res = client.get("/api/v1/workspaces")
        assert res.status_code == 200
        assert res.json()[0]["id"] == "default"

        created = client.post("/api/v1/workspaces", json={"name": "HR Docs"})
        assert created.status_code == 201
        assert created.json()["name"] == "HR Docs"


def test_source_upload_masks_pii_and_chats(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "sk-or-test-key")
    get_settings.cache_clear()

    class FakeAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, url, headers=None, json=None):
            return httpx.Response(
                200,
                json={
                    "model": json["model"],
                    "choices": [{"message": {"content": "Repayment grace period is 14 days."}}],
                },
            )

    monkeypatch.setattr(httpx, "AsyncClient", FakeAsyncClient)

    with TestClient(app) as client:
        upload = client.post(
            "/api/v1/workspaces/default/sources",
            files={"file": ("policy.txt", b"Contact ada@acme.ng. Grace period is 14 days.", "text/plain")},
        )
        assert upload.status_code == 201
        src = upload.json()
        assert src["status"] == "Ready"
        assert "[EMAIL]" in src["pii_tokens"]

        chat = client.post(
            "/api/v1/workspaces/default/chat",
            json={"question": "What is the grace period?"},
        )
        assert chat.status_code == 200
        body = chat.json()
        assert body["supported"] is True
        assert len(body["citations"]) == 1
        assert "[EMAIL]" in body["citations"][0]["excerpt"]
        assert "ada@acme.ng" not in body["citations"][0]["excerpt"]


def test_auth_register_login_and_me():
    with TestClient(app) as client:
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "email": "ada@pynora.ng",
                "password": "StrongPassword123!",
                "organisation": "Pynora Labs",
            },
        )
        assert reg.status_code == 201
        token = reg.json()["token"]
        assert reg.json()["user"]["organisation"] == "Pynora Labs"

        me_res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me_res.status_code == 200
        assert me_res.json()["email"] == "ada@pynora.ng"

        bad_login = client.post(
            "/api/v1/auth/login",
            json={"email": "ada@pynora.ng", "password": "wrong"},
        )
        assert bad_login.status_code == 401

        good_login = client.post(
            "/api/v1/auth/login",
            json={"email": "ada@pynora.ng", "password": "StrongPassword123!"},
        )
        assert good_login.status_code == 200
        assert good_login.json()["token"]
