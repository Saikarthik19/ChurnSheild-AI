"""Prediction API routes."""

from fastapi import APIRouter, HTTPException, Query
from pymongo.errors import PyMongoError

from backend.database import DatabaseUnavailableError
from backend.schemas import CustomerInput, PredictionResponse
from backend.services import prediction_service

router = APIRouter(tags=["Predictions"])


@router.post("/predict", response_model=PredictionResponse)
def predict_churn(payload: CustomerInput):
    """Predict customer churn using saved ML pipeline and persist to MongoDB Atlas."""
    try:
        return prediction_service.create_prediction(payload)
    except DatabaseUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except PyMongoError as exc:
        raise HTTPException(status_code=503, detail=f"MongoDB write error: {exc}") from exc


@router.get("/predictions")
def get_predictions(limit: int = Query(default=50, ge=1, le=500)):
    """Retrieve prediction history from MongoDB Atlas."""
    try:
        items = prediction_service.list_predictions(limit=limit)
        return {"count": len(items), "predictions": items}
    except DatabaseUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/predictions/{prediction_id}")
def get_prediction_detail(prediction_id: str):
    """Retrieve a single prediction record by prediction_id."""
    try:
        record = prediction_service.get_prediction_by_id(prediction_id)
    except DatabaseUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    if record is None:
        raise HTTPException(status_code=404, detail=f"Prediction '{prediction_id}' not found.")
    return record
