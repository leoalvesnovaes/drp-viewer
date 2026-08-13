import type { KpiValue } from "../../utils/kpiCalculations";
import { KpiItem } from "./KpiItem";
import "./ASOverviewSection.css";

interface ASOverviewSectionProps {
  asId: string;
  kpis: KpiValue[];
}

export function ASOverviewSection({ asId, kpis }: ASOverviewSectionProps) {
  return (
    <div className="as-overview-section">
      <div className="overview-header">
        <h3 className="overview-title">Resumo da Autorização de Serviço</h3>
        <p className="overview-subtitle">KPIs consolidados da AS {asId}</p>
      </div>

      <div className="overview-kpis-grid">
        {kpis.map((kpi) => (
          <div key={kpi.id} className="overview-kpi-item">
            <KpiItem 
              label={kpi.title} 
              value={kpi.formatted}
              kpiId={kpi.id}
              rawValue={typeof kpi.value === "number" ? kpi.value : null}
              calculation={kpi.calculation}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
