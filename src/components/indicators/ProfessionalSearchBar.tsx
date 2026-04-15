interface ProfessionalSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  totalResults: number;
}

export function ProfessionalSearchBar({
  searchQuery,
  onSearchChange,
  totalResults,
}: ProfessionalSearchBarProps) {
  return (
    <div className="professional-search-container">
      <div className="professional-search-input-wrapper">
        <span className="professional-search-icon">🔍</span>
        <input
          type="text"
          className="professional-search-input"
          placeholder="Pesquisar profissional..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Pesquisar profissional"
        />
      </div>
      {searchQuery.trim() && (
        <div className="professional-search-results">
          {totalResults === 0 ? (
            <span className="results-info">Nenhum profissional encontrado</span>
          ) : (
            <span className="results-info">
              {totalResults} profissional{totalResults !== 1 ? "is" : ""} encontrado
              {totalResults !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
