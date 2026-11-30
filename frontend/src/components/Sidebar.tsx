import React from "react";
import {
  LayoutDashboard,
  Sparkles,
  FileCheck2,
  History,
  Users,
  BarChart3,
  Info,
  ShieldCheck,
} from "lucide-react";

export type PageKey =
  | "overview"
  | "predict"
  | "results"
  | "history"
  | "customers"
  | "performance"
  | "about";

interface SidebarProps {
  activePage: PageKey;
  onSelect: (page: PageKey) => void;
  apiHealthy: boolean | null;
  dbConnected: boolean | null;
}

const NAV_ITEMS: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: "overview", label: "Overview Dashboard", icon: <LayoutDashboard size={18} /> },
  { key: "predict", label: "Customer Prediction", icon: <Sparkles size={18} /> },
  { key: "results", label: "Prediction Results", icon: <FileCheck2 size={18} /> },
  { key: "history", label: "Prediction History", icon: <History size={18} /> },
  { key: "customers", label: "Customer Management", icon: <Users size={18} /> },
  { key: "performance", label: "Model Performance", icon: <BarChart3 size={18} /> },
  { key: "about", label: "About Project", icon: <Info size={18} /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelect,
  apiHealthy,
  dbConnected,
}) => {
  return (
    <aside className="w-full lg:w-64 bg-[#0b1120] border-b lg:border-b-0 lg:border-r border-indigo-950/70 flex flex-col justify-between shrink-0">
      <div>
        <div className="p-5 flex items-center gap-3 border-b border-indigo-950/70">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <ShieldCheck className="text-white" size={22} />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight text-white">ChurnShield AI</h1>
            <p className="text-[11px] text-indigo-300/80">Retention Intelligence</p>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onSelect(item.key)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-sm"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:block p-4 border-t border-indigo-950/70 space-y-2 text-xs">
        <div className="flex items-center justify-between text-slate-400">
          <span>FastAPI ML</span>
          <span className={apiHealthy ? "text-emerald-400 font-medium" : "text-rose-400 font-medium"}>
            {apiHealthy === null ? "Checking..." : apiHealthy ? "Online" : "Offline"}
          </span>
        </div>
        <div className="flex items-center justify-between text-slate-400">
          <span>MongoDB Atlas</span>
          <span className={dbConnected ? "text-emerald-400 font-medium" : "text-amber-400 font-medium"}>
            {dbConnected === null ? "Checking..." : dbConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>
    </aside>
  );
};
