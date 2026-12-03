from fastapi import Header, HTTPException, status

from app.core.config import get_settings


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
