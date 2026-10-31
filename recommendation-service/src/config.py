import os
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Career Path DSS - Recommendation Engine"
    API_V1_PREFIX: str = "/api/v1"
    DEBUG: bool = False
    
    # Internal Service-to-Service Security
    # Services in the internal docker bridge must provide this header
    INTERNAL_API_KEY: str = os.getenv("INTERNAL_API_KEY", "capstone_internal_secret_key_change_in_prod")
    
    # Database and Cache
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://lms_user:lms_password@postgres_db:5432/lms_db")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://redis_cache:6379")
    
    # Recommendation Defaults
    DEFAULT_ALPHA_WEIGHT: float = 0.50  # Weight for Cosine NLP
    DEFAULT_BETA_WEIGHT: float = 0.50   # Weight for AHP Academic Transcript
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings()
