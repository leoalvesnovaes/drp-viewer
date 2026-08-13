import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { DRPDisplayRow } from "../types/drp";
import type { UploadedDataset } from "../types/dataset";
import { maskFinancialKpiGroups } from "../utils/financialKpis";
import {
  calculateAllKpis,
  groupRowsByAS,
} from "../utils/kpiCalculations";
import {
  calculateAllKpisConsolidated,
  filterDatasetsByCycle,
  filterRowsByCycle,
  getDataForPeriod,
  normalizePeriodSelection,
  type CycleFilterValue,
} from "../utils/periodUtils";
import { CycleFilter } from "./CycleFilter";
import { FinancialVisibilityToggle } from "./FinancialVisibilityToggle";
import { PeriodSelector } from "./PeriodSelector";
import { ViewModeToggle } from "./ViewModeToggle";
import { ASIndicatorsTable } from "./indicators/ASIndicatorsTable";
import { IndicatorsGrid } from "./indicators/IndicatorsGrid";
import { IndicatorsSearchBar } from "./indicators/IndicatorsSearchBar";
import "./indicators/IndicatorsTab.css";

interface ASIndicatorsTabProps {
  hasData: boolean;
  data: DRPDisplayRow[];
  datasets: UploadedDataset[];
}

export function ASIndicatorsTab({
  hasData,
  data,
  datasets,
}: ASIndicatorsTabProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [showFinancialValues, setShowFinancialValues] = useState(true);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCycle, setSelectedCycle] =
    useState<CycleFilterValue>("all");
  const [sortBy, setSortBy] = useState<
    "margembruta" | "margembrutatreal" | "remuneracao1" | "default"
  >("default");
  const navigate = useNavigate();
  const normalizedSelectedPeriod = normalizePeriodSelection(
    datasets,
    selectedPeriod
  );

  const periodSourceData = useMemo(() => {
    if (datasets.length > 0) {
      return getDataForPeriod(datasets, normalizedSelectedPeriod);
    }

    return data;
  }, [datasets, normalizedSelectedPeriod, data]);

  const periodData = useMemo(
    () => filterRowsByCycle(periodSourceData, selectedCycle),
    [periodSourceData, selectedCycle]
  );

  const cycleFilteredDatasets = useMemo(
    () => filterDatasetsByCycle(datasets, selectedCycle),
    [datasets, selectedCycle]
  );

  const hasPeriodData = periodData.length > 0;

  const allAsKpis = useMemo(() => {
    if (!hasPeriodData) {
      return [];
    }

    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      return calculateAllKpisConsolidated(cycleFilteredDatasets);
    }

    return calculateAllKpis(periodData);
  }, [
    periodData,
    hasPeriodData,
    normalizedSelectedPeriod,
    datasets,
    cycleFilteredDatasets,
  ]);

  const asRecordCounts = useMemo(() => {
    if (!hasPeriodData || periodData.length === 0) {
      return new Map<string, number>();
    }

    const grouped = groupRowsByAS(periodData);
    const counts = new Map<string, number>();

    for (const [as, rows] of grouped) {
      counts.set(as, rows.length);
    }

    return counts;
  }, [periodData, hasPeriodData]);

  const filteredAsKpis = useMemo(() => {
    if (!searchQuery.trim()) {
      return allAsKpis;
    }

    const query = searchQuery.toLowerCase().trim();
    return allAsKpis.filter((asKpi) =>
      asKpi.as.toLowerCase().includes(query)
    );
  }, [allAsKpis, searchQuery]);

  const sortedAsKpis = useMemo(() => {
    if (sortBy === "default") {
      return filteredAsKpis;
    }

    return [...filteredAsKpis].sort((a, b) => {
      const aKpi = a.kpis.find((kpi) => kpi.id === sortBy);
      const bKpi = b.kpis.find((kpi) => kpi.id === sortBy);

      const aValue = (aKpi?.value as number) || 0;
      const bValue = (bKpi?.value as number) || 0;

      return bValue - aValue;
    });
  }, [filteredAsKpis, sortBy]);

  const displayedAsKpis = useMemo(
    () => maskFinancialKpiGroups(sortedAsKpis, showFinancialValues),
    [sortedAsKpis, showFinancialValues]
  );

  const displayedAsTableRows = useMemo(
    () => maskFinancialKpiGroups(filteredAsKpis, showFinancialValues),
    [filteredAsKpis, showFinancialValues]
  );

  const handleAsClick = (as: string) => {
    navigate(
      `/indicadores/as/${encodeURIComponent(
        as
      )}?period=${normalizedSelectedPeriod}&cycle=${selectedCycle}`
    );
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
              Visão detalhada de {periodData.length} registros em{" "}
              {allAsKpis.length} Autorizações de Serviço
            </p>
          </div>

          <PeriodSelector
            datasets={datasets}
            selectedPeriod={normalizedSelectedPeriod}
            onSelectPeriod={setSelectedPeriod}
          />

          <CycleFilter
            selectedCycle={selectedCycle}
            onSelectCycle={setSelectedCycle}
          />

          <div className="indicators-toolbar">
            <IndicatorsSearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              totalResults={filteredAsKpis.length}
            />
            <div className="indicators-toolbar-actions">
              <FinancialVisibilityToggle
                showFinancialValues={showFinancialValues}
                onToggle={() => setShowFinancialValues((current) => !current)}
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

          {(viewMode === "cards" ? displayedAsKpis : displayedAsTableRows).length > 0 ? (
            viewMode === "cards" ? (
              <IndicatorsGrid
                allAskpis={displayedAsKpis}
                rowCounts={asRecordCounts}
                onCardClick={handleAsClick}
              />
            ) : (
              <ASIndicatorsTable
                rows={displayedAsTableRows}
                onAsClick={handleAsClick}
              />
            )
          ) : (
            <div className="search-no-results">
              <div className="empty-state-content">
                <div className="empty-icon">🔍</div>
                <h3>Nenhuma Autorização de Serviço encontrada</h3>
                <p>
                  Nenhum resultado para: <strong>"{searchQuery}"</strong>
                </p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
