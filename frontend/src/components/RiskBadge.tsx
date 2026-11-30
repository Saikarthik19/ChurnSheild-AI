import React from "react";

interface RiskBadgeProps {
  risk: "Low" | "Medium" | "High" | string;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ risk }) => {
  const styles =
    risk === "High"
      ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
      : risk === "Medium"
      ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
      : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}
    >
      {risk} Risk
    </span>
  );
};
