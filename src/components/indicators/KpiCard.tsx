import type { KpiValue } from "../../utils/kpiCalculations";
import "./KpiCard.css";

interface KpiCardProps {
  kpi: KpiValue;
}

export function KpiCard({ kpi }: KpiCardProps) {
  return (
    <div className="kpi-card">
      <div className="kpi-card-label">{kpi.title}</div>
      <div className="kpi-card-value">{kpi.formatted}</div>
    </div>
  );
}
