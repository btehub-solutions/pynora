from fastapi import APIRouter

from app.core.config import get_settings

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict[str, object]:
    settings = get_settings()
    return {
        "status": "ok",
        "service": "pynora-api",
        "openrouter_configured": bool(settings.openrouter_api_key),
        "models": settings.openrouter_models,
    }
