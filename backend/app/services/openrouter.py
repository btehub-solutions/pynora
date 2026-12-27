import json
import logging
from typing import AsyncIterator
import httpx
from fastapi import HTTPException, status

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def _build_headers() -> tuple[dict[str, str], str, list[str], float]:
    settings = get_settings()
    if not settings.openrouter_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OPENROUTER_API_KEY is not configured in backend/.env.",
        )
    if not settings.openrouter_models:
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
    return headers, url, settings.openrouter_models, settings.openrouter_timeout_seconds


async def generate_chat_completion(
    messages: list[dict[str, str]],
    models: list[str] | None = None,
) -> tuple[str, str]:
    """Call OpenRouter using its native `models` fallback array in a single request."""
    headers, url, default_models, timeout = _build_headers()
    candidates = models or default_models

    last_error = "Unknown error"
    async with httpx.AsyncClient(timeout=timeout) as client:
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


async def stream_chat_completion(
    messages: list[dict[str, str]],
    models: list[str] | None = None,
) -> AsyncIterator[tuple[str, str]]:
    """Stream tokens from OpenRouter as (delta_text, model_used)."""
    headers, url, default_models, timeout = _build_headers()
    candidates = models or default_models

    async with httpx.AsyncClient(timeout=timeout) as client:
        async with client.stream(
            "POST",
            url,
            headers=headers,
            json={
                "model": candidates[0],
                "models": candidates[:3],
                "route": "fallback",
                "stream": True,
                "messages": messages,
            },
        ) as response:
            if response.status_code != 200:
                raise HTTPException(
                    status_code=status.HTTP_502_BAD_GATEWAY,
                    detail=f"OpenRouter stream returned HTTP {response.status_code}.",
                )
            async for line in response.aiter_lines():
                if not line.startswith("data: "):
                    continue
                payload = line[6:].strip()
                if payload == "[DONE]":
                    break
                try:
                    chunk = json.loads(payload)
                    delta = chunk["choices"][0].get("delta", {}).get("content", "")
                    model_used = chunk.get("model") or candidates[0]
                    if delta:
                        yield delta, model_used
                except (ValueError, KeyError, IndexError):
                    continue
