# 🛡️ ChurnShield AI — Explainable Customer Churn Prediction & Retention Intelligence System

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6.svg)](https://www.typescriptlang.org/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248.svg)](https://www.mongodb.com/atlas)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-1.5+-F7931E.svg)](https://scikit-learn.org/)

**ChurnShield AI** is a full-stack, explainable Machine Learning application built for **CSE305 (Machine Learning) CA4**. It predicts whether a telecommunications subscriber will discontinue their subscription (`Churn`: Yes/No) using the **IBM Telco Customer Churn** dataset (7,043 records, 19 predictor features), provides calibrated probabilities and risk tiers (`Low`, `Medium`, `High`), persists predictions to **MongoDB Atlas**, and surfaces live analytics through a **React + TypeScript + Tailwind CSS** SaaS dashboard.

---

## 🏗️ System Architecture

![System Architecture](architecture.png)

1. **Offline ML Pipeline (`notebooks/final_ml_project.ipynb`)**: 33-section reproducible Jupyter Notebook covering data quality auditing, EDA, leak-free `ColumnTransformer` preprocessing, 9 individual classifiers + `VotingClassifier` + `StackingClassifier`, 5-fold `StratifiedKFold` cross-validation, `RandomizedSearchCV` tuning, model diversity analysis, SHAP & permutation explainability, error analysis, and `joblib` serialization.
2. **Backend API (`backend/`)**: FastAPI + Pydantic + PyMongo. Loads `models/model_pipeline.joblib` once at startup, validates all 19 Telco features, runs real-time inference, and stores customer & prediction records in MongoDB Atlas.
3. **Frontend UI (`frontend/`)**: React + Vite + TypeScript + Tailwind CSS + Recharts + Lucide React with 7 dedicated views (Overview Dashboard, Customer Prediction, Prediction Results, Prediction History, Customer Management, Model Performance, and About Project).

---

## 📊 Experimental Results (IBM Telco Customer Churn)

- **Data Split**: Stratified 70% Train (`4,930`) / 15% Validation (`1,056`) / 15% Test (`1,057`), `random_state=42`
- **Selected Production Model**: **Gradient Boosting (Tuned)** (selected dynamically by highest validation ROC-AUC `0.8509`)

### Held-Out Test Set Performance (`n = 1,057`)
| Metric | Score |
|---|---:|
| **Accuracy** | `0.7985` (79.85%) |
| **Precision** | `0.6717` |
| **Recall** | `0.4733` |
| **F1-Score** | `0.5553` |
| **ROC-AUC** | `0.8398` |
| **PR-AUC** | `0.6693` |

**Confusion Matrix (Test Set):** `TN = 711`, `FP = 65`, `FN = 148`, `TP = 133`

### Top Churn Drivers (Model Importance & SHAP)
1. `Contract_Month-to-month` (`0.3616`)
2. `tenure` (`0.1590`)
3. `MonthlyCharges` (`0.0811`)
4. `InternetService_Fiber optic` (`0.0807`)
5. `OnlineSecurity_No` (`0.0778`)
6. `TotalCharges` (`0.0752`)

---

## 📁 Project Structure

```text
ChurnShield-AI/
├── dataset/                        # IBM Telco Customer Churn CSV (7,043 rows)
├── notebooks/
│   └── final_ml_project.ipynb      # Complete 33-section executed ML notebook
├── models/
│   ├── model_pipeline.joblib       # Serialized ColumnTransformer + Classifier
│   └── model_metadata.json         # Model version, schema, and test metrics
├── artifacts/
│   ├── evaluation_summary.json     # Full CV, tuning, and ensemble benchmarks
│   └── visualizations/             # 20 publication-ready EDA & ML charts
├── backend/
│   ├── app.py                      # FastAPI entrypoint & lifespan loader
│   ├── config.py                   # Environment & path configuration
│   ├── database.py                 # MongoDB Atlas (PyMongo) manager
│   ├── schemas.py                  # Pydantic input/output schemas
│   ├── model_loader.py             # Singleton Joblib inference & risk drivers
│   ├── routes/                     # /predict, /predictions, /customers, /analytics, /model-info
│   ├── services/                   # Business logic & MongoDB persistence
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/             # Sidebar, RiskBadge
│   │   ├── pages/                  # 7 SaaS dashboard pages
│   │   ├── services/               # Axios API client
│   │   └── types/                  # TypeScript interfaces
│   ├── package.json
│   ├── vercel.json
│   └── .env.example
├── reports/
│   ├── CA4_Project_Report.md       # 31-section technical report
│   ├── VIVA_PREPARATION.md         # 52 Q&As + 2-minute presentation script
│   └── CA4_REQUIREMENT_CHECKLIST.md
├── tests/
│   └── test_api_and_model.py       # Automated pytest suite
├── architecture.png
├── render.yaml
├── requirements.txt
└── README.md
```

---

## 🚀 Local Setup (Windows / macOS / Linux)

### 1. Install Python Dependencies
```powershell
cd ChurnShield-AI
pip install -r requirements.txt
```

### 2. Configure MongoDB Atlas (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and add your MongoDB Atlas connection string:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB_NAME=churnshield_ai
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

### 3. Start the FastAPI Backend
```powershell
cd ChurnShield-AI
uvicorn backend.app:app --reload --port 8000
```
- Health check: `http://127.0.0.1:8000/health`
- Swagger API Docs: `http://127.0.0.1:8000/docs`

### 4. Start the React Frontend
```powershell
cd ChurnShield-AI/frontend
npm install
npm run dev
```
- App URL: `http://localhost:5173`

### 5. Run Automated Tests
```powershell
cd ChurnShield-AI
pytest -v tests/test_api_and_model.py
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | API, ML model, and MongoDB Atlas health check |
| `POST` | `/predict` | Predict churn, compute probabilities & risk tier, save to MongoDB Atlas |
| `GET` | `/predictions` | Retrieve prediction history from MongoDB Atlas |
| `GET` | `/predictions/{prediction_id}` | Retrieve a specific prediction record |
| `GET` | `/customers` | List stored customer profiles |
| `GET` | `/analytics/summary` | Live database summary statistics |
| `GET` | `/model-info` | Loaded model metadata and notebook evaluation benchmarks |

---

## ☁️ Deployment

- **MongoDB Atlas**: Create a cluster, configure network access, and copy your `MONGODB_URI`.
- **Render (Backend)**: Deploy via `render.yaml` (`uvicorn backend.app:app --host 0.0.0.0 --port $PORT`). Set `MONGODB_URI`, `MONGODB_DB_NAME`, and `CORS_ORIGINS`.
- **Vercel (Frontend)**: Set Root Directory to `frontend`, Build Command `npm run build`, Output Directory `dist`, and set `VITE_API_BASE_URL` to your Render backend URL.
