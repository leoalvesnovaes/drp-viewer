import type { KpisByCargo } from "../../utils/kpiCalculations";
import { CargoSummaryCard } from "./CargoSummaryCard";
import "./IndicatorsGrid.css";

interface CargoIndicatorsGridProps {
  allCargoKpis: KpisByCargo[];
  rowCounts: Map<string, number>;
  onCardClick?: (cargo: string) => void;
}

export function CargoIndicatorsGrid({
  allCargoKpis,
  rowCounts,
  onCardClick,
}: CargoIndicatorsGridProps) {
  if (allCargoKpis.length === 0) {
    return null;
  }

  return (
    <div className="indicators-grid">
      {allCargoKpis.map((cargoSummary) => (
        <CargoSummaryCard
          key={cargoSummary.cargo}
          cargo={cargoSummary.cargo}
          recordCount={rowCounts.get(cargoSummary.cargo) || 0}
          kpis={cargoSummary.kpis}
          onClick={onCardClick}
        />
      ))}
    </div>
  );
}
