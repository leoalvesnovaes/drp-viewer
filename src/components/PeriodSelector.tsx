import type { UploadedDataset } from "../types/dataset";
import {
  formatDatasetPeriodLabel,
  formatDatasetPeriodTitle,
} from "../utils/datasetUtils";

interface PeriodSelectorProps {
  datasets: UploadedDataset[];
  selectedPeriod: string;
  onSelectPeriod: (period: string) => void;
}

export function PeriodSelector({
  datasets,
  selectedPeriod,
  onSelectPeriod,
}: PeriodSelectorProps) {
  if (datasets.length === 0) {
    return null;
  }

  const canSelectAllPeriods = datasets.length > 1;

  return (
    <div className="period-selector">
      {datasets.map((dataset) => (
        <button
          key={dataset.id}
          type="button"
          className={`period-button ${selectedPeriod === dataset.id ? "active" : ""}`}
          onClick={() => onSelectPeriod(dataset.id)}
          title={formatDatasetPeriodTitle(dataset)}
        >
          {formatDatasetPeriodLabel(dataset)}
          <span className="period-year">{dataset.year}</span>
        </button>
      ))}
      {canSelectAllPeriods && (
        <button
          type="button"
          className={`period-button period-all ${selectedPeriod === "all" ? "active" : ""}`}
          onClick={() => onSelectPeriod("all")}
        >
          Todos os meses
        </button>
      )}
    </div>
  );
}
