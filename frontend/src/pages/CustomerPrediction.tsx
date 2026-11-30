import React, { useState } from "react";
import { Sparkles, Loader2, AlertCircle, Wand2 } from "lucide-react";
import { extractApiError, submitPrediction } from "../services/api";
import type { CustomerInput, PredictionResponse } from "../types/churn";

interface CustomerPredictionProps {
  onPredictionComplete: (result: PredictionResponse) => void;
}

const DEFAULT_FORM: CustomerInput = {
  customer_name: "",
  gender: "Female",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 3,
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "Yes",
  StreamingMovies: "Yes",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 89.5,
  TotalCharges: 268.5,
};

const SAMPLE_HIGH_RISK: CustomerInput = {
  ...DEFAULT_FORM,
  customer_name: "Sample High-Risk (Month-to-Month Fiber)",
  tenure: 2,
  Contract: "Month-to-month",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  TechSupport: "No",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 95.4,
  TotalCharges: 190.8,
};

const SAMPLE_LOW_RISK: CustomerInput = {
  customer_name: "Sample Loyal (Two-Year Contract)",
  gender: "Male",
  SeniorCitizen: 0,
  Partner: "Yes",
  Dependents: "Yes",
  tenure: 64,
  PhoneService: "Yes",
  MultipleLines: "Yes",
  InternetService: "DSL",
  OnlineSecurity: "Yes",
  OnlineBackup: "Yes",
  DeviceProtection: "Yes",
  TechSupport: "Yes",
  StreamingTV: "No",
  StreamingMovies: "No",
  Contract: "Two year",
  PaperlessBilling: "No",
  PaymentMethod: "Credit card (automatic)",
  MonthlyCharges: 64.2,
  TotalCharges: 4108.8,
};

export const CustomerPrediction: React.FC<CustomerPredictionProps> = ({
  onPredictionComplete,
}) => {
  const [form, setForm] = useState<CustomerInput>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = <K extends keyof CustomerInput>(
    key: K,
    value: CustomerInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.tenure < 0 || form.MonthlyCharges < 0 || form.TotalCharges < 0) {
      setError("Numeric fields (tenure, MonthlyCharges, TotalCharges) must be non-negative.");
      return;
    }
    setLoading(true);
    try {
      const res = await submitPrediction(form);
      onPredictionComplete(res);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const selectClass =
    "w-full rounded-lg bg-[#070b14] border border-slate-700/80 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500";
  const labelClass = "block text-xs font-medium text-slate-400 mb-1.5";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Customer Churn Prediction</h2>
          <p className="text-sm text-slate-400">
            Enter all 19 Telco customer attributes to run real-time ML inference
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setForm(SAMPLE_HIGH_RISK)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium hover:bg-rose-500/25 transition"
          >
            <Wand2 size={14} /> Load High-Risk Sample
          </button>
          <button
            type="button"
            onClick={() => setForm(SAMPLE_LOW_RISK)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-medium hover:bg-emerald-500/25 transition"
          >
            <Wand2 size={14} /> Load Loyal Sample
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-3">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Prediction Request Failed</p>
            <p className="text-rose-200/80 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-2xl bg-[#0b1120] border border-indigo-950/80 space-y-6"
      >
        <div>
          <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider mb-3">
            Demographics & Profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className={labelClass}>Customer Name (Optional)</label>
              <input
                type="text"
                value={form.customer_name || ""}
                onChange={(e) => updateField("customer_name", e.target.value)}
                placeholder="e.g., Alex Morgan"
                className={selectClass}
              />
            </div>
            <div>
              <label className={labelClass}>gender</label>
              <select
                value={form.gender}
                onChange={(e) => updateField("gender", e.target.value as CustomerInput["gender"])}
                className={selectClass}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>SeniorCitizen</label>
              <select
                value={form.SeniorCitizen}
                onChange={(e) => updateField("SeniorCitizen", Number(e.target.value) as 0 | 1)}
                className={selectClass}
              >
                <option value={0}>0 (No)</option>
                <option value={1}>1 (Yes)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Partner</label>
              <select
                value={form.Partner}
                onChange={(e) => updateField("Partner", e.target.value as "Yes" | "No")}
                className={selectClass}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Dependents</label>
              <select
                value={form.Dependents}
                onChange={(e) => updateField("Dependents", e.target.value as "Yes" | "No")}
                className={selectClass}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider mb-3">
            Subscribed Services
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>PhoneService</label>
              <select
                value={form.PhoneService}
                onChange={(e) => updateField("PhoneService", e.target.value as "Yes" | "No")}
                className={selectClass}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>MultipleLines</label>
              <select
                value={form.MultipleLines}
                onChange={(e) =>
                  updateField("MultipleLines", e.target.value as CustomerInput["MultipleLines"])
                }
                className={selectClass}
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
                <option value="No phone service">No phone service</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>InternetService</label>
              <select
                value={form.InternetService}
                onChange={(e) =>
                  updateField("InternetService", e.target.value as CustomerInput["InternetService"])
                }
                className={selectClass}
              >
                <option value="Fiber optic">Fiber optic</option>
                <option value="DSL">DSL</option>
                <option value="No">No</option>
              </select>
            </div>

            {(
              [
                "OnlineSecurity",
                "OnlineBackup",
                "DeviceProtection",
                "TechSupport",
                "StreamingTV",
                "StreamingMovies",
              ] as const
            ).map((field) => (
              <div key={field}>
                <label className={labelClass}>{field}</label>
                <select
                  value={form[field]}
                  onChange={(e) =>
                    updateField(field, e.target.value as CustomerInput[typeof field])
                  }
                  className={selectClass}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                  <option value="No internet service">No internet service</option>
                </select>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-indigo-300 uppercase tracking-wider mb-3">
            Contract & Billing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Contract</label>
              <select
                value={form.Contract}
                onChange={(e) =>
                  updateField("Contract", e.target.value as CustomerInput["Contract"])
                }
                className={selectClass}
              >
                <option value="Month-to-month">Month-to-month</option>
                <option value="One year">One year</option>
                <option value="Two year">Two year</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>PaperlessBilling</label>
              <select
                value={form.PaperlessBilling}
                onChange={(e) =>
                  updateField("PaperlessBilling", e.target.value as "Yes" | "No")
                }
                className={selectClass}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>PaymentMethod</label>
              <select
                value={form.PaymentMethod}
                onChange={(e) =>
                  updateField("PaymentMethod", e.target.value as CustomerInput["PaymentMethod"])
                }
                className={selectClass}
              >
                <option value="Electronic check">Electronic check</option>
                <option value="Mailed check">Mailed check</option>
                <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                <option value="Credit card (automatic)">Credit card (automatic)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>tenure (months, 0–120)</label>
              <input
                type="number"
                min={0}
                max={120}
                value={form.tenure}
                onChange={(e) => updateField("tenure", Number(e.target.value))}
                className={selectClass}
                required
              />
            </div>
            <div>
              <label className={labelClass}>MonthlyCharges ($)</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={500}
                value={form.MonthlyCharges}
                onChange={(e) => updateField("MonthlyCharges", Number(e.target.value))}
                className={selectClass}
                required
              />
            </div>
            <div>
              <label className={labelClass}>TotalCharges ($)</label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={50000}
                value={form.TotalCharges}
                onChange={(e) => updateField("TotalCharges", Number(e.target.value))}
                className={selectClass}
                required
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 disabled:opacity-60 transition"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? "Running ML Inference..." : "Predict Churn & Save"}
          </button>
        </div>
      </form>
    </div>
  );
};
