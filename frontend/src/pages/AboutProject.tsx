import React from "react";
import { Database, Layers, Cpu, Globe } from "lucide-react";

export const AboutProject: React.FC = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-white">About ChurnShield AI</h2>
        <p className="text-sm text-slate-400">
          CSE305 CA4 Final Project — Explainable Customer Churn Prediction and Retention Intelligence System
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-[#0b1120] border border-indigo-950/80 space-y-3">
        <h3 className="text-base font-semibold text-white">Project Objective</h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          ChurnShield AI predicts whether a telecommunications subscriber will discontinue their
          subscription using the IBM Telco Customer Churn dataset (7,043 records, 19 predictor
          features). The system prevents data leakage via a stratified 70/15/15 split and a
          scikit-learn <span className="font-mono text-indigo-300">ColumnTransformer</span>{" "}
          pipeline serialized with Joblib.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80 space-y-2">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
            <Cpu size={18} /> Machine Learning Stack
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Scikit-learn, XGBoost, SHAP, Pandas, NumPy, Matplotlib, Seaborn, Joblib. Benchmarked 9
            individual models + VotingClassifier + StackingClassifier with 5-fold StratifiedKFold
            and RandomizedSearchCV.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80 space-y-2">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
            <Layers size={18} /> Backend API
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            FastAPI + Pydantic + Uvicorn. Loads <span className="font-mono">model_pipeline.joblib</span>{" "}
            once at startup, validates all 19 customer features, and serves predictions with CORS
            and Swagger documentation.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80 space-y-2">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
            <Database size={18} /> Database Layer
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            MongoDB Atlas (via PyMongo) storing customers, predictions, prediction_history, and
            model_info collections with explicit availability checks.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0b1120] border border-indigo-950/80 space-y-2">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
            <Globe size={18} /> Frontend & Deployment
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            React 18 + TypeScript + Vite + Tailwind CSS + Recharts + Lucide Icons. Prepared for
            Render (backend), Vercel (frontend), and MongoDB Atlas.
          </p>
        </div>
      </div>
    </div>
  );
};
