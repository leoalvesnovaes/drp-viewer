import type { KpiValue } from "../../utils/kpiCalculations";
import { KpiCard } from "./KpiCard";
import "./OverallKpiGrid.css";

interface OverallKpiGridProps {
  kpis: KpiValue[];
  totalRecords: number;
  uniqueAsCount: number;
}

export function OverallKpiGrid({
  kpis,
  totalRecords,
  uniqueAsCount,
}: OverallKpiGridProps) {
  const descriptionText =
    uniqueAsCount === 1
      ? `1 Autorização de Serviço`
      : `${uniqueAsCount} Autorizações de Serviço`;

  return (
    <section className="overall-kpi-section">
      <div className="overall-kpi-header">
        <div className="overall-kpi-title-group">
          <h3 className="overall-kpi-title">📊 KPIs Consolidados da Operação</h3>
          <p className="overall-kpi-subtitle">
            Visão geral de todas as {descriptionText} ({totalRecords} registros)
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
