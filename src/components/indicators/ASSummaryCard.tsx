import type { KpiValue } from "../../utils/kpiCalculations";
import { KpiItem } from "./KpiItem";
import "./ASSummaryCard.css";

interface ASSummaryCardProps {
  as: string;
  recordCount: number;
  kpis: KpiValue[];
  onClick?: (as: string) => void;
}

export function ASSummaryCard({
  as,
  recordCount,
  kpis,
  onClick,
}: ASSummaryCardProps) {
  return (
    <div
      className="as-summary-card"
      onClick={() => onClick?.(as)}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick(as);
        }
      }}
    >
      {/* Card Header */}
      <div className="as-card-header">
        <div>
          <h3 className="as-card-title">{as}</h3>
          <p className="as-card-subtitle">{recordCount} registros</p>
        </div>
      </div>

      {/* Card Body - KPI Grid */}
      <div className="as-kpi-grid">
        {kpis.map((kpi) => (
          <KpiItem
            key={kpi.id}
            label={kpi.title}
            value={kpi.formatted}
            kpiId={kpi.id}
            rawValue={typeof kpi.value === "number" ? kpi.value : null}
          />
        ))}
      </div>
    </div>
  );
}
