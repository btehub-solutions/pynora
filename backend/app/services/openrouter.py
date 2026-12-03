import logging
import httpx
from fastapi import HTTPException, status

from app.core.config import get_settings

logger = logging.getLogger(__name__)


async def generate_chat_completion(
    messages: list[dict[str, str]],
    models: list[str] | None = None,
) -> tuple[str, str]:
    """Call OpenRouter using its native `models` fallback array in a single request."""
    settings = get_settings()
    if not settings.openrouter_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OPENROUTER_API_KEY is not configured in backend/.env.",
        )

    candidates = models or settings.openrouter_models
    if not candidates:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No OpenRouter models configured.",
        )

    headers = {
        "Authorization": f"Bearer {settings.openrouter_api_key}",
        "HTTP-Referer": settings.openrouter_site_url,
        "X-Title": settings.openrouter_app_name,
        "Content-Type": "application/json",
    }
    url = f"{settings.openrouter_base_url.rstrip('/')}/chat/completions"

    last_error = "Unknown error"
    async with httpx.AsyncClient(timeout=settings.openrouter_timeout_seconds) as client:
        try:
            response = await client.post(
                url,
                headers=headers,
                json={
                    "model": candidates[0],
                    "models": candidates[:3],
                    "route": "fallback",
                    "messages": messages,
                },
            )
            if response.status_code == 200:
                data = response.json()
                content = data["choices"][0]["message"]["content"]
                used = data.get("model") or candidates[0]
                return content, used
            last_error = f"HTTP {response.status_code}"
            logger.warning("OpenRouter native fallback returned %s", last_error)
        except (httpx.HTTPError, KeyError, IndexError, ValueError) as exc:
            last_error = str(exc)
            logger.warning("OpenRouter native fallback failed: %s", last_error)

        for model_id in candidates[1:]:
            try:
                response = await client.post(
                    url,
                    headers=headers,
                    json={"model": model_id, "messages": messages},
                )
                if response.status_code == 200:
                    data = response.json()
                    content = data["choices"][0]["message"]["content"]
                    used = data.get("model") or model_id
                    return content, used
                last_error = f"{model_id} returned HTTP {response.status_code}"
            except (httpx.HTTPError, KeyError, IndexError, ValueError) as exc:
                last_error = f"{model_id} failed: {exc}"

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"All OpenRouter models failed ({last_error}).",
    )
