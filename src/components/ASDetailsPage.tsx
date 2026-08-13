import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { DRPDisplayRow } from "../types/drp";
import type { UploadedDataset } from "../types/dataset";
import {
  maskFinancialKpiGroups,
  maskFinancialKpis,
} from "../utils/financialKpis";
import {
  calculateKpisByProfessional,
  calculateKpisForRows,
} from "../utils/kpiCalculations";
import {
  filterDatasetsByCycle,
  filterRowsByCycle,
  getDataForPeriod,
  normalizeCycleSelection,
  normalizePeriodSelection,
  sumAllKpisAcrossDatasets,
  type CycleFilterValue,
} from "../utils/periodUtils";
import { CycleFilter } from "./CycleFilter";
import { FinancialVisibilityToggle } from "./FinancialVisibilityToggle";
import { ViewModeToggle } from "./ViewModeToggle";
import { ASOverviewSection } from "./indicators/ASOverviewSection";
import { ProfessionalIndicatorsTable } from "./indicators/ProfessionalIndicatorsTable";
import { ProfessionalSearchBar } from "./indicators/ProfessionalSearchBar";
import { ProfessionalSummaryCard } from "./indicators/ProfessionalSummaryCard";
import "./ASDetailsPage.css";

interface ASDetailsPageProps {
  data: DRPDisplayRow[];
  datasets: UploadedDataset[];
}

