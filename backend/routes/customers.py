"""Customer management API routes."""

from fastapi import APIRouter, HTTPException, Query
from backend.database import DatabaseUnavailableError
from backend.services import prediction_service

router = APIRouter(tags=["Customers"])


@router.get("/customers")
def get_customers(limit: int = Query(default=100, ge=1, le=500)):
    """List stored customer records from MongoDB Atlas."""
    try:
        items = prediction_service.list_customers(limit=limit)
        return {"count": len(items), "customers": items}
    except DatabaseUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
