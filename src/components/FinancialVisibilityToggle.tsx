import "./FinancialVisibilityToggle.css";

interface FinancialVisibilityToggleProps {
  showFinancialValues: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export function FinancialVisibilityToggle({
  showFinancialValues,
  onToggle,
  compact = false,
}: FinancialVisibilityToggleProps) {
  return (
    <div
      className={`financial-visibility-controls ${
        compact ? "financial-visibility-controls-compact" : ""
      }`}
    >
      {!compact && (
        <span className="financial-visibility-status">
          {showFinancialValues
            ? "Indicadores monetários visíveis"
            : "Indicadores monetários ocultos"}
        </span>
      )}
      <button
        type="button"
        className={`financial-visibility-button ${
          showFinancialValues ? "" : "is-hidden"
        }`}
        onClick={onToggle}
        aria-pressed={!showFinancialValues}
      >
        {showFinancialValues ? "Ocultar valores" : "Mostrar valores"}
      </button>
    </div>
  );
}
