"""Pydantic request and response schemas matching the Telco Churn dataset."""

from typing import Literal, Optional, Any
from pydantic import BaseModel, Field


class CustomerInput(BaseModel):
    """Exact 19 predictor features required by model_pipeline.joblib."""

    customer_name: Optional[str] = Field(
        default=None, description="Optional label or customer reference for UI display"
    )
    gender: Literal["Male", "Female"]
    SeniorCitizen: Literal[0, 1]
    Partner: Literal["Yes", "No"]
    Dependents: Literal["Yes", "No"]
    tenure: int = Field(..., ge=0, le=120, description="Months with the company")
    PhoneService: Literal["Yes", "No"]
    MultipleLines: Literal["Yes", "No", "No phone service"]
    InternetService: Literal["DSL", "Fiber optic", "No"]
    OnlineSecurity: Literal["Yes", "No", "No internet service"]
    OnlineBackup: Literal["Yes", "No", "No internet service"]
    DeviceProtection: Literal["Yes", "No", "No internet service"]
    TechSupport: Literal["Yes", "No", "No internet service"]
    StreamingTV: Literal["Yes", "No", "No internet service"]
    StreamingMovies: Literal["Yes", "No", "No internet service"]
    Contract: Literal["Month-to-month", "One year", "Two year"]
    PaperlessBilling: Literal["Yes", "No"]
    PaymentMethod: Literal[
        "Electronic check",
        "Mailed check",
        "Bank transfer (automatic)",
        "Credit card (automatic)",
    ]
    MonthlyCharges: float = Field(..., ge=0.0, le=500.0)
    TotalCharges: float = Field(..., ge=0.0, le=50000.0)


class RiskDriver(BaseModel):
    feature: str
    value: Any
    impact_direction: str
    detail: str


class PredictionResponse(BaseModel):
    prediction_id: str
    customer_id: str
    predicted_churn: Literal["Yes", "No"]
    churn_probability: float
    retention_probability: float
    risk_category: Literal["Low", "Medium", "High"]
    model_name: str
    model_version: str
    created_at: str
    storage_status: str
    risk_drivers: list[RiskDriver]


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    model_name: Optional[str] = None
    model_version: Optional[str] = None
    mongodb_connected: bool
    mongodb_error: Optional[str] = None
