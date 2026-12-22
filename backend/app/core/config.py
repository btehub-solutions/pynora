import json
from functools import lru_cache
from pathlib import Path
from typing import Union
from pydantic import field_validator, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "Pynora API"
    environment: str = "development"
    api_v1_prefix: str = "/api/v1"
    cors_origins: Union[str, list[str]] = Field(default="http://localhost:3000,http://127.0.0.1:3000")
    cors_origin_regex: str | None = r"https://.*\.vercel\.app"
    database_url: str = ""
    database_path: str = str(BACKEND_DIR / "pynora.db")
    pynora_api_key: str = "pn_dev_replace_me"

    openrouter_api_key: str = ""
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    openrouter_models: list[str] = [
        "openrouter/free",
        "nvidia/nemotron-3.5-lightning:free",
        "google/gemma-4-26b-a4b-it:free",
        "nvidia/nemotron-3-ultra-550b-a55b:free",
    ]
    openrouter_site_url: str = "http://localhost:3000"
    openrouter_app_name: str = "Pynora"
    openrouter_timeout_seconds: float = 18.0

    @field_validator("cors_origins", mode="after")
    @classmethod
    def parse_cors_origins(cls, value: Union[str, list[str]]) -> list[str]:
        # Already a list
        if isinstance(value, list):
            return value
        
        # Parse string
        if isinstance(value, str):
            trimmed = value.strip()
            # Empty string
            if not trimmed:
                return ["http://localhost:3000", "http://127.0.0.1:3000"]
            # JSON array format
            if trimmed.startswith("["):
                try:
                    return json.loads(trimmed)
                except json.JSONDecodeError:
                    pass
            # Comma-separated format (or single URL)
            return [origin.strip() for origin in trimmed.split(",") if origin.strip()]
        
        # Fallback
        return ["http://localhost:3000", "http://127.0.0.1:3000"]

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
