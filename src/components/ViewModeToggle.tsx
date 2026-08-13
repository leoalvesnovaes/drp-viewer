import "./ViewModeToggle.css";

interface ViewModeToggleProps {
  viewMode: "cards" | "table";
  onChange: (viewMode: "cards" | "table") => void;
}

export function ViewModeToggle({
  viewMode,
  onChange,
}: ViewModeToggleProps) {
  return (
    <div
      className="view-mode-toggle"
      role="tablist"
      aria-label="Modo de visualização"
    >
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === "cards"}
        className={`view-mode-button ${viewMode === "cards" ? "active" : ""}`}
        onClick={() => onChange("cards")}
      >
        Cards
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === "table"}
        className={`view-mode-button ${viewMode === "table" ? "active" : ""}`}
        onClick={() => onChange("table")}
      >
        Linhas
      </button>
    </div>
  );
}
