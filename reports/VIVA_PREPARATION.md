# ChurnShield AI — Viva Preparation Guide (52 Q&As + 2-Minute Presentation Script)

## Two-Minute Project Presentation Script

> "Good morning/afternoon. My CSE305 CA4 project is **ChurnShield AI**, an Explainable Customer Churn Prediction and Retention Intelligence System built for the telecommunications domain.
>
> Customer acquisition costs 5 to 7 times more than retention, so identifying at-risk subscribers early is critical. Using the IBM Telco Customer Churn dataset of 7,043 customers and 19 predictor features, we built a leak-free machine learning pipeline. First, we audited data quality—converting 11 blank `TotalCharges` strings to NaN and removing `customerID`—then performed a stratified 70/15/15 train/validation/test split with `random_state=42`. All imputation, standard scaling, and one-hot encoding are encapsulated inside a `scikit-learn` `ColumnTransformer` fitted strictly on the training set.
>
> We benchmarked 9 individual models—from a `DummyClassifier` baseline up to `XGBoost`—plus `VotingClassifier` and `StackingClassifier`, validated with 5-fold `StratifiedKFold` and tuned via `RandomizedSearchCV`. **Gradient Boosting (Tuned)** achieved the highest validation ROC-AUC of **0.8509** and a held-out test ROC-AUC of **0.8398** with **0.6693** PR-AUC. We also analyzed model diversity, error patterns across TP/TN/FP/FN, and explainability using permutation importance and SHAP, confirming that month-to-month contracts, short tenure, fiber optic service without security/support add-ons, and electronic check payments are top churn drivers.
>
> Finally, we exported the complete pipeline with `joblib` and integrated it into a full-stack application: a **FastAPI** backend with Pydantic validation, **MongoDB Atlas** via PyMongo for persistent customer and prediction history storage, and a **React + TypeScript + Tailwind + Recharts** SaaS dashboard. Thank you, and I welcome your questions."

---

## 52 Technical & Academic Viva Questions and Answers

1. **What is customer churn prediction?**  
   Predicting whether an existing subscriber will discontinue their service within a given period, enabling proactive retention outreach.
2. **Why is churn prediction framed as supervised binary classification?**  
   Because we have historical labeled examples (`Churn = Yes` or `No`) and want to learn a mapping $f(X) \rightarrow \{0, 1\}$ plus probability $P(Y=1|X)$.
3. **Describe the IBM Telco dataset.**  
   7,043 rows, 21 columns: `customerID`, 19 demographic/service/billing predictors, and binary target `Churn` (26.54% Yes, 73.46% No).
4. **Why did you remove `customerID`?**  
   It is a unique identifier with zero generalization power; keeping it would cause overfitting/memorization.
5. **How did you handle `TotalCharges` blank strings?**  
   Converted via `pd.to_numeric(..., errors="coerce")` to `NaN` (11 rows where `tenure == 0`) and imputed them inside the training-fitted `SimpleImputer(strategy="median")` to prevent data leakage.
6. **What is data leakage and how did you prevent it?**  
   Data leakage occurs when information from validation/test sets influences training (e.g., fitting a scaler on the full dataset). We prevented it by splitting 70/15/15 first and wrapping all transformers inside a `Pipeline` fitted only on `X_train`.
7. **Why use a 70/15/15 stratified split?**  
   Stratification preserves the 26.54% churn ratio across Train (4,930), Validation (1,056), and Test (1,057), while keeping the Test set completely untouched until final evaluation.
8. **Why is `OneHotEncoder(handle_unknown="ignore")` important?**  
   It converts categorical variables into binary indicator columns without assuming ordinal order, and prevents crashes if an unseen category appears in production.
9. **Why use `StandardScaler`?**  
   Distance-based and linear/kernel models (KNN, SVM, Logistic Regression) are sensitive to feature scales (e.g., `tenure` 0–72 vs `TotalCharges` 0–8684).
