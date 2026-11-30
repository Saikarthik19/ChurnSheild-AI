import React, { useEffect, useState } from "react";
import { AlertTriangle, Activity, Users, ShieldAlert, Cpu, RefreshCw } from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  extractApiError,
  fetchAnalyticsSummary,
  fetchModelInfo,
} from "../services/api";
import type { AnalyticsSummary, ModelInfoResponse } from "../types/churn";
import { RiskBadge } from "../components/RiskBadge";

export const OverviewDashboard: React.FC = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setDbError(null);
    try {
      const m = await fetchModelInfo();
      setModelInfo(m);
    } catch {
      // handled below if needed
    }
    try {
      const s = await fetchAnalyticsSummary();
      setSummary(s);
    } catch (err) {
      setDbError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const churnPieData = summary
    ? [
        { name: "No Churn", value: summary.churn_distribution.No },
        { name: "Churn", value: summary.churn_distribution.Yes },
      ]
    : [];

  const riskBarData = summary
    ? [
        { risk: "Low", count: summary.risk_distribution.Low },
        { risk: "Medium", count: summary.risk_distribution.Medium },
        { risk: "High", count: summary.risk_distribution.High },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Overview Dashboard</h2>
          <p className="text-sm text-slate-400">
            Live MongoDB Atlas analytics & deployed ML model status
          </p>
        </div>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {dbError && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">MongoDB Atlas Unavailable</p>
            <p className="text-amber-200/80 mt-0.5">{dbError}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <div className="flex items-center justify-between text-slate-400 text-xs uppercase tracking-wider">
            <span>Total Predictions</span>
            <Activity size={16} className="text-indigo-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2">
            {summary ? summary.total_predictions : "—"}
          </p>
          <p className="text-xs text-slate-500 mt-1">Stored in MongoDB Atlas</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <div className="flex items-center justify-between text-slate-400 text-xs uppercase tracking-wider">
            <span>Stored Customers</span>
            <Users size={16} className="text-sky-400" />
          </div>
          <p className="text-3xl font-bold text-white mt-2">
            {summary ? summary.total_customers : "—"}
          </p>
          <p className="text-xs text-slate-500 mt-1">Active customer profiles</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <div className="flex items-center justify-between text-slate-400 text-xs uppercase tracking-wider">
            <span>High-Risk Customers</span>
            <ShieldAlert size={16} className="text-rose-400" />
          </div>
          <p className="text-3xl font-bold text-rose-400 mt-2">
            {summary ? summary.high_risk_customers : "—"}
          </p>
          <p className="text-xs text-slate-500 mt-1">Churn probability &ge; 65%</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <div className="flex items-center justify-between text-slate-400 text-xs uppercase tracking-wider">
            <span>Production Model</span>
            <Cpu size={16} className="text-emerald-400" />
          </div>
          <p className="text-lg font-bold text-white mt-2 truncate">
            {modelInfo?.metadata.model_name || "Loading..."}
          </p>
          <p className="text-xs text-emerald-400 mt-1">
            Test ROC-AUC:{" "}
            {modelInfo ? modelInfo.metadata.test_metrics.ROC_AUC.toFixed(4) : "—"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <h3 className="text-base font-semibold text-white mb-4">
            Live Churn Prediction Distribution
          </h3>
          {summary && summary.total_predictions > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={churnPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#312e81",
                      color: "#f8fafc",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              No predictions stored yet. Run a prediction to populate live charts.
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <h3 className="text-base font-semibold text-white mb-4">
            Risk Category Breakdown
          </h3>
          {summary && summary.total_predictions > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={riskBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="risk" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#312e81",
                      color: "#f8fafc",
                    }}
                  />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-slate-500">
              No risk data available yet.
            </div>
          )}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
        <h3 className="text-base font-semibold text-white mb-4">Recent Predictions</h3>
        {summary && summary.recent_predictions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 uppercase border-b border-slate-800">
                <tr>
                  <th className="py-2.5 pr-4">Prediction ID</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Contract</th>
                  <th className="py-2.5 pr-4">Prediction</th>
                  <th className="py-2.5 pr-4">Churn Prob</th>
                  <th className="py-2.5">Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {summary.recent_predictions.map((item) => (
                  <tr key={item.prediction_id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 pr-4 font-mono text-xs text-indigo-300">
                      {item.prediction_id}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-200">{item.customer_name}</td>
                    <td className="py-2.5 pr-4 text-slate-400">{item.Contract}</td>
                    <td className="py-2.5 pr-4 font-semibold">
                      <span
                        className={
                          item.predicted_churn === "Yes"
                            ? "text-rose-400"
                            : "text-emerald-400"
                        }
                      >
                        {item.predicted_churn}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-200">
                      {(item.churn_probability * 100).toFixed(1)}%
                    </td>
                    <td className="py-2.5">
                      <RiskBadge risk={item.risk_category} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No recent predictions found in MongoDB Atlas.
          </p>
        )}
      </div>
    </div>
  );
};
