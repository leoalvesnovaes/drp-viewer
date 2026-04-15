import type { KpiValue } from "../../utils/kpiCalculations";
import { KpiCard } from "./KpiCard";
import "./KpiGrid.css";

interface KpiGridProps {
  kpis: KpiValue[];
}

export function KpiGrid({ kpis }: KpiGridProps) {
  return (
    <div className="kpi-grid-container">
      <div className="kpi-grid">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </div>
    </div>
  );
}