export function ASDetailsPage({ data, datasets }: ASDetailsPageProps) {
  const { asId } = useParams<{ asId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFinancialValues, setShowFinancialValues] = useState(true);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "margembruta" | "margembrutatreal" | "remuneracao1" | "default"
  >("default");

  const requestedPeriod = searchParams.get("period") || "all";
  const selectedPeriod = normalizePeriodSelection(datasets, requestedPeriod);
  const selectedCycle = normalizeCycleSelection(searchParams.get("cycle"));

  const cycleFilteredDatasets = useMemo(
    () => filterDatasetsByCycle(datasets, selectedCycle),
    [datasets, selectedCycle]
  );

  const asData = useMemo(() => {
    let filteredData = data;

    if (datasets.length > 0) {
      filteredData = getDataForPeriod(datasets, selectedPeriod);
    }

    return filterRowsByCycle(filteredData, selectedCycle).filter(
      (row) => row.as === asId
    );
  }, [data, datasets, selectedPeriod, selectedCycle, asId]);

  const asConsolidatedKpis = useMemo(() => {
    if (selectedPeriod === "all" && datasets.length > 0) {
      const asDatasets = cycleFilteredDatasets
        .map((dataset) => ({
          ...dataset,
          data: dataset.data.filter((row) => row.as === asId),
        }))
        .map((dataset) => ({
          ...dataset,
          recordCount: dataset.data.length,
        }))
        .filter((dataset) => dataset.data.length > 0);

      return sumAllKpisAcrossDatasets(asDatasets);
    }

    const kpiMap = calculateKpisForRows(asData, { marginMode: "calculated" });
    return Array.from(kpiMap.values());
  }, [asData, selectedPeriod, datasets, cycleFilteredDatasets, asId]);

  const allProfessionalKpis = useMemo(() => {
    if (selectedPeriod === "all" && datasets.length > 0) {
      const professionalData = new Map<string, UploadedDataset[]>();

      cycleFilteredDatasets.forEach((dataset) => {
        const asFilteredData = dataset.data.filter((row) => row.as === asId);
        if (asFilteredData.length === 0) {
          return;
        }

        asFilteredData.forEach((row) => {
          if (!professionalData.has(row.profissional)) {
            professionalData.set(row.profissional, []);
          }
        });

        professionalData.forEach((datasetsForProfessional, profissional) => {
          const rowsForProfessional = asFilteredData.filter(
            (row) => row.profissional === profissional
          );

          if (rowsForProfessional.length > 0) {
            datasetsForProfessional.push({
              ...dataset,
              data: rowsForProfessional,
              recordCount: rowsForProfessional.length,
            });
          }
        });
      });

      const results = [];
      for (const [profissional, professionalDatasets] of professionalData) {
        results.push({
          profissional,
          kpis: sumAllKpisAcrossDatasets(professionalDatasets),
        });
      }

      return results;
    }

    return calculateKpisByProfessional(asData);
  }, [asData, selectedPeriod, datasets, cycleFilteredDatasets, asId]);

  const handleCycleChange = (cycle: CycleFilterValue) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("cycle", cycle);
    setSearchParams(nextParams);
  };

  const filteredProfessionalKpis = useMemo(() => {
    if (!searchQuery.trim()) {
      return allProfessionalKpis;
    }

    const query = searchQuery.toLowerCase().trim();
    return allProfessionalKpis.filter((profissional) =>
      profissional.profissional.toLowerCase().includes(query)
    );
  }, [allProfessionalKpis, searchQuery]);

  const sortedProfessionalKpis = useMemo(() => {
    if (sortBy === "default") {
      return filteredProfessionalKpis;
    }

    return [...filteredProfessionalKpis].sort((a, b) => {
      const aKpi = a.kpis.find((kpi) => kpi.id === sortBy);
      const bKpi = b.kpis.find((kpi) => kpi.id === sortBy);

      const aValue = (aKpi?.value as number) || 0;
      const bValue = (bKpi?.value as number) || 0;

      return bValue - aValue;
    });
  }, [filteredProfessionalKpis, sortBy]);

  const displayedAsConsolidatedKpis = useMemo(
    () => maskFinancialKpis(asConsolidatedKpis, showFinancialValues),
    [asConsolidatedKpis, showFinancialValues]
  );

  const displayedProfessionalKpis = useMemo(
    () => maskFinancialKpiGroups(sortedProfessionalKpis, showFinancialValues),
    [sortedProfessionalKpis, showFinancialValues]
  );

  const displayedProfessionalTableRows = useMemo(
    () => maskFinancialKpiGroups(filteredProfessionalKpis, showFinancialValues),
    [filteredProfessionalKpis, showFinancialValues]
  );

  const notFound = asData.length === 0;
  const noProfessionalsAfterSearch =
    searchQuery.trim() && filteredProfessionalKpis.length === 0;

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

  return (
    <div className="as-details-page">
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

      <div className="as-details-content">
        <CycleFilter
          selectedCycle={selectedCycle}
          onSelectCycle={handleCycleChange}
        />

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
            <ASOverviewSection asId={asId} kpis={displayedAsConsolidatedKpis} />

            <div className="professionals-section">
              <div className="professionals-header">
                <h3 className="professionals-title">Profissionais da AS</h3>
                <p className="professionals-subtitle">
                  Indicadores detalhados por profissional
                </p>
              </div>

              {allProfessionalKpis.length > 0 && (
                <>
                  <div className="details-toolbar">
                    <ProfessionalSearchBar
                      searchQuery={searchQuery}
                      onSearchChange={setSearchQuery}
                      totalResults={filteredProfessionalKpis.length}
                    />
                    <div className="details-toolbar-actions">
                      <FinancialVisibilityToggle
                        showFinancialValues={showFinancialValues}
                        onToggle={() =>
                          setShowFinancialValues((current) => !current)
                        }
                        compact
                      />
                      <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
                    </div>
                  </div>

                  {viewMode === "cards" && <div className="sort-controls">
                    <label className="sort-label">Ordenar por:</label>
                    <div className="sort-buttons">
                      <button
                        className={`sort-button ${sortBy === "default" ? "active" : ""}`}
                        onClick={() => setSortBy("default")}
                      >
                        Padrão
                      </button>
                      <button
                        className={`sort-button ${sortBy === "margembruta" ? "active" : ""}`}
                        onClick={() => setSortBy("margembruta")}
                      >
                        Margem Bruta
                      </button>
                      <button
                        className={`sort-button ${sortBy === "margembrutatreal" ? "active" : ""}`}
                        onClick={() => setSortBy("margembrutatreal")}
                      >
                        Margem Bruta Real
                      </button>
                      <button
                        className={`sort-button ${sortBy === "remuneracao1" ? "active" : ""}`}
                        onClick={() => setSortBy("remuneracao1")}
                      >
                        Remuneração Média
                      </button>
                    </div>
                  </div>}
                </>
              )}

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
                      Nenhum profissional encontrado para a busca "{searchQuery}".
                      Tente outro termo.
                    </p>
                  </div>
                </div>
              ) : viewMode === "cards" ? (
                <div className="professionals-grid">
                  {displayedProfessionalKpis.map((profissional) => {
                    const profissionalData = asData.filter(
                      (row) => row.profissional === profissional.profissional
                    );

                    return (
                      <ProfessionalSummaryCard
                        key={profissional.profissional}
                        profissional={profissional.profissional}
                        as={asId}
                        kpis={profissional.kpis}
                        recordCount={profissionalData.length}
                      />
                    );
                  })}
                </div>
              ) : (
                <ProfessionalIndicatorsTable rows={displayedProfessionalTableRows} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
