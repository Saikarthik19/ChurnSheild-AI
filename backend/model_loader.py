"""Loads the serialized scikit-learn pipeline and metadata once at startup."""

import json
import logging
from typing import Any, Optional
import joblib
import pandas as pd

from backend.config import settings

logger = logging.getLogger("churnshield.model_loader")


class ModelLoader:
    """Singleton wrapper for model_pipeline.joblib and evaluation metadata."""

    def __init__(self) -> None:
        self.pipeline: Any = None
        self.metadata: dict = {}
        self.eval_summary: dict = {}

    def load(self) -> None:
        """Load pipeline and JSON metadata from disk."""
        if not settings.MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Model pipeline not found at {settings.MODEL_PATH}. "
                "Execute notebooks/final_ml_project.ipynb first."
            )

        self.pipeline = joblib.load(settings.MODEL_PATH)
        logger.info("Loaded model pipeline from %s", settings.MODEL_PATH)

        if settings.METADATA_PATH.exists():
            with open(settings.METADATA_PATH, "r", encoding="utf-8") as f:
                self.metadata = json.load(f)

        if settings.EVAL_SUMMARY_PATH.exists():
            with open(settings.EVAL_SUMMARY_PATH, "r", encoding="utf-8") as f:
                self.eval_summary = json.load(f)

    def is_loaded(self) -> bool:
        return self.pipeline is not None

    @staticmethod
    def _risk_category(churn_prob: float) -> str:
        if churn_prob >= 0.65:
            return "High"
        if churn_prob >= 0.35:
            return "Medium"
        return "Low"

    @staticmethod
    def _extract_risk_drivers(customer_data: dict) -> list[dict]:
        """Generate grounded domain/model-aligned explanations for the customer's profile."""
        drivers = []

        if customer_data["Contract"] == "Month-to-month":
            drivers.append({
                "feature": "Contract",
                "value": "Month-to-month",
                "impact_direction": "Increases Churn Risk",
                "detail": "Month-to-month contracts have a 42.7% historical churn rate in the Telco dataset.",
            })
        else:
            drivers.append({
                "feature": "Contract",
                "value": customer_data["Contract"],
                "impact_direction": "Reduces Churn Risk",
                "detail": "Longer-term contracts strongly stabilize retention.",
            })

        tenure = customer_data["tenure"]
        if tenure <= 12:
            drivers.append({
                "feature": "tenure",
                "value": f"{tenure} months",
                "impact_direction": "Increases Churn Risk",
                "detail": "Early-tenure customers (<= 12 months) are in the highest-attrition cohort.",
            })
        elif tenure >= 36:
            drivers.append({
                "feature": "tenure",
                "value": f"{tenure} months",
                "impact_direction": "Reduces Churn Risk",
                "detail": "Long customer tenure is strongly associated with lower churn.",
            })

        if customer_data["InternetService"] == "Fiber optic":
            drivers.append({
                "feature": "InternetService",
                "value": "Fiber optic",
                "impact_direction": "Increases Churn Risk",
                "detail": "Fiber optic subscribers show elevated churn sensitivity, especially without security/support add-ons.",
            })

        if customer_data["OnlineSecurity"] == "No" or customer_data["TechSupport"] == "No":
            drivers.append({
                "feature": "OnlineSecurity / TechSupport",
                "value": f"Security={customer_data['OnlineSecurity']}, Support={customer_data['TechSupport']}",
                "impact_direction": "Increases Churn Risk",
                "detail": "Lack of OnlineSecurity or TechSupport correlates with higher churn.",
            })

        if customer_data["PaymentMethod"] == "Electronic check":
            drivers.append({
                "feature": "PaymentMethod",
                "value": "Electronic check",
                "impact_direction": "Increases Churn Risk",
                "detail": "Electronic check users exhibit 45.3% historical churn compared to ~16% for autopay.",
            })

        return drivers[:5]

    def predict(self, customer_features: dict) -> dict:
        """Run inference using the loaded scikit-learn pipeline."""
        if not self.is_loaded():
            raise RuntimeError("Model pipeline is not loaded.")

        feature_cols = self.metadata.get(
            "feature_columns",
            [
                "gender", "SeniorCitizen", "Partner", "Dependents", "tenure",
                "PhoneService", "MultipleLines", "InternetService",
                "OnlineSecurity", "OnlineBackup", "DeviceProtection",
                "TechSupport", "StreamingTV", "StreamingMovies", "Contract",
                "PaperlessBilling", "PaymentMethod", "MonthlyCharges", "TotalCharges",
            ],
        )

        # Build single-row DataFrame preserving exact column order
        row = {col: customer_features[col] for col in feature_cols}
        df = pd.DataFrame([row])

        pred_class = int(self.pipeline.predict(df)[0])
        probs = self.pipeline.predict_proba(df)[0]
        retention_prob = float(probs[0])
        churn_prob = float(probs[1])

        return {
            "predicted_churn": "Yes" if pred_class == 1 else "No",
            "churn_probability": round(churn_prob, 4),
            "retention_probability": round(retention_prob, 4),
            "risk_category": self._risk_category(churn_prob),
            "model_name": self.metadata.get("model_name", "ChurnShield Model"),
            "model_version": self.metadata.get("model_version", "1.0.0"),
            "risk_drivers": self._extract_risk_drivers(row),
        }


model_loader = ModelLoader()
