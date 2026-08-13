import type { KpiValue } from "../../utils/kpiCalculations";
import { getMarginStatus, isMarginMetric } from "../../utils/marginStatus";
import { KpiCalculationDetails } from "./KpiCalculationDetails";
import "./OverallKpiGrid.css";

const KPI_ORDER = [
  "fte",
  "tipociclo",
  "ipindiv",
  "horasdesenv",
  "horasconcluld",
  "horasuteis",
  "horasreal",
  "horas",
  "remuneracao1",
  "remuneracao2",
  "custohoraunitario",
  "custohoratotal",
  "valortotalimpostos",
  "receitaliquidatotal",
  "valortotalrendabrutareal",
  "valortotalrendaliquidareal",
  "valortotalresultadobruto",
  "resultadobrutoproposta",
  "margembruta",
  "margembrutatreal",
] as const;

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
  const orderedKpis = KPI_ORDER.map((id) =>
    kpis.find((kpi) => kpi.id === id)
  ).filter((kpi): kpi is KpiValue => Boolean(kpi));

  const firstColumn = orderedKpis.slice(0, 10);
  const secondColumn = orderedKpis.slice(10);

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

      <div className="overall-kpi-table">
        <div className="overall-kpi-column">
          {firstColumn.map((kpi) => {
            const rowClass = isMarginMetric(kpi.id)
              ? getMarginStatus(typeof kpi.value === "number" ? kpi.value : null).className
              : "";
            const hasCalculation = Boolean(kpi.calculation);

            return (
              <div
                key={kpi.id}
                className={`overall-kpi-row ${rowClass} ${
                  hasCalculation ? "has-calculation" : ""
                }`}
              >
                <span className="overall-kpi-label">{kpi.title}</span>
                <span className="overall-kpi-value">{kpi.formatted}</span>
                <KpiCalculationDetails details={kpi.calculation} />
              </div>
            );
          })}
        </div>

        <div className="overall-kpi-column">
          {secondColumn.map((kpi) => {
            const rowClass = isMarginMetric(kpi.id)
              ? getMarginStatus(typeof kpi.value === "number" ? kpi.value : null).className
              : "";
            const hasCalculation = Boolean(kpi.calculation);

            return (
              <div
                key={kpi.id}
                className={`overall-kpi-row ${rowClass} ${
                  hasCalculation ? "has-calculation" : ""
                }`}
              >
                <span className="overall-kpi-label">{kpi.title}</span>
                <span className="overall-kpi-value">{kpi.formatted}</span>
                <KpiCalculationDetails details={kpi.calculation} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
