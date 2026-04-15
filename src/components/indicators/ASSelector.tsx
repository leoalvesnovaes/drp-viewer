import "./ASSelector.css";

interface ASSelectorProps {
  asOptions: string[];
  selectedAS: string;
  onSelectAS: (as: string) => void;
}

export function ASSelector({ asOptions, selectedAS, onSelectAS }: ASSelectorProps) {
  return (
    <div className="as-selector">
      <label htmlFor="as-select" className="as-selector-label">
        Autorização de Serviço:
      </label>
      <select
        id="as-select"
        value={selectedAS}
        onChange={(e) => onSelectAS(e.target.value)}
        className="as-selector-select"
      >
        <option value="all">📊 Todas as AS</option>
        {asOptions.map((as) => (
          <option key={as} value={as}>
            {as}
          </option>
        ))}
      </select>
    </div>
  );
}
