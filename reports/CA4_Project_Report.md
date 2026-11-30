# ChurnShield AI — Explainable Customer Churn Prediction and Retention Intelligence System

**CSE305 Machine Learning — CA4 Final Technical Report**

---

## 1. Project Title
**ChurnShield AI – Explainable Customer Churn Prediction and Retention Intelligence System**

## 2. Abstract
Customer churn poses a major recurring revenue risk in subscription-based telecommunications. This project presents **ChurnShield AI**, an end-to-end supervised binary classification system built on the IBM Telco Customer Churn dataset (7,043 customer records, 19 predictor features). Using a leak-free `scikit-learn` `ColumnTransformer` pipeline, a stratified 70/15/15 split (`random_state=42`), 5-fold `StratifiedKFold` cross-validation, `RandomizedSearchCV` hyperparameter tuning, ensemble learning (`VotingClassifier`, `StackingClassifier`), model diversity analysis, and SHAP explainability, **Gradient Boosting (Tuned)** achieved the highest validation ROC-AUC (**0.8509**) and a held-out test ROC-AUC of **0.8398** (PR-AUC **0.6693**, Accuracy **79.85%**). The serialized pipeline (`models/model_pipeline.joblib`) powers a FastAPI REST backend integrated with MongoDB Atlas and a React + TypeScript + Tailwind CSS dashboard.

## 3. Problem Statement
Telecommunications providers lose significant revenue when subscribers cancel service. Acquiring replacement subscribers is substantially more expensive than retaining existing ones. The objective is to predict `Churn` (`Yes`/`No`) from customer demographics, account tenure, subscribed services, contract type, and billing data, and to expose calibrated probabilities and risk categories (`Low`, `Medium`, `High`) to retention teams.

## 4. Objectives
1. Perform rigorous data quality auditing, cleaning, and exploratory data analysis on the IBM Telco Customer Churn dataset.
2. Build a leak-free preprocessing and modeling pipeline with stratified 70/15/15 splitting.
3. Benchmark 9 individual classifiers, 5-fold cross-validation, hyperparameter tuning, and ensemble methods.
4. Analyze model diversity, global/local explainability (model-based, permutation importance, SHAP), and error patterns.
5. Persist the complete pipeline via `joblib` and deploy it behind a FastAPI + MongoDB Atlas + React full-stack web application.

## 5. Domain and Real-World Context
In telecom retention workflows, False Negatives (missing an actual churner) directly cost future monthly recurring revenue, whereas False Positives (flagging a loyal customer) incur only a minor outreach or promotional offer cost. Therefore, **ROC-AUC**, **PR-AUC**, **Recall**, and **F1-score** are prioritized alongside Accuracy.

## 6. Dataset Source and Description
- **Source**: IBM Telco Customer Churn (`WA_Fn-UseC_-Telco-Customer-Churn.csv`, Kaggle `blastchar/telco-customer-churn`).
- **Dimensions**: 7,043 rows × 21 columns (1 ID, 19 predictors, 1 target `Churn`).
- **Class Distribution**: `No` = 5,174 (73.46%), `Yes` = 1,869 (26.54%).

## 7. Feature Description
- **Demographics**: `gender`, `SeniorCitizen`, `Partner`, `Dependents`
- **Account**: `tenure`, `Contract`, `PaperlessBilling`, `PaymentMethod`, `MonthlyCharges`, `TotalCharges`
- **Services**: `PhoneService`, `MultipleLines`, `InternetService`, `OnlineSecurity`, `OnlineBackup`, `DeviceProtection`, `TechSupport`, `StreamingTV`, `StreamingMovies`

## 8. Data Quality Analysis
- **Duplicate rows**: 0 exact duplicates; 0 duplicate `customerID` values.
- **Missing / Blank values**: `TotalCharges` contained 11 blank whitespace strings (`" "`), all belonging to new customers with `tenure == 0`.
- **Type conversion**: `TotalCharges` converted to numeric (`pd.to_numeric(..., errors="coerce")`); `SeniorCitizen` cast to integer.
- **Rows before/after cleaning**: 7,043 before, 7,043 after (`customerID` dropped from predictors; 11 `TotalCharges` NaNs imputed inside the training-fitted pipeline).

