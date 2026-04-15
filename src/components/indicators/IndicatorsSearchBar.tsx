import "./IndicatorsSearchBar.css";

interface IndicatorsSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalResults: number;
}

export function IndicatorsSearchBar({
  searchQuery,
  onSearchChange,
  totalResults,
}: IndicatorsSearchBarProps) {
  return (
    <div className="indicators-search-container">
      <div className="search-input-wrapper">
        <input
          type="text"
          className="search-input"
          placeholder="Pesquisar AS..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Pesquisar Autorização de Serviço"
        />
        <span className="search-icon">🔍</span>
      </div>
      {searchQuery && (
        <div className="search-results-info">
          {totalResults} {totalResults === 1 ? "resultado" : "resultados"} encontrado
          {totalResults !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
