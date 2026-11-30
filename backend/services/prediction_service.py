"""Service layer orchestrating ML inference and MongoDB Atlas persistence."""

from datetime import datetime, timezone
import uuid
from pymongo import DESCENDING

from backend.database import mongo_manager
from backend.model_loader import model_loader
from backend.schemas import CustomerInput


def create_prediction(payload: CustomerInput) -> dict:
    """Run ML prediction and persist customer + prediction + history to MongoDB Atlas."""
    # Ensure MongoDB is available BEFORE claiming persistence
    collections = mongo_manager.get_collections()

    customer_dict = payload.model_dump()
    customer_name = customer_dict.pop("customer_name", None)

    ml_result = model_loader.predict(customer_dict)

    now_iso = datetime.now(timezone.utc).isoformat()
    customer_id = f"CUST-{uuid.uuid4().hex[:8].upper()}"
    prediction_id = f"PRED-{uuid.uuid4().hex[:10].upper()}"

    customer_doc = {
        "customer_id": customer_id,
        "customer_name": customer_name or customer_id,
        "features": customer_dict,
        "latest_prediction": ml_result["predicted_churn"],
        "latest_churn_probability": ml_result["churn_probability"],
        "risk_category": ml_result["risk_category"],
        "created_at": now_iso,
    }

    prediction_doc = {
        "prediction_id": prediction_id,
        "customer_id": customer_id,
        "customer_name": customer_doc["customer_name"],
        "input_features": customer_dict,
        **ml_result,
        "created_at": now_iso,
    }

    history_doc = {
        "prediction_id": prediction_id,
        "customer_id": customer_id,
        "customer_name": customer_doc["customer_name"],
        "predicted_churn": ml_result["predicted_churn"],
        "churn_probability": ml_result["churn_probability"],
        "retention_probability": ml_result["retention_probability"],
        "risk_category": ml_result["risk_category"],
        "model_version": ml_result["model_version"],
        "Contract": customer_dict["Contract"],
        "tenure": customer_dict["tenure"],
        "MonthlyCharges": customer_dict["MonthlyCharges"],
        "created_at": now_iso,
    }

    collections["customers"].insert_one(customer_doc)
    collections["predictions"].insert_one(prediction_doc)
    collections["prediction_history"].insert_one(history_doc)

    # Sync model_info collection if empty
    if collections["model_info"].count_documents({"model_version": ml_result["model_version"]}) == 0:
        collections["model_info"].insert_one({
            **model_loader.metadata,
            "synced_at": now_iso,
        })

    return {
        "prediction_id": prediction_id,
        "customer_id": customer_id,
        **ml_result,
        "created_at": now_iso,
        "storage_status": "saved_to_mongodb_atlas",
    }


def list_predictions(limit: int = 50) -> list[dict]:
    collections = mongo_manager.get_collections()
    cursor = collections["prediction_history"].find({}, {"_id": 0}).sort("created_at", DESCENDING).limit(limit)
    return list(cursor)


def get_prediction_by_id(prediction_id: str) -> dict | None:
    collections = mongo_manager.get_collections()
    return collections["predictions"].find_one({"prediction_id": prediction_id}, {"_id": 0})


def list_customers(limit: int = 100) -> list[dict]:
    collections = mongo_manager.get_collections()
    cursor = collections["customers"].find({}, {"_id": 0}).sort("created_at", DESCENDING).limit(limit)
    return list(cursor)


def get_analytics_summary() -> dict:
    collections = mongo_manager.get_collections()
    hist_col = collections["prediction_history"]
    cust_col = collections["customers"]

    total_predictions = hist_col.count_documents({})
    total_customers = cust_col.count_documents({})
    churn_yes = hist_col.count_documents({"predicted_churn": "Yes"})
    churn_no = hist_col.count_documents({"predicted_churn": "No"})
    high_risk = hist_col.count_documents({"risk_category": "High"})
    medium_risk = hist_col.count_documents({"risk_category": "Medium"})
    low_risk = hist_col.count_documents({"risk_category": "Low"})

    recent = list(hist_col.find({}, {"_id": 0}).sort("created_at", DESCENDING).limit(5))

    return {
        "total_predictions": total_predictions,
        "total_customers": total_customers,
        "churn_distribution": {"Yes": churn_yes, "No": churn_no},
        "risk_distribution": {"High": high_risk, "Medium": medium_risk, "Low": low_risk},
        "high_risk_customers": high_risk,
        "recent_predictions": recent,
    }
