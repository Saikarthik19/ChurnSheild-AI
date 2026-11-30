# ChurnShield AI — CA4 Requirement Checklist

Status Legend:
- **VERIFIED**: Implemented and verified by execution/test in this session.
- **COMPLETED**: Implemented and ready; requires external user credentials/hosting action for live cloud execution.
- **PENDING**: Not yet completed.

| # | CA4 Task / Technical Constraint | Status | Evidence (File / Section / Endpoint / Test) |
|---|---|---|---|
| 1 | Project structure & relative paths | VERIFIED | `ChurnShield-AI/` hierarchy created; relative paths in `notebooks/final_ml_project.ipynb` & `backend/config.py` |
| 2 | IBM Telco dataset (7,043 rows, real data) | VERIFIED | `dataset/WA_Fn-UseC_-Telco-Customer-Churn.csv` (7,043 × 21) |
| 3 | Complete 33-section Jupyter Notebook | VERIFIED | `notebooks/final_ml_project.ipynb` (78 cells, executed cleanly via `nbconvert`) |
| 4 | Data quality checks & cleaning | VERIFIED | Sections 7–8 (`TotalCharges` 11 blanks handled, `customerID` dropped) |
| 5 | 19+ required visualizations | VERIFIED | 20 PNG charts in `artifacts/visualizations/` |
| 6 | Stratified 70/15/15 split (`random_state=42`) | VERIFIED | Section 12 (`train=4930`, `val=1056`, `test=1057`) |
| 7 | Leak-free `ColumnTransformer` + `Pipeline` | VERIFIED | Section 13 (fitted strictly on `X_train`) |
| 8 | 9 individual ML models + baseline | VERIFIED | Sections 14–15 (Dummy, LR, DT, KNN, SVM, RF, AdaBoost, GB, XGBoost) |
| 9 | Full evaluation metrics & comparison table | VERIFIED | Section 16 & `artifacts/evaluation_summary.json` |
| 10 | 5-fold `StratifiedKFold` cross-validation | VERIFIED | Section 17 (mean & std reported) |
| 11 | Hyperparameter tuning (`RandomizedSearchCV`) | VERIFIED | Section 18 (training set only, best params & delta reported) |
| 12 | Ensemble learning (6 ensembles compared) | VERIFIED | Section 19 (RF, AdaBoost, GB, XGB, Voting, Stacking) |
| 13 | Model diversity analysis | VERIFIED | Section 20 & `20_model_diversity.png` |
| 14 | Explainability (Feature, Permutation, SHAP) | VERIFIED | Section 21 & `15/16/17_*.png` |
| 15 | Error analysis (TP, TN, FP, FN) | VERIFIED | Section 22 & `18_error_analysis.png` |
| 16 | Dynamic final model selection & export | VERIFIED | Sections 23–26 (`Gradient Boosting (Tuned)`, `models/model_pipeline.joblib`, reload verified) |
| 17 | Modular FastAPI backend + Pydantic | VERIFIED | `backend/app.py`, `schemas.py`, `routes/`, `services/`; verified via `pytest` (5/5 passed) |
| 18 | MongoDB Atlas integration (`PyMongo` only) | VERIFIED | `backend/database.py` (collections: `customers`, `predictions`, `prediction_history`, `model_info`; verified live Atlas connection to `churnshield_ai`, `POST /predict` -> `saved_to_mongodb_atlas`, and `GET /analytics/summary`) |
| 19 | React + Vite + TS + Tailwind + Recharts UI | VERIFIED | `frontend/` (7 pages; `tsc && vite build` passed cleanly) |
| 20 | End-to-end integration tests | VERIFIED | `tests/test_api_and_model.py` (`pytest -v`: 5 passed) |
| 21 | Deployment configs (Render, Vercel, Atlas) | COMPLETED | `render.yaml`, `frontend/vercel.json`, `.env.example` templates, `README.md` |
| 22 | 31-section Technical Report | VERIFIED | `reports/CA4_Project_Report.md` |
| 23 | 50+ Q&A Viva Prep + 2-min script | VERIFIED | `reports/VIVA_PREPARATION.md` |