## 9. Exploratory Data Analysis (EDA)
All 20 visualizations are stored in `artifacts/visualizations/`:
- `01_target_distribution.png`: 73.5% No Churn vs 26.5% Churn.
- `02_feature_distributions.png` & `05_outlier_analysis.png`: Bimodal `tenure`, multi-modal `MonthlyCharges`, no erroneous outliers.
- `06_contract_vs_churn.png`: Month-to-month contracts show 42.7% churn vs 11.3% (One year) and 2.8% (Two year).
- `07_tenure_vs_churn.png` & `08_monthly_charges_vs_churn.png`: Churn concentrates in months 1–12 and \$70–\$105 monthly charges.
- `09_payment_method_vs_churn.png`: Electronic check users churn at 45.3% vs ~15–17% for automatic payments.
- `19_domain_churn_risk_matrix.png`: Month-to-month + Fiber optic is the highest-risk segment.

## 10. Preprocessing
- **Split**: Stratified 70% train (4,930), 15% validation (1,056), 15% test (1,057) with `random_state=42`.
- **Pipeline**: `ColumnTransformer` with numeric (`SimpleImputer(strategy="median")` + `StandardScaler()`) and categorical (`SimpleImputer(strategy="most_frequent")` + `OneHotEncoder(handle_unknown="ignore", sparse_output=False)`).
- **Leakage Prevention**: Preprocessing is fitted strictly on `X_train`. Class imbalance is handled via training-only `class_weight="balanced"` / `scale_pos_weight`.

## 11. Feature Engineering
Domain features (`AvgMonthlySpend`, `ServiceCount`, `IsAutoPay`) were analyzed in Section 10 of the notebook. To preserve exact schema parity across the notebook, FastAPI Pydantic validation, and the React 19-feature form without custom pickled Python classes, the production pipeline operates directly on the 19 canonical features.

## 12. Feature Selection
`customerID` was excluded to prevent memorization. All 19 demographic, service, and billing predictors were retained for full interaction modeling.

## 13. Machine Learning Models
Nine individual classifiers were trained: `DummyClassifier`, `Logistic Regression`, `Decision Tree`, `KNN`, `SVM`, `Random Forest`, `AdaBoost`, `Gradient Boosting`, and `XGBoost`.

## 14. Model Comparison
Validation set (`n = 1,056`) experimental results:

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC | PR-AUC |
|---|---:|---:|---:|---:|---:|---:|
| **Gradient Boosting (Tuned)** | **0.8040** | **0.6667** | 0.5214 | 0.5852 | **0.8509** | **0.6507** |
| VotingClassifier (Soft) | 0.7661 | 0.5426 | 0.7500 | 0.6297 | 0.8490 | 0.6421 |
| StackingClassifier | 0.7528 | 0.5210 | **0.8429** | **0.6439** | 0.8488 | 0.6418 |
| XGBoost (Tuned) | 0.7500 | 0.5175 | **0.8429** | 0.6413 | 0.8483 | 0.6406 |
| Gradient Boosting (Base) | 0.7992 | 0.6491 | 0.5286 | 0.5827 | 0.8473 | 0.6452 |
| Logistic Regression (Tuned) | 0.7396 | 0.5055 | 0.8143 | 0.6238 | 0.8447 | 0.6308 |
| Random Forest (Tuned) | 0.7557 | 0.5250 | 0.8250 | 0.6417 | 0.8436 | 0.6357 |
| AdaBoost | 0.7917 | 0.6240 | 0.5393 | 0.5785 | 0.8426 | 0.6419 |
| SVM | 0.7405 | 0.5068 | 0.8036 | 0.6215 | 0.8242 | 0.5945 |
| KNN | 0.7756 | 0.5719 | 0.6107 | 0.5907 | 0.8230 | 0.5692 |
| Decision Tree | 0.7377 | 0.5035 | 0.7679 | 0.6082 | 0.8195 | 0.5852 |

## 15. Cross-Validation
5-fold `StratifiedKFold` on `X_train` (`n = 4,930`) confirmed low variance across folds:
- `AdaBoost`: ROC-AUC `0.8481 ± 0.0144`
- `Gradient Boosting`: ROC-AUC `0.8466 ± 0.0118`
- `Random Forest`: ROC-AUC `0.8442 ± 0.0100`
- `Logistic Regression`: ROC-AUC `0.8441 ± 0.0123`
- `XGBoost`: ROC-AUC `0.8435 ± 0.0126`

## 16. Hyperparameter Tuning
`RandomizedSearchCV` (5-fold CV, `roc_auc`, training set only) improved validation ROC-AUC for Random Forest (`+0.0090`), Gradient Boosting (`+0.0036` to `0.8509`), and XGBoost (`+0.0036` to `0.8483`). Best Gradient Boosting parameters: `{'subsample': 0.8, 'n_estimators': 200, 'max_depth': 3, 'learning_rate': 0.03}`.

