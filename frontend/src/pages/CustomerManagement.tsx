import React, { useEffect, useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { extractApiError, fetchCustomers } from "../services/api";
import type { CustomerRecord } from "../types/churn";
import { RiskBadge } from "../components/RiskBadge";

export const CustomerManagement: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCustomers();
      setCustomers(res.customers);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Customer Management</h2>
          <p className="text-sm text-slate-400">
            Stored customer profiles from MongoDB Atlas (`customers` collection)
          </p>
        </div>
        <button
          onClick={loadCustomers}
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
        {customers.length > 0 ? (
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 pr-4">Customer ID</th>
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Internet</th>
                <th className="py-3 pr-4">Contract</th>
                <th className="py-3 pr-4">Payment</th>
                <th className="py-3 pr-4">Latest Churn</th>
                <th className="py-3">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {customers.map((c) => (
                <tr key={c.customer_id} className="hover:bg-slate-800/30">
                  <td className="py-3 pr-4 font-mono text-xs text-indigo-300">{c.customer_id}</td>
                  <td className="py-3 pr-4 text-slate-200">{c.customer_name}</td>
                  <td className="py-3 pr-4 text-slate-400">{c.features.InternetService}</td>
                  <td className="py-3 pr-4 text-slate-400">{c.features.Contract}</td>
                  <td className="py-3 pr-4 text-slate-400">{c.features.PaymentMethod}</td>
                  <td className="py-3 pr-4 font-semibold">
                    <span
                      className={
                        c.latest_prediction === "Yes" ? "text-rose-400" : "text-emerald-400"
                      }
                    >
                      {c.latest_prediction} ({(c.latest_churn_probability * 100).toFixed(1)}%)
                    </span>
                  </td>
                  <td className="py-3">
                    <RiskBadge risk={c.risk_category} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-slate-500 py-6 text-center">
            {loading ? "Loading customers..." : "No customer records found."}
          </p>
        )}
      </div>
    </div>
  );
};
