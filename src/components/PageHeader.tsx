/**
 * PageHeader
 * Cabeçalho profissional da aplicação com título e descrição
 */
export function PageHeader() {
  return (
    <header className="page-header">
      <div className="header-container">
        <div>
          <h1 className="header-title">📊 DRP Viewer</h1>
          <p className="header-subtitle">
            Visualizador de Dados Operacionais e Financeiros
          </p>
        </div>
      </div>
    </header>
  );
}
