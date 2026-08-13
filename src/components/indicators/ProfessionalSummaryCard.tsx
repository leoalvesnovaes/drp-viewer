import type { KpiValue } from "../../utils/kpiCalculations";
import { getMarginStatus, isMarginMetric } from "../../utils/marginStatus";
import { KpiCalculationDetails } from "./KpiCalculationDetails";
import "./ProfessionalSummaryCard.css";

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

interface ProfessionalSummaryCardProps {
  profissional: string;
  as?: string;
  cargo?: string;
  kpis: KpiValue[];
  recordCount?: number;
}

export function ProfessionalSummaryCard({
  profissional,
  as,
  cargo,
  kpis,
  recordCount,
}: ProfessionalSummaryCardProps) {
  const orderedKpis = KPI_ORDER.map((id) =>
    kpis.find((kpi) => kpi.id === id)
  ).filter((kpi): kpi is KpiValue => Boolean(kpi));

  const firstColumn = orderedKpis.slice(0, 10);
  const secondColumn = orderedKpis.slice(10);

  const subtitle = as
    ? `AS: ${as}${recordCount ? ` (${recordCount} registros)` : ""}`
    : cargo
    ? `Cargo: ${cargo}${recordCount ? ` (${recordCount} registros)` : ""}`
    : recordCount
    ? `${recordCount} registros`
    : "";

  return (
    <section className="professional-summary-card">
      <div className="professional-card-header">
        <div className="professional-card-title-group">
          <h3 className="professional-card-title">{profissional}</h3>
          {subtitle && (
            <p className="professional-card-subtitle">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="professional-kpi-table">
        <div className="professional-kpi-column">
          {firstColumn.map((kpi) => {
            const rowClass = isMarginMetric(kpi.id)
              ? getMarginStatus(typeof kpi.value === "number" ? kpi.value : null).className
              : "";
            const hasCalculation = Boolean(kpi.calculation);

            return (
              <div
                key={kpi.id}
                className={`professional-kpi-row ${rowClass} ${
                  hasCalculation ? "has-calculation" : ""
                }`}
              >
                <span className="professional-kpi-label">{kpi.title}</span>
                <span className="professional-kpi-value">{kpi.formatted}</span>
                <KpiCalculationDetails details={kpi.calculation} />
              </div>
            );
          })}
        </div>

        <div className="professional-kpi-column">
          {secondColumn.map((kpi) => {
            const rowClass = isMarginMetric(kpi.id)
              ? getMarginStatus(typeof kpi.value === "number" ? kpi.value : null).className
              : "";
            const hasCalculation = Boolean(kpi.calculation);

            return (
              <div
                key={kpi.id}
                className={`professional-kpi-row ${rowClass} ${
                  hasCalculation ? "has-calculation" : ""
                }`}
              >
                <span className="professional-kpi-label">{kpi.title}</span>
                <span className="professional-kpi-value">{kpi.formatted}</span>
                <KpiCalculationDetails details={kpi.calculation} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
