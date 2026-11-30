"""Analytics and model metadata API routes."""

from fastapi import APIRouter, HTTPException
from backend.database import DatabaseUnavailableError
from backend.model_loader import model_loader
from backend.services import prediction_service

router = APIRouter(tags=["Analytics & Model"])


@router.get("/analytics/summary")
def analytics_summary():
    """Return live MongoDB Atlas prediction & risk analytics."""
    try:
        return prediction_service.get_analytics_summary()
    except DatabaseUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/model-info")
def model_info():
    """Return loaded ML model metadata and notebook evaluation metrics."""
    if not model_loader.is_loaded():
        raise HTTPException(status_code=503, detail="Model pipeline is not loaded.")
    return {
        "metadata": model_loader.metadata,
        "evaluation_summary": model_loader.eval_summary,
    }
