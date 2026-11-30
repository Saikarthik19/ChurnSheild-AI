import axios from "axios";
import type {
  AnalyticsSummary,
  CustomerInput,
  CustomerRecord,
  HealthResponse,
  ModelInfoResponse,
  PredictionHistoryItem,
  PredictionResponse,
} from "../types/churn";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractApiError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail.map((d) => `${d.loc?.join(".")}: ${d.msg}`).join("; ");
    }
    return err.message || "API request failed";
  }
  return err instanceof Error ? err.message : "Unknown error";
}

export async function fetchHealth(): Promise<HealthResponse> {
  const { data } = await apiClient.get<HealthResponse>("/health");
  return data;
}

export async function submitPrediction(
  payload: CustomerInput
): Promise<PredictionResponse> {
  const { data } = await apiClient.post<PredictionResponse>("/predict", payload);
  return data;
}

export async function fetchPredictions(): Promise<{
  count: number;
  predictions: PredictionHistoryItem[];
}> {
  const { data } = await apiClient.get("/predictions");
  return data;
}

export async function fetchCustomers(): Promise<{
  count: number;
  customers: CustomerRecord[];
}> {
  const { data } = await apiClient.get("/customers");
  return data;
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const { data } = await apiClient.get<AnalyticsSummary>("/analytics/summary");
  return data;
}

export async function fetchModelInfo(): Promise<ModelInfoResponse> {
  const { data } = await apiClient.get<ModelInfoResponse>("/model-info");
  return data;
}
