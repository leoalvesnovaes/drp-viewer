/**
 * Componente de resumo com cards informativos
 */

import type { DRPSummary } from "../types/drp";

interface SummaryCardsProps {
  summary: DRPSummary | null;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  if (!summary) return null;

  return (
    <div className="summary-container">
      <div className="summary-grid">
        <div className="summary-card">
          <div className="card-label">Arquivo</div>
          <div className="card-value">{summary.fileName}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">Total de Registros</div>
          <div className="card-value">{summary.totalRecords.toLocaleString("pt-BR")}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">Colunas</div>
          <div className="card-value">{summary.totalColumns}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">Profissionais Únicos</div>
          <div className="card-value">{summary.uniqueProfessionals}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">Squads Únicos</div>
          <div className="card-value">{summary.uniqueSquads.size}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">AS Únicos</div>
          <div className="card-value">{summary.uniqueAS.size}</div>
        </div>

        <div className="summary-card">
          <div className="card-label">Innovation Studios Únicos</div>
          <div className="card-value">{summary.uniqueInnovationStudios.size}</div>
        </div>
      </div>
    </div>
  );
}