10. **What is the role of `DummyClassifier`?**  
    It establishes a naive baseline (73.48% accuracy, 0.5000 ROC-AUC, 0.0000 recall) proving that accuracy alone is deceptive on imbalanced data.
11. **How does Logistic Regression work?**  
    It models log-odds as a linear combination of features and applies the sigmoid function $\sigma(z) = 1/(1+e^{-z})$ to output calibrated probabilities.
12. **How does a Decision Tree split nodes?**  
    By greedily selecting feature thresholds that maximize impurity reduction (Gini impurity or entropy).
13. **What is K-Nearest Neighbors (KNN)?**  
    A non-parametric, instance-based classifier that predicts the majority class among the $k$ closest training points in scaled feature space.
14. **How does SVM with an RBF kernel classify data?**  
    It finds a maximum-margin hyperplane in a high-dimensional kernel-induced feature space.
15. **What is Bagging and how does Random Forest use it?**  
    Bootstrap Aggregating trains multiple trees on bootstrap samples and averages predictions to reduce variance; Random Forest also subsamples features at each split to decorrelate trees.
16. **What is Boosting?**  
    Sequential ensemble learning where each new weak learner focuses on errors made by previous learners, primarily reducing bias.
17. **How does AdaBoost differ from Gradient Boosting?**  
    AdaBoost reweights misclassified training samples, whereas Gradient Boosting fits each new tree to the negative gradient (pseudo-residuals) of the loss function.
18. **What makes XGBoost distinct?**  
    XGBoost uses second-order Taylor expansion (gradients + Hessians), explicit L1/L2 leaf regularization, shrinkage, and column subsampling for speed and accuracy.
19. **Explain `VotingClassifier` (soft vs hard).**  
    Hard voting takes majority class labels; soft voting averages predicted class probabilities across diverse models, which usually yields smoother, better-calibrated decisions.
20. **Explain `StackingClassifier`.**  
    Trains diverse base models using out-of-fold cross-validation predictions as input features to a meta-learner (Logistic Regression) that learns how to optimally combine them.
21. **Do ensembles always outperform individual models?**  
    No. If base models lack diversity or the dataset signal is well-captured by a single regularized model, a tuned single model (like our Gradient Boosting at 0.8509 val ROC-AUC) can match or beat ensembles.
22. **Why use `StratifiedKFold(n_splits=5)`?**  
    It evaluates models across 5 balanced folds on training data, reporting mean and standard deviation to verify stability.
23. **How does `RandomizedSearchCV` avoid test leakage?**  
    It runs cross-validation strictly inside `X_train, y_train`; `X_test` is never seen during hyperparameter selection.
24. **Define Precision, Recall, and F1-score.**  
    Precision = $TP/(TP+FP)$; Recall = $TP/(TP+FN)$; F1 = harmonic mean $2 \cdot \frac{P \cdot R}{P + R}$.
25. **Why are ROC-AUC and PR-AUC important for churn?**  
    They evaluate ranking quality across all probability thresholds, with PR-AUC being especially informative under class imbalance.
26. **What is a Confusion Matrix?**  
    A 2×2 table of TN, FP, FN, TP. Our test confusion matrix was TN=711, FP=65, FN=148, TP=133.
27. **How did you handle class imbalance?**  
    Using training-only `class_weight="balanced"` (for LR, DT, SVM, RF) and `scale_pos_weight = neg/pos` (for XGBoost), without oversampling validation/test sets.
28. **What is SHAP?**  
    SHapley Additive exPlanations, grounded in cooperative game theory, attributes each feature's exact contribution to moving a prediction away from the base value.
29. **What is Permutation Importance?**  
    Measures the drop in validation ROC-AUC when a single feature column is randomly shuffled, breaking its relationship with the target.
30. **Does high feature importance imply causation?**  
    No. It measures predictive association in observational data, not causal effect.
