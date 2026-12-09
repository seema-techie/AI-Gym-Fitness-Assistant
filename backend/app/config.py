import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BASE_DIR.parent

# Load .env from root or backend directory if present
load_dotenv(ROOT_DIR / ".env")
load_dotenv(BASE_DIR / ".env")


class Settings:
    PORT: int = int(os.getenv("PORT", "8000"))
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
        ).split(",")
        if origin.strip()
    ]
    SQLITE_DB_PATH: str = os.getenv(
        "SQLITE_DB_PATH", str(BASE_DIR / "fitness.db")
    )
    MONGO_URI: str = os.getenv("MONGO_URI", "").strip()

    JWT_SECRET: str = os.getenv(
        "JWT_SECRET", "dev-ai-gym-fitness-assistant-secret-key-2026-change-me"
    )
    ACCESS_TOKEN_EXPIRE_HOURS: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_HOURS", "72"))

    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "demo").strip().lower()
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "").strip()
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()


settings = Settings()
