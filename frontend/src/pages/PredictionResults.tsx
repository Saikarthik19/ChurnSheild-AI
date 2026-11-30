import React from "react";
import { ArrowRight, CheckCircle2, ShieldAlert, TrendingUp, TrendingDown } from "lucide-react";
import type { PredictionResponse } from "../types/churn";
import { RiskBadge } from "../components/RiskBadge";

interface PredictionResultsProps {
  result: PredictionResponse | null;
  onGoPredict: () => void;
}

export const PredictionResults: React.FC<PredictionResultsProps> = ({
  result,
  onGoPredict,
}) => {
  if (!result) {
    return (
      <div className="p-10 rounded-2xl bg-[#0b1120] border border-indigo-950/80 text-center space-y-4">
        <p className="text-slate-300 text-lg font-medium">
          No prediction run in this session yet.
        </p>
        <p className="text-slate-500 text-sm">
          Submit a customer profile on the Customer Prediction page to inspect real ML probabilities and risk drivers.
        </p>
        <button
          onClick={onGoPredict}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition"
        >
          Go to Prediction Form <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  const isChurn = result.predicted_churn === "Yes";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Prediction Results</h2>
        <p className="text-sm text-slate-400">
          Prediction ID: <span className="font-mono text-indigo-300">{result.prediction_id}</span>{" "}
          &bull; Storage: <span className="text-emerald-400">{result.storage_status}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <p className="text-xs uppercase tracking-wider text-slate-400">Predicted Class</p>
          <div className="mt-3 flex items-center gap-3">
            {isChurn ? (
              <ShieldAlert className="text-rose-400" size={28} />
            ) : (
              <CheckCircle2 className="text-emerald-400" size={28} />
            )}
            <span
              className={`text-3xl font-bold ${
                isChurn ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {isChurn ? "Churn (Yes)" : "Retain (No)"}
            </span>
          </div>
          <div className="mt-3">
            <RiskBadge risk={result.risk_category} />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <p className="text-xs uppercase tracking-wider text-slate-400">Churn Probability</p>
          <p className="text-3xl font-bold text-rose-400 mt-3">
            {(result.churn_probability * 100).toFixed(2)}%
          </p>
          <div className="w-full h-2.5 bg-slate-800 rounded-full mt-4 overflow-hidden">
            <div
              className="h-full bg-rose-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, result.churn_probability * 100)}%` }}
            />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0b1120] border border-indigo-950/80">
          <p className="text-xs uppercase tracking-wider text-slate-400">
            Retention Probability
          </p>
          <p className="text-3xl font-bold text-emerald-400 mt-3">
            {(result.retention_probability * 100).toFixed(2)}%
          </p>
          <div className="w-full h-2.5 bg-slate-800 rounded-full mt-4 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, result.retention_probability * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-[#0b1120] border border-indigo-950/80 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">Key Profile Risk Drivers</h3>
          <span className="text-xs text-slate-400">
            Model: {result.model_name} (v{result.model_version})
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {result.risk_drivers.map((d, idx) => {
            const increases = d.impact_direction.includes("Increases");
            return (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#070b14] border border-slate-800/80 flex items-start gap-3"
              >
                {increases ? (
                  <TrendingUp className="text-rose-400 shrink-0 mt-0.5" size={18} />
                ) : (
                  <TrendingDown className="text-emerald-400 shrink-0 mt-0.5" size={18} />
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-white">{d.feature}:</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-indigo-300">
                      {String(d.value)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{d.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