## 17. Ensemble Learning
Bagging (`Random Forest`), boosting (`AdaBoost`, `Gradient Boosting`, `XGBoost`), soft `VotingClassifier`, and `StackingClassifier` were compared. `StackingClassifier` achieved the highest validation F1 (**0.6439**) and Recall (**0.8429**), while `Gradient Boosting (Tuned)` achieved the highest validation ROC-AUC (**0.8509**) and PR-AUC (**0.6507**).

## 18. Model Diversity
Pairwise prediction disagreement and error correlation (`20_model_diversity.png`) confirmed meaningful diversity (~10–15% disagreement) between linear/kernel models (Logistic Regression, SVM) and tree ensembles.

## 19. Explainability and Feature Importance
Model-based importance (`15_feature_importance.png`), permutation importance (`16_permutation_importance.png`), and SHAP summary (`17_shap_summary.png`) consistently identified `Contract_Month-to-month` (0.3616), `tenure` (0.1590), `MonthlyCharges` (0.0811), `InternetService_Fiber optic` (0.0807), `OnlineSecurity_No` (0.0778), and `TotalCharges` (0.0752) as top predictive features (representing statistical association, not causation).

## 20. Error Analysis
Analysis of TP, TN, FP, and FN (`18_error_analysis.png`) showed that False Negatives typically have longer tenure or lower monthly charges than obvious churners, whereas False Positives share short-tenure, month-to-month characteristics with churners.

## 21. Final Model Selection
**Gradient Boosting (Tuned)** was selected dynamically based on the highest validation ROC-AUC (**0.8509**) and PR-AUC (**0.6507**), strong 5-fold CV stability, and fast single-estimator inference.

## 22. ML Pipeline and Model Persistence
The full `Pipeline(preprocessor, classifier)` was exported via `joblib.dump(final_pipeline, "models/model_pipeline.joblib")` and verified via `joblib.load` with identical predictions and probabilities.

## 23. Backend API Architecture
Modular FastAPI application (`backend/app.py`) with `GET /health`, `POST /predict`, `GET /predictions`, `GET /predictions/{prediction_id}`, `GET /customers`, `GET /analytics/summary`, and `GET /model-info`.

## 24. Frontend UI
React + TypeScript + Vite + Tailwind CSS + Recharts + Lucide React SaaS dashboard (`frontend/`) with 7 pages: Overview Dashboard, Customer Prediction, Prediction Results, Prediction History, Customer Management, Model Performance, and About Project.

## 25. Frontend-Backend-ML Integration
Verified end-to-end flow: React form $\rightarrow$ `POST /predict` $\rightarrow$ `model_pipeline.joblib` $\rightarrow$ MongoDB Atlas persistence $\rightarrow$ JSON response $\rightarrow$ React results & history views.

## 26. Deployment
Configured for Render (`render.yaml`), Vercel (`frontend/vercel.json`), and MongoDB Atlas (`backend/.env.example`, `frontend/.env.example`).

## 27. Results and Interpretation
On the untouched **Test Set (`n = 1,057`)**, `Gradient Boosting (Tuned)` achieved:
- **Accuracy**: `0.7985` (79.85%)
- **Precision**: `0.6717`
- **Recall**: `0.4733`
- **F1-score**: `0.5553`
- **ROC-AUC**: `0.8398`
- **PR-AUC**: `0.6693`
- **Confusion Matrix**: `TN = 711`, `FP = 65`, `FN = 148`, `TP = 133`

## 28. Limitations
1. Cross-sectional snapshot without longitudinal usage or support-ticket text.
2. Feature importance indicates correlation, not causal intervention effects.
3. Default 0.50 decision threshold yields conservative precision (0.6717) and moderate recall (0.4733); lowering the threshold (or using `StackingClassifier`) increases recall if retention outreach is inexpensive.

## 29. Future Improvements
1. Cost-sensitive threshold optimization based on Customer Lifetime Value (CLV).
2. Real-time per-prediction TreeSHAP values returned in `POST /predict`.
3. Automated drift monitoring and scheduled retraining pipelines.

## 30. Conclusion
ChurnShield AI delivers a complete, reproducible, explainable, and production-ready ML system satisfying all CSE305 CA4 engineering and academic requirements.

## 31. References
1. IBM Sample Data Sets — Telco Customer Churn (`https://www.kaggle.com/datasets/blastchar/telco-customer-churn`).
2. Pedregosa et al., *Scikit-learn: Machine Learning in Python*, JMLR 12, 2011.
3. Chen & Guestrin, *XGBoost: A Scalable Tree Boosting System*, KDD 2016.
4. Lundberg & Lee, *A Unified Approach to Interpreting Model Predictions (SHAP)*, NeurIPS 2017.
5. FastAPI Documentation (`https://fastapi.tiangolo.com/`).
