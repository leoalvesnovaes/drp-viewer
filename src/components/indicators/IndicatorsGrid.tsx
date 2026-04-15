import type { KpisByAS } from "../../utils/kpiCalculations";
import { ASSummaryCard } from "./ASSummaryCard";
import "./IndicatorsGrid.css";

interface IndicatorsGridProps {
  allAskpis: KpisByAS[];
  rowCounts: Map<string, number>;
  onCardClick?: (as: string) => void;
}

export function IndicatorsGrid({
  allAskpis,
  rowCounts,
  onCardClick,
}: IndicatorsGridProps) {
  if (allAskpis.length === 0) {
    return null;
  }

  return (
    <div className="indicators-grid">
      {allAskpis.map((asSummary) => (
        <ASSummaryCard
          key={asSummary.as}
          as={asSummary.as}
          recordCount={rowCounts.get(asSummary.as) || 0}
          kpis={asSummary.kpis}
          onClick={onCardClick}
        />
      ))}
    </div>
  );
}
