export interface CustomerInput {
  customer_name?: string;
  gender: "Male" | "Female";
  SeniorCitizen: 0 | 1;
  Partner: "Yes" | "No";
  Dependents: "Yes" | "No";
  tenure: number;
  PhoneService: "Yes" | "No";
  MultipleLines: "Yes" | "No" | "No phone service";
  InternetService: "DSL" | "Fiber optic" | "No";
  OnlineSecurity: "Yes" | "No" | "No internet service";
  OnlineBackup: "Yes" | "No" | "No internet service";
  DeviceProtection: "Yes" | "No" | "No internet service";
  TechSupport: "Yes" | "No" | "No internet service";
  StreamingTV: "Yes" | "No" | "No internet service";
  StreamingMovies: "Yes" | "No" | "No internet service";
  Contract: "Month-to-month" | "One year" | "Two year";
  PaperlessBilling: "Yes" | "No";
  PaymentMethod:
    | "Electronic check"
    | "Mailed check"
    | "Bank transfer (automatic)"
    | "Credit card (automatic)";
  MonthlyCharges: number;
  TotalCharges: number;
}

export interface RiskDriver {
  feature: string;
  value: string | number;
  impact_direction: string;
  detail: string;
}

export interface PredictionResponse {
  prediction_id: string;
  customer_id: string;
  predicted_churn: "Yes" | "No";
  churn_probability: number;
  retention_probability: number;
  risk_category: "Low" | "Medium" | "High";
  model_name: string;
  model_version: string;
  created_at: string;
  storage_status: string;
  risk_drivers: RiskDriver[];
}

export interface PredictionHistoryItem {
  prediction_id: string;
  customer_id: string;
  customer_name: string;
  predicted_churn: "Yes" | "No";
  churn_probability: number;
  retention_probability: number;
  risk_category: "Low" | "Medium" | "High";
  model_version: string;
  Contract: string;
  tenure: number;
  MonthlyCharges: number;
  created_at: string;
}

export interface CustomerRecord {
  customer_id: string;
  customer_name: string;
  features: CustomerInput;
  latest_prediction: "Yes" | "No";
  latest_churn_probability: number;
  risk_category: "Low" | "Medium" | "High";
  created_at: string;
}

export interface AnalyticsSummary {
  total_predictions: number;
  total_customers: number;
  churn_distribution: { Yes: number; No: number };
  risk_distribution: { High: number; Medium: number; Low: number };
  high_risk_customers: number;
  recent_predictions: PredictionHistoryItem[];
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  model_name?: string;
  model_version?: string;
  mongodb_connected: boolean;
  mongodb_error?: string;
}

export interface ModelInfoResponse {
  metadata: {
    model_name: string;
    model_version: string;
    dataset: string;
    train_rows: number;
    val_rows: number;
    test_rows: number;
    test_metrics: {
      Model: string;
      Accuracy: number;
      Precision: number;
      Recall: number;
      F1: number;
      ROC_AUC: number;
      PR_AUC: number;
    };
    confusion_matrix: number[][];
    top_features: { feature: string; importance: number }[];
  };
  evaluation_summary: {
    validation_comparison: {
      Model: string;
      Accuracy: number;
      Precision: number;
      Recall: number;
      F1: number;
      ROC_AUC: number;
      PR_AUC: number;
    }[];
    cv_results: {
      Model: string;
      CV_ROC_AUC_Mean: number;
      CV_ROC_AUC_Std: number;
      CV_F1_Mean: number;
      CV_F1_Std: number;
      CV_Recall_Mean: number;
    }[];
  };
}
