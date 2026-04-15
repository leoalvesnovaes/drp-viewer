import type { KpiValue } from "../../utils/kpiCalculations";
import { KpiCard } from "./KpiCard";
import "./OverallKpiGrid.css";

interface OverallKpiGridProps {
  kpis: KpiValue[];
  totalRecords: number;
  uniqueAsCount: number;
  title?: string;
  subtitle?: string;
}

export function OverallKpiGrid({
  kpis,
  totalRecords,
  uniqueAsCount,
  title = "📊 KPIs Consolidados da Operação",
  subtitle,
}: OverallKpiGridProps) {
  const defaultSubtitle =
    uniqueAsCount === 1
      ? `1 AS (${totalRecords} registros)`
      : `${uniqueAsCount} ASs (${totalRecords} registros)`;

  return (
    <section className="overall-kpi-section">
      <div className="overall-kpi-header">
        <div className="overall-kpi-title-group">
          <h3 className="overall-kpi-title">{title}</h3>
          <p className="overall-kpi-subtitle">
            {subtitle || defaultSubtitle}
          </p>
        </div>
      </div>

      <div className="overall-kpi-grid-container">
        <div className="overall-kpi-grid">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.id} kpi={kpi} />
          ))}
        </div>
      </div>
    </section>
  );
}
