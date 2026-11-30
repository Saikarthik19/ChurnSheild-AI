"""Configuration management for ChurnShield AI FastAPI backend."""

import os
from pathlib import Path
from dotenv import load_dotenv

# Resolve project root relative to backend/config.py
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_DIR.parent

# Load .env from backend/ if present
load_dotenv(BACKEND_DIR / ".env")


class Settings:
    APP_NAME: str = "ChurnShield AI API"
    APP_VERSION: str = "1.0.0"

    # Relative paths resolved from project root
    MODEL_PATH: Path = Path(
        os.getenv("MODEL_PATH", str(PROJECT_ROOT / "models" / "model_pipeline.joblib"))
    )
    METADATA_PATH: Path = Path(
        os.getenv("METADATA_PATH", str(PROJECT_ROOT / "models" / "model_metadata.json"))
    )
    EVAL_SUMMARY_PATH: Path = Path(
        os.getenv(
            "EVAL_SUMMARY_PATH",
            str(PROJECT_ROOT / "artifacts" / "evaluation_summary.json"),
        )
    )

    # MongoDB Atlas configuration (never hardcode credentials)
    MONGODB_URI: str = os.getenv("MONGODB_URI", "").strip()
    MONGODB_DB_NAME: str = os.getenv("MONGODB_DB_NAME", "churnshield_ai").strip()

    # CORS configuration
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000",
        ).split(",")
        if origin.strip()
    ]


settings = Settings()
