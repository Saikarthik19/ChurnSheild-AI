"""Automated integration & unit tests for ChurnShield AI ML pipeline and FastAPI backend."""

from pathlib import Path
import sys
import pytest
from fastapi.testclient import TestClient

PROJECT_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(PROJECT_ROOT))

from backend.app import app
from backend.database import mongo_manager
from backend.model_loader import model_loader

SAMPLE_HIGH_RISK = {
    "customer_name": "Test Customer",
    "gender": "Female",
    "SeniorCitizen": 0,
    "Partner": "No",
    "Dependents": "No",
    "tenure": 2,
    "PhoneService": "Yes",
    "MultipleLines": "No",
    "InternetService": "Fiber optic",
    "OnlineSecurity": "No",
    "OnlineBackup": "No",
    "DeviceProtection": "No",
    "TechSupport": "No",
    "StreamingTV": "Yes",
    "StreamingMovies": "Yes",
    "Contract": "Month-to-month",
    "PaperlessBilling": "Yes",
    "PaymentMethod": "Electronic check",
    "MonthlyCharges": 95.4,
    "TotalCharges": 190.8,
}


class _InMemoryCollection:
    """Minimal PyMongo-compatible collection double for offline unit testing."""

    def __init__(self):
        self.docs = []

    def insert_one(self, doc):
        self.docs.append(dict(doc))

    def count_documents(self, query):
        return len(self._filter(query))

    def find_one(self, query, projection=None):
        matches = self._filter(query)
        return matches[0] if matches else None

    def find(self, query, projection=None):
        return _InMemoryCursor(self._filter(query))

    def _filter(self, query):
        if not query:
            return list(self.docs)
        return [d for d in self.docs if all(d.get(k) == v for k, v in query.items())]


class _InMemoryCursor:
    def __init__(self, docs):
        self.docs = docs

    def sort(self, key, direction):
        self.docs.sort(key=lambda d: d.get(key, ""), reverse=(direction == -1))
        return self

    def limit(self, n):
        self.docs = self.docs[:n]
        return self

    def __iter__(self):
        return iter(self.docs)


def test_model_artifact_loads_and_predicts():
    model_loader.load()
    assert model_loader.is_loaded()
    res = model_loader.predict(SAMPLE_HIGH_RISK)
    assert res["predicted_churn"] in ("Yes", "No")
    assert 0.0 <= res["churn_probability"] <= 1.0
    assert abs((res["churn_probability"] + res["retention_probability"]) - 1.0) < 1e-3
    assert res["risk_category"] in ("Low", "Medium", "High")


def test_health_and_model_info_endpoints():
    with TestClient(app) as client:
        r_health = client.get("/health")
        assert r_health.status_code == 200
        body = r_health.json()
        assert body["model_loaded"] is True
        assert body["model_name"] is not None

        r_info = client.get("/model-info")
        assert r_info.status_code == 200
        info = r_info.json()
        assert "test_metrics" in info["metadata"]
        assert "confusion_matrix" in info["metadata"]


def test_predict_rejects_invalid_input():
    with TestClient(app) as client:
        bad_payload = dict(SAMPLE_HIGH_RISK)
        bad_payload["tenure"] = -5
        r = client.post("/predict", json=bad_payload)
        assert r.status_code == 422


def test_predict_explicit_error_when_mongodb_unavailable(monkeypatch):
    with TestClient(app) as client:
        monkeypatch.setattr(mongo_manager, "_db", None)
        monkeypatch.setattr(mongo_manager, "is_connected", lambda: False)
        r = client.post("/predict", json=SAMPLE_HIGH_RISK)
        assert r.status_code == 503
        assert "MongoDB" in r.json()["detail"]


def test_full_prediction_and_history_flow(monkeypatch):
    fake_collections = {
        "customers": _InMemoryCollection(),
        "predictions": _InMemoryCollection(),
        "prediction_history": _InMemoryCollection(),
        "model_info": _InMemoryCollection(),
    }
    monkeypatch.setattr(mongo_manager, "get_collections", lambda: fake_collections)

    with TestClient(app) as client:
        r_pred = client.post("/predict", json=SAMPLE_HIGH_RISK)
        assert r_pred.status_code == 200
        pred_data = r_pred.json()
        assert pred_data["storage_status"] == "saved_to_mongodb_atlas"
        pred_id = pred_data["prediction_id"]

        r_hist = client.get("/predictions")
        assert r_hist.status_code == 200
        assert r_hist.json()["count"] == 1

        r_detail = client.get(f"/predictions/{pred_id}")
        assert r_detail.status_code == 200
        assert r_detail.json()["prediction_id"] == pred_id

        r_cust = client.get("/customers")
        assert r_cust.status_code == 200
        assert r_cust.json()["count"] == 1

        r_sum = client.get("/analytics/summary")
        assert r_sum.status_code == 200
        assert r_sum.json()["total_predictions"] == 1
