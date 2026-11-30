import React, { useEffect, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { extractApiError, fetchPredictions } from "../services/api";
import type { PredictionHistoryItem } from "../types/churn";
import { RiskBadge } from "../components/RiskBadge";

export const PredictionHistory: React.FC = () => {
  const [items, setItems] = useState<PredictionHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPredictions();
      setItems(res.predictions);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Prediction History</h2>
          <p className="text-sm text-slate-400">
            Audit log retrieved from MongoDB Atlas (`prediction_history` collection)
          </p>
        </div>
        <button
          onClick={loadHistory}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80 overflow-x-auto">
        {items.length > 0 ? (
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 pr-4">Prediction ID</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Contract</th>
                <th className="py-3 pr-4">Tenure</th>
                <th className="py-3 pr-4">Monthly ($)</th>
                <th className="py-3 pr-4">Churn</th>
                <th className="py-3 pr-4">Prob</th>
                <th className="py-3 pr-4">Risk</th>
                <th className="py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {items.map((row) => (
                <tr key={row.prediction_id} className="hover:bg-slate-800/30">
                  <td className="py-3 pr-4 font-mono text-xs text-indigo-300">
                    {row.prediction_id}
                  </td>
                  <td className="py-3 pr-4 text-slate-200">{row.customer_name}</td>
                  <td className="py-3 pr-4 text-slate-400">{row.Contract}</td>
                  <td className="py-3 pr-4 text-slate-300">{row.tenure} mo</td>
                  <td className="py-3 pr-4 text-slate-300">${row.MonthlyCharges.toFixed(2)}</td>
                  <td className="py-3 pr-4 font-semibold">
                    <span
                      className={
                        row.predicted_churn === "Yes" ? "text-rose-400" : "text-emerald-400"
                      }
                    >
                      {row.predicted_churn}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-200">
                    {(row.churn_probability * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 pr-4">
                    <RiskBadge risk={row.risk_category} />
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-slate-500 py-6 text-center">
            {loading ? "Loading history..." : "No prediction records found."}
          </p>
        )}
      </div>
    </div>
  );
};
