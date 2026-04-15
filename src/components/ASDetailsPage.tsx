import { useParams, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import type { DRPDisplayRow } from "../types/drp";
import { ProfessionalSummaryCard } from "./indicators/ProfessionalSummaryCard";
import { ASOverviewSection } from "./indicators/ASOverviewSection";
import { ProfessionalSearchBar } from "./indicators/ProfessionalSearchBar";
import { calculateKpisByProfessional, calculateKpisForRows } from "../utils/kpiCalculations";
import "./ASDetailsPage.css";

interface ASDetailsPageProps {
  data: DRPDisplayRow[];
}

export function ASDetailsPage({ data }: ASDetailsPageProps) {
  const { asId } = useParams<{ asId: string }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Renderizar erro se asId não for fornecido
  if (!asId) {
    return (
      <div className="as-details-page">
        <div className="as-details-header">
          <button className="back-button" onClick={() => navigate(-1)}>
            ← Voltar
          </button>
        </div>
        <div className="as-details-content">
          <div className="as-not-found">
            <div className="empty-state-content">
              <div className="empty-icon">⚠️</div>
              <h3>Autorização de Serviço não fornecida</h3>
              <p>Não foi possível identificar a Autorização de Serviço.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filtra dados pela AS
  const asData = useMemo(() => {
    return data.filter((row) => row.as === asId);
  }, [data, asId]);

  // Calcula KPIs consolidados da AS
  const asConsolidatedKpis = useMemo(() => {
    const kpiMap = calculateKpisForRows(asData);
    return Array.from(kpiMap.values());
  }, [asData]);

  // Calcula KPIs por profissional
  const allProfessionalKpis = useMemo(() => {
    return calculateKpisByProfessional(asData);
  }, [asData]);

  // Filtra profissionais pela busca em tempo real
  const filteredProfessionalKpis = useMemo(() => {
    if (!searchQuery.trim()) {
      return allProfessionalKpis;
    }

    const query = searchQuery.toLowerCase().trim();
    return allProfessionalKpis.filter((prof) =>
      prof.profissional.toLowerCase().includes(query)
    );
  }, [allProfessionalKpis, searchQuery]);

  // Estados
  const notFound = asData.length === 0;
  const noProfessionalsAfterSearch =
    searchQuery.trim() && filteredProfessionalKpis.length === 0;

  return (
    <div className="as-details-page">
      {/* Header */}
      <div className="as-details-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Voltar
        </button>
        <div>
          <h2 className="as-details-title">Detalhamento da {asId}</h2>
          <p className="as-details-subtitle">
            Resumo consolidado da AS e indicadores por profissional
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="as-details-content">
        {notFound ? (
          <div className="as-not-found">
            <div className="empty-state-content">
              <div className="empty-icon">⚠️</div>
              <h3>Autorização de Serviço não encontrada</h3>
              <p>A AS "{asId}" não possui dados disponíveis</p>
            </div>
          </div>
        ) : (
          <>
            {/* KPIs consolidados da AS */}
            <ASOverviewSection asId={asId} kpis={asConsolidatedKpis} />

            {/* Seção de profissionais */}
            <div className="professionals-section">
              <div className="professionals-header">
                <h3 className="professionals-title">Profissionais da AS</h3>
                <p className="professionals-subtitle">
                  Indicadores detalhados por profissional
                </p>
              </div>

              {/* Barra de pesquisa */}
              {allProfessionalKpis.length > 0 && (
                <ProfessionalSearchBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  totalResults={filteredProfessionalKpis.length}
                />
              )}

              {/* Grid de profissionais */}
              {allProfessionalKpis.length === 0 ? (
                <div className="no-professionals">
                  <div className="empty-state-content">
                    <div className="empty-icon">📋</div>
                    <h3>Nenhum profissional encontrado</h3>
                    <p>A AS "{asId}" não possui profissionais com dados</p>
                  </div>
                </div>
              ) : noProfessionalsAfterSearch ? (
                <div className="no-search-results">
                  <div className="empty-state-content">
                    <div className="empty-icon">🔍</div>
                    <h3>Nenhum profissional encontrado</h3>
                    <p>
                      Nenhum profissional encontrado para a busca "
                      {searchQuery}". Tente outro termo.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="professionals-grid">
                  {filteredProfessionalKpis.map((prof) => (
                    <ProfessionalSummaryCard
                      key={prof.profissional}
                      profissional={prof.profissional}
                      as={asId}
                      kpis={prof.kpis}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
