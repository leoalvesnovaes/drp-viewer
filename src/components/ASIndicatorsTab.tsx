import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { DRPDisplayRow } from "../types/drp";
import { IndicatorsSearchBar } from "./indicators/IndicatorsSearchBar";
import { IndicatorsGrid } from "./indicators/IndicatorsGrid";
import {
  calculateAllKpis,
  groupRowsByAS,
} from "../utils/kpiCalculations";
import "./indicators/IndicatorsTab.css";

interface ASIndicatorsTabProps {
  hasData: boolean;
  data: DRPDisplayRow[];
}

export function ASIndicatorsTab({ hasData, data }: ASIndicatorsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  // Calcula todos os KPIs para todas as AS
  const allAsKpis = useMemo(() => {
    if (!hasData || data.length === 0) {
      return [];
    }
    return calculateAllKpis(data);
  }, [data, hasData]);

  // Conta quantos registros cada AS possui
  const asRecordCounts = useMemo(() => {
    if (!hasData || data.length === 0) {
      return new Map();
    }
    const grouped = groupRowsByAS(data);
    const counts = new Map<string, number>();
    for (const [as, rows] of grouped) {
      counts.set(as, rows.length);
    }
    return counts;
  }, [data, hasData]);

  // Filtra KPIs por busca
  const filteredAsKpis = useMemo(() => {
    if (!searchQuery.trim()) {
      return allAsKpis;
    }
    const query = searchQuery.toLowerCase().trim();
    return allAsKpis.filter((asKpi) =>
      asKpi.as.toLowerCase().includes(query)
    );
  }, [allAsKpis, searchQuery]);

  const handleAsClick = (as: string) => {
    navigate(`/indicadores/as/${encodeURIComponent(as)}`);
  };

  return (
    <div className="tab-content indicators-tab">
      {!hasData ? (
        <section className="indicators-empty-state">
          <div className="empty-state-content">
            <div className="empty-icon">📈</div>
            <h3>Indicadores ainda não disponíveis</h3>
            <p>
              Carregue um arquivo CSV na aba <strong>Importação</strong> para
              visualizar os indicadores por Autorização de Serviço
            </p>
            <p className="empty-hint">
              Os indicadores são calculados automaticamente para cada AS
            </p>
          </div>
        </section>
      ) : (
        <section className="indicators-content">
          <div className="section-header">
            <h2>📊 Indicadores por Autorização de Serviço</h2>
            <p className="section-subtitle">
              Visão detalhada de {data.length} registros em {allAsKpis.length} Autorizações de Serviço
            </p>
          </div>

          <IndicatorsSearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            totalResults={filteredAsKpis.length}
          />

          {filteredAsKpis.length > 0 ? (
            <IndicatorsGrid
              allAskpis={filteredAsKpis}
              rowCounts={asRecordCounts}
              onCardClick={handleAsClick}
            />
          ) : (
            <div className="search-no-results">
              <div className="empty-state-content">
                <div className="empty-icon">🔍</div>
                <h3>Nenhuma Autorização de Serviço encontrada</h3>
                <p>Nenhum resultado para: <strong>"{searchQuery}"</strong></p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
