import type { KpiValue } from "../../utils/kpiCalculations";
import { KpiItem } from "./KpiItem";
import "./ProfessionalSummaryCard.css";

interface ProfessionalSummaryCardProps {
  profissional: string;
  as: string;
  kpis: KpiValue[];
}

export function ProfessionalSummaryCard({
  profissional,
  as,
  kpis,
}: ProfessionalSummaryCardProps) {
  return (
    <div className="professional-summary-card">
      {/* Card Header */}
      <div className="professional-card-header">
        <div>
          <h3 className="professional-card-title">{profissional}</h3>
          <p className="professional-card-subtitle">Autorização de Serviço: {as}</p>
        </div>
      </div>

      {/* Card Body - KPI Grid */}
      <div className="professional-kpi-grid">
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
