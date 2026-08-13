import type { CycleFilterValue } from "../utils/periodUtils";
import "./CycleFilter.css";

interface CycleFilterProps {
  selectedCycle: CycleFilterValue;
  onSelectCycle: (cycle: CycleFilterValue) => void;
}

const CYCLE_OPTIONS: Array<{
  value: CycleFilterValue;
  label: string;
  description: string;
}> = [
  { value: "all", label: "Todos", description: "Todos os ciclos" },
  { value: "P", label: "P Presumido", description: "Ciclo presumido" },
  { value: "R", label: "R Real", description: "Ciclo real" },
];

export function CycleFilter({
  selectedCycle,
  onSelectCycle,
}: CycleFilterProps) {
  return (
    <div className="cycle-filter" aria-label="Filtro de ciclo">
      <span className="cycle-filter-label">Ciclo</span>
      <div className="cycle-filter-options">
        {CYCLE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`cycle-filter-button ${
              selectedCycle === option.value ? "active" : ""
            }`}
            onClick={() => onSelectCycle(option.value)}
            title={option.description}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
