import type { DRPSummary } from "../types/drp";
import type { UploadedDataset } from "../types/dataset";
import type { RawCsvImportLog } from "../utils/rawCsvProcessor";
import { CsvUpload } from "./CsvUpload";
import { SummaryCards } from "./SummaryCards";
import { formatDatasetName } from "../utils/datasetUtils";

interface ImportTabProps {
  isLoading: boolean;
  error: string | null;
  summary: DRPSummary | null;
  datasets: UploadedDataset[];
  activeDatasetId: string | null;
  isRawImporting: boolean;
  rawImportError: string | null;
  rawImportLogs: RawCsvImportLog[];
  onUpload: (files: Array<{ content: string; fileName: string }>) => void;
  onRawUpload: (files: Array<{ content: string; fileName: string }>) => void;
  onRawUploadError: (message: string) => void;
  onClear: () => void;
  onSelectDataset: (datasetId: string) => void;
  onRemoveDataset: (datasetId: string) => void;
}

export function ImportTab({
  isLoading,
  error,
  summary,
  datasets,
  activeDatasetId,
  isRawImporting,
  rawImportError,
  rawImportLogs,
  onUpload,
  onRawUpload,
  onRawUploadError,
  onClear,
  onSelectDataset,
  onRemoveDataset,
}: ImportTabProps) {
  return (
    <div className="tab-content import-tab">
      <section className="import-upload-section">
        <div className="section-card">
          <CsvUpload onUpload={onUpload} disabled={isLoading || isRawImporting} />
          {isLoading && (
            <div className="loading-indicator">
              <span className="loading-spinner"></span>
              Processando arquivo...
            </div>
          )}
        </div>
      </section>

      <section className="import-raw-section">
        <div className="section-card raw-import-card">
          <div className="raw-import-header">
            <h2>Importar CSV bruto</h2>
            <p>
              Envie o CSV original para remover linhas e colunas auxiliares,
              converter números automaticamente e descartar linhas sem AS e
              PROFISSIONAL antes da importação padrão.
            </p>
          </div>

          <CsvUpload
            onUpload={onRawUpload}
            disabled={isLoading || isRawImporting}
            multiple={false}
            title="Selecione ou arraste o CSV bruto aqui"
            description="A aplicação trata o arquivo e então reutiliza a importação existente."
            hint="Tratamentos: remover linhas 1-3, excluir colunas S/E/A/I, converter colunas numéricas e filtrar linhas inválidas."
            icon="🧪"
            onUploadError={onRawUploadError}
          />

          {isRawImporting && (
            <div className="loading-indicator">
              <span className="loading-spinner"></span>
              Tratando CSV bruto...
            </div>
          )}

          {rawImportError && (
            <div className="raw-import-feedback raw-import-feedback-error">
              <strong>Erro ao importar CSV bruto</strong>
              <p>{rawImportError}</p>
            </div>
          )}

          <div className="raw-import-logs">
            <div className="raw-import-logs-header">
              <h3>Logs da importação bruta</h3>
              <span>{rawImportLogs.length} evento(s)</span>
            </div>

            <div className="raw-import-logs-body">
              {rawImportLogs.length === 0 ? (
                <p className="raw-import-log-placeholder">
                  Os logs do tratamento do CSV bruto aparecerão aqui.
                </p>
              ) : (
                rawImportLogs.map((log, index) => (
                  <div
                    key={`${log.level}-${index}`}
                    className={`raw-import-log-item ${log.level}`}
                  >
                    <span className="raw-import-log-level">{log.level}</span>
                    <p>{log.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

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

      {datasets.length > 0 && (
        <section className="import-datasets-section">
          <div className="section-header">
            <h2>Arquivos Carregados</h2>
            <p className="section-subtitle">
              {datasets.length} dataset{datasets.length !== 1 ? "s" : ""} disponível
              {datasets.length !== 1 ? "s" : ""}
            </p>
          </div>

          <div className="datasets-list">
            {datasets.map((dataset) => (
              <div
                key={dataset.id}
                className={`dataset-item ${activeDatasetId === dataset.id ? "active" : ""}`}
              >
                <div
                  className="dataset-info"
                  onClick={() => onSelectDataset(dataset.id)}
                >
                  <div className="dataset-header">
                    <h3 className="dataset-name">
                      {formatDatasetName(
                        dataset.fileName,
                        dataset.lot,
                        dataset.month,
                        dataset.year
                      )}
                    </h3>
                    <span className="dataset-records">
                      {dataset.recordCount} registros
                    </span>
                  </div>
                  <p className="dataset-file">{dataset.fileName}</p>
                  {!dataset.lotAndMonthAutoDetected && (
                    <p className="dataset-warning">
                      ⚠️ Lote e mês não identificados automaticamente
                    </p>
                  )}
                </div>
                <button
                  className="btn-remove-dataset"
                  onClick={() => onRemoveDataset(dataset.id)}
                  title="Remover dataset"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="import-actions">
            <button onClick={onClear} className="btn-secondary">
              🗑️ Limpar Todos os Dados
            </button>
          </div>
        </section>
      )}

      {summary && activeDatasetId && (
        <section className="import-summary-section">
          <div className="section-header">
            <h2>Resumo do Arquivo Ativo</h2>
            <p className="section-subtitle">
              {summary.fileName} • {summary.totalRecords} registros •{" "}
              {summary.totalColumns} colunas
            </p>
          </div>

          <div className="summary-container">
            <SummaryCards summary={summary} />
          </div>
        </section>
      )}

      {datasets.length === 0 && !error && (
        <section className="import-empty-state">
          <div className="empty-state-content">
            <div className="empty-icon">📥</div>
            <h3>Nenhum arquivo carregado</h3>
            <p>Faça upload de um ou mais arquivos CSV para começar a analisar seus dados</p>
            <p className="empty-hint">Formato esperado: .csv com separador `;`</p>
          </div>
        </section>
      )}
    </div>
  );
}
