import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AlertCircle } from "lucide-react";
import { extractApiError, fetchModelInfo } from "../services/api";
import type { ModelInfoResponse } from "../types/churn";

export const ModelPerformance: React.FC = () => {
  const [info, setInfo] = useState<ModelInfoResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchModelInfo()
      .then(setInfo)
      .catch((err) => setError(extractApiError(err)));
  }, []);

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-3">
        <AlertCircle size={18} /> <span>{error}</span>
      </div>
    );
  }

  if (!info) {
    return <p className="text-slate-400 text-sm">Loading model performance metrics...</p>;
  }

  const { metadata, evaluation_summary } = info;
  const tm = metadata.test_metrics;
  const cm = metadata.confusion_matrix;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Model Performance & Explainability</h2>
        <p className="text-sm text-slate-400">
          Actual experimental results from{" "}
          <span className="font-mono text-indigo-300">notebooks/final_ml_project.ipynb</span> &bull;
          Selected Model: <strong className="text-white">{metadata.model_name}</strong>
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Accuracy", val: tm.Accuracy },
          { label: "Precision", val: tm.Precision },
          { label: "Recall", val: tm.Recall },
          { label: "F1-Score", val: tm.F1 },
          { label: "ROC-AUC", val: tm.ROC_AUC },
          { label: "PR-AUC", val: tm.PR_AUC },
        ].map((m) => (
          <div key={m.label} className="p-4 rounded-xl bg-[#0b1120] border border-indigo-950/80">
            <p className="text-xs text-slate-400">{m.label} (Test)</p>
            <p className="text-2xl font-bold text-indigo-300 mt-1">{m.val.toFixed(4)}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <h3 className="text-base font-semibold text-white mb-4">
            Validation ROC-AUC Comparison
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={evaluation_summary.validation_comparison.slice(0, 8)}
                layout="vertical"
                margin={{ left: 30 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" domain={[0.4, 0.9]} stroke="#94a3b8" />
                <YAxis type="category" dataKey="Model" width={140} stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#312e81",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="ROC_AUC" fill="#6366f1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <h3 className="text-base font-semibold text-white mb-4">
            Top Feature Importances
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metadata.top_features.slice(0, 8)}
                layout="vertical"
                margin={{ left: 30 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={150}
                  stroke="#94a3b8"
                  fontSize={11}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#312e81",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="importance" fill="#10b981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
        <h3 className="text-base font-semibold text-white mb-4">
          Held-Out Test Confusion Matrix (n = {metadata.test_rows})
        </h3>
        <div className="grid grid-cols-2 max-w-md gap-3 text-center">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
            <p className="text-xs text-emerald-300">True Negative (TN)</p>
            <p className="text-2xl font-bold text-white mt-1">{cm[0][0]}</p>
          </div>
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <p className="text-xs text-amber-300">False Positive (FP)</p>
            <p className="text-2xl font-bold text-white mt-1">{cm[0][1]}</p>
          </div>
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30">
            <p className="text-xs text-rose-300">False Negative (FN)</p>
            <p className="text-2xl font-bold text-white mt-1">{cm[1][0]}</p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30">
            <p className="text-xs text-indigo-300">True Positive (TP)</p>
            <p className="text-2xl font-bold text-white mt-1">{cm[1][1]}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
