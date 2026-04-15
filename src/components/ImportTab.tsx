import type { DRPDisplayRow, DRPSummary } from "../types/drp";
import { CsvUpload } from "./CsvUpload";
import { SummaryCards } from "./SummaryCards";

interface ImportTabProps {
  isLoading: boolean;
  error: string | null;
  summary: DRPSummary | null;
  data: DRPDisplayRow[];
  onUpload: (content: string, fileName: string) => void;
  onClear: () => void;
}

export function ImportTab({
  isLoading,
  error,
  summary,
  data,
  onUpload,
  onClear,
}: ImportTabProps) {
  return (
    <div className="tab-content import-tab">
      {/* Upload Section */}
      <section className="import-upload-section">
        <div className="section-card">
          <CsvUpload onUpload={onUpload} disabled={isLoading} />
          {isLoading && (
            <div className="loading-indicator">
              <span className="loading-spinner"></span>
              Processando arquivo...
            </div>
          )}
        </div>
      </section>

      {/* Error Section */}
      {error && (
        <section className="import-error-section">
          <div className="error-alert">
            <span className="error-icon">⚠️</span>
            <div className="error-content">
              <strong>Erro ao processar arquivo</strong>
              <p>{error}</p>
            </div>
          </div>
        </section>
      )}

      {/* Summary Section */}
      {summary && (
        <section className="import-summary-section">
          <div className="section-header">
            <h2>Resumo do Arquivo</h2>
            <p className="section-subtitle">
              {summary.fileName} • {summary.totalRecords} registros • {summary.totalColumns} colunas
            </p>
          </div>

          <div className="summary-container">
            <SummaryCards summary={summary} />
          </div>

          {data.length > 0 && (
            <div className="import-actions">
              <button onClick={onClear} className="btn-secondary">
                🗑️ Limpar Dados
              </button>
            </div>
          )}
        </section>
      )}

      {/* Empty State */}
      {!summary && !error && (
        <section className="import-empty-state">
          <div className="empty-state-content">
            <div className="empty-icon">📥</div>
            <h3>Nenhum arquivo carregado</h3>
            <p>Faça upload de um arquivo CSV para começar a analisar seus dados</p>
            <p className="empty-hint">Formato esperado: .csv com separador `;`</p>
          </div>
        </section>
      )}
    </div>
  );
}
