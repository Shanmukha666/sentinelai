from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Sentinel AI"
    environment: str = "development"
    api_v1_prefix: str = "/v1"
    cors_origins: list[str] = []
    cors_origin_regex: str = r"^https?://(localhost|127\.0\.0\.1|192\.168\.[0-9.]+)(:\d+)?$"
    
    # Security settings
    secret_key: str = ""
    database_url: str = ""
    redis_url: str = ""
    qdrant_url: str = ""


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
