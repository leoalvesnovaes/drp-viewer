import type { KpiValue } from "../../utils/kpiCalculations";
import { getMarginStatus, isMarginMetric } from "../../utils/marginStatus";
import { KpiCalculationDetails } from "./KpiCalculationDetails";
import "./ASSummaryCard.css";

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

interface CargoSummaryCardProps {
  cargo: string;
  recordCount: number;
  kpis: KpiValue[];
  onClick?: (cargo: string) => void;
}

export function CargoSummaryCard({
  cargo,
  recordCount,
  kpis,
  onClick,
}: CargoSummaryCardProps) {
  const orderedKpis = KPI_ORDER.map((id) =>
    kpis.find((kpi) => kpi.id === id)
  ).filter((kpi): kpi is KpiValue => Boolean(kpi));

  const firstColumn = orderedKpis.slice(0, 10);
  const secondColumn = orderedKpis.slice(10);

  return (
    <div
      className="as-summary-card"
      onClick={() => onClick?.(cargo)}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick(cargo);
        }
      }}
    >
      {/* Card Header */}
      <div className="as-card-header">
        <div>
          <h3 className="as-card-title">{cargo}</h3>
          <p className="as-card-subtitle">{recordCount} registros</p>
        </div>
      </div>

      {/* Card Body - KPI Table */}
      <div className="as-kpi-table">
        <div className="as-kpi-column">
          {firstColumn.map((kpi) => {
            const rowClass = isMarginMetric(kpi.id)
              ? getMarginStatus(typeof kpi.value === "number" ? kpi.value : null).className
              : "";
            const hasCalculation = Boolean(kpi.calculation);

            return (
              <div
                key={kpi.id}
                className={`as-kpi-row ${rowClass} ${
                  hasCalculation ? "has-calculation" : ""
                }`}
              >
                <span className="as-kpi-label">{kpi.title}</span>
                <span className="as-kpi-value">{kpi.formatted}</span>
                <KpiCalculationDetails details={kpi.calculation} />
              </div>
            );
          })}
        </div>

        <div className="as-kpi-column">
          {secondColumn.map((kpi) => {
            const rowClass = isMarginMetric(kpi.id)
              ? getMarginStatus(typeof kpi.value === "number" ? kpi.value : null).className
              : "";
            const hasCalculation = Boolean(kpi.calculation);

            return (
              <div
                key={kpi.id}
                className={`as-kpi-row ${rowClass} ${
                  hasCalculation ? "has-calculation" : ""
                }`}
              >
                <span className="as-kpi-label">{kpi.title}</span>
                <span className="as-kpi-value">{kpi.formatted}</span>
                <KpiCalculationDetails details={kpi.calculation} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
