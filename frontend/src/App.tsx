import React, { useEffect, useState } from "react";
import { Sidebar, type PageKey } from "./components/Sidebar";
import { OverviewDashboard } from "./pages/OverviewDashboard";
import { CustomerPrediction } from "./pages/CustomerPrediction";
import { PredictionResults } from "./pages/PredictionResults";
import { PredictionHistory } from "./pages/PredictionHistory";
import { CustomerManagement } from "./pages/CustomerManagement";
import { ModelPerformance } from "./pages/ModelPerformance";
import { AboutProject } from "./pages/AboutProject";
import { fetchHealth } from "./services/api";
import type { PredictionResponse } from "./types/churn";

export function App() {
  const [activePage, setActivePage] = useState<PageKey>("overview");
  const [latestResult, setLatestResult] = useState<PredictionResponse | null>(null);
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((h) => {
        setApiHealthy(h.model_loaded);
        setDbConnected(h.mongodb_connected);
      })
      .catch(() => {
        setApiHealthy(false);
        setDbConnected(false);
      });
  }, []);

  const handlePredictionComplete = (res: PredictionResponse) => {
    setLatestResult(res);
    setActivePage("results");
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#070b14] text-slate-100">
      <Sidebar
        activePage={activePage}
        onSelect={setActivePage}
        apiHealthy={apiHealthy}
        dbConnected={dbConnected}
      />
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        {activePage === "overview" && <OverviewDashboard />}
        {activePage === "predict" && (
          <CustomerPrediction onPredictionComplete={handlePredictionComplete} />
        )}
        {activePage === "results" && (
          <PredictionResults
            result={latestResult}
            onGoPredict={() => setActivePage("predict")}
          />
        )}
        {activePage === "history" && <PredictionHistory />}
        {activePage === "customers" && <CustomerManagement />}
        {activePage === "performance" && <ModelPerformance />}
        {activePage === "about" && <AboutProject />}
      </main>
    </div>
  );
}

export default App;
