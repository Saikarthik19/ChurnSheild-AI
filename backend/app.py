"""ChurnShield AI FastAPI application entrypoint."""

from contextlib import asynccontextmanager
import logging
from pathlib import Path
import sys

# Allow running from either project root (`uvicorn backend.app:app`) or `backend/` (`uvicorn app:app`)
_PROJECT_ROOT = str(Path(__file__).resolve().parent.parent)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.config import settings
from backend.database import mongo_manager
from backend.model_loader import model_loader
from backend.routes import analytics, customers, predictions
from backend.schemas import HealthResponse

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("churnshield.app")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load ML pipeline once at startup and connect to MongoDB Atlas."""
    logger.info("Starting ChurnShield AI Backend...")
    model_loader.load()
    mongo_manager.connect()
    yield
    mongo_manager.close()
    logger.info("Shutting down ChurnShield AI Backend.")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Explainable Customer Churn Prediction and Retention Intelligence API",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predictions.router)
app.include_router(customers.router)
app.include_router(analytics.router)


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check():
    """Check API, ML model artifact, and MongoDB Atlas connectivity."""
    db_ok = mongo_manager.is_connected()
    return HealthResponse(
        status="ok" if model_loader.is_loaded() else "degraded",
        model_loaded=model_loader.is_loaded(),
        model_name=model_loader.metadata.get("model_name"),
        model_version=model_loader.metadata.get("model_version"),
        mongodb_connected=db_ok,
        mongodb_error=None if db_ok else mongo_manager.last_error,
    )