31. **What did Error Analysis reveal?**  
    False Negatives often had longer tenure or moderate charges, while False Positives shared short-tenure, month-to-month traits with churners.
32. **What is Model Diversity and how did you measure it?**  
    Diversity means models make uncorrelated errors. We measured pairwise prediction disagreement rates and error correlation matrices across LR, DT, SVM, RF, and XGBoost.
33. **Why did you select Gradient Boosting (Tuned) as the final model?**  
    It achieved the highest validation ROC-AUC (0.8509) and PR-AUC (0.6507), strong 5-fold CV stability, and 0.8398 test ROC-AUC.
34. **Why save the entire `Pipeline` with `joblib` instead of just the classifier?**  
    Saving `ColumnTransformer + Classifier` guarantees identical preprocessing (imputation, scaling, encoding) in FastAPI without train-serving skew.
35. **Why use FastAPI for the ML backend?**  
    FastAPI offers high performance, automatic OpenAPI/Swagger docs, async support, and native Pydantic validation.
36. **Why load `model_pipeline.joblib` once at startup?**  
    Loading from disk per request would add severe latency and I/O overhead; `lifespan` startup loading keeps inference in-memory and fast.
37. **How does Pydantic protect `/predict`?**  
    It strictly validates types, allowed categories (`Literal[...]`), and numeric bounds (`tenure >= 0`), returning HTTP 422 on invalid input.
38. **What is a REST API?**  
    Representational State Transfer API using stateless HTTP methods (`GET`, `POST`) and JSON payloads over resource URLs.
39. **Why MongoDB Atlas instead of SQLite/PostgreSQL?**  
    Required by specification; MongoDB's flexible document model stores nested 19-feature customer profiles, predictions, and audit history cleanly in JSON/BSON.
40. **What collections exist in MongoDB Atlas?**  
    `customers`, `predictions`, `prediction_history`, and `model_info`.
41. **How does the backend behave if MongoDB Atlas is unreachable?**  
    It explicitly raises `DatabaseUnavailableError` and returns HTTP 503—never pretending data was saved.
42. **How are database credentials protected?**  
    Stored in `backend/.env` (excluded via `.gitignore`), never hardcoded in frontend or GitHub.
43. **How does the React frontend communicate with FastAPI?**  
    Via Axios HTTP requests to `VITE_API_BASE_URL` with CORS configured on FastAPI.
44. **What are the 7 pages of the React UI?**  
    Overview Dashboard, Customer Prediction, Prediction Results, Prediction History, Customer Management, Model Performance, and About Project.
45. **How is risk stratified in ChurnShield AI?**  
    Low (`< 0.35`), Medium (`0.35 - 0.65`), and High (`>= 0.65`) churn probability.
46. **How is the application prepared for Render and Vercel deployment?**  
    `render.yaml` and `backend/requirements.txt` for Render; `frontend/vercel.json` and `.env.example` templates for Vercel; MongoDB Atlas for cloud DB.
47. **What are the key ethical considerations in churn prediction?**  
    Avoiding discriminatory proxy features, ensuring transparent explanations, and not penalizing customers unfairly based on automated scores.
48. **What is a key limitation of the current model?**  
    It uses a static snapshot without temporal usage logs (e.g., recent support complaints or service outages).
49. **How could Recall be increased in production?**  
    By lowering the classification probability threshold (e.g., from 0.50 to 0.35) or deploying the `StackingClassifier` (0.8429 validation recall).
50. **What is the difference between `validation` and `test` sets?**  
    Validation is used repeatedly to compare models and tune hyperparameters; Test is used once at the end for an unbiased generalization estimate.
51. **How did you verify the saved `model_pipeline.joblib`?**  
    Reloaded it in Section 26 of the notebook and in `pytest`, asserting exact equality of predictions and probabilities.
52. **How would you monitor the model after deployment?**  
    Track feature distribution drift, prediction probability drift, and periodic ground-truth churn outcomes in MongoDB Atlas.
