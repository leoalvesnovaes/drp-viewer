import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { DRPDisplayRow } from "../types/drp";
import type { UploadedDataset } from "../types/dataset";
import { FinancialVisibilityToggle } from "./FinancialVisibilityToggle";
import { PeriodSelector } from "./PeriodSelector";
import { ViewModeToggle } from "./ViewModeToggle";
import { IndicatorsSearchBar } from "./indicators/IndicatorsSearchBar";
import { CargoIndicatorsGrid } from "./indicators/CargoIndicatorsGrid";
import { CargoIndicatorsTable } from "./indicators/CargoIndicatorsTable";
import { maskFinancialKpiGroups } from "../utils/financialKpis";
import {
  calculateAllKpisByCargo,
  groupRowsByCargo,
} from "../utils/kpiCalculations";
import {
  getDataForPeriod,
  calculateAllKpisByCargoConsolidated,
  filterDatasetsByCycle,
  filterRowsByCycle,
  normalizePeriodSelection,
  type CycleFilterValue,
} from "../utils/periodUtils";
import { CycleFilter } from "./CycleFilter";
import "./indicators/IndicatorsTab.css";

interface CargoIndicatorsTabProps {
  hasData: boolean;
  data: DRPDisplayRow[];
  datasets: UploadedDataset[];
}

export function CargoIndicatorsTab({ hasData, data, datasets }: CargoIndicatorsTabProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [showFinancialValues, setShowFinancialValues] = useState(true);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCycle, setSelectedCycle] =
    useState<CycleFilterValue>("all");
  const [sortBy, setSortBy] = useState<"margembruta" | "margembrutatreal" | "remuneracao1" | "default">("default");
  const navigate = useNavigate();
  const normalizedSelectedPeriod = normalizePeriodSelection(
    datasets,
    selectedPeriod
  );

  const periodSourceData = useMemo(() => {
    if (datasets && datasets.length > 0) {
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

  // Calcula todos os KPIs para todos os Cargos
  const allCargoKpis = useMemo(() => {
    if (!hasPeriodData) {
      return [];
    }
    
    if (normalizedSelectedPeriod === "all" && datasets && datasets.length > 0) {
      // Para "Todos os meses": consolida KPIs por Cargo
      return calculateAllKpisByCargoConsolidated(cycleFilteredDatasets);
    } else {
      // Para mês específico: calcula normalmente
      return calculateAllKpisByCargo(periodData);
    }
  }, [
    periodData,
    hasPeriodData,
    normalizedSelectedPeriod,
    datasets,
    cycleFilteredDatasets,
  ]);

  // Conta quantos registros cada Cargo possui
  const cargoRecordCounts = useMemo(() => {
    if (!hasPeriodData || periodData.length === 0) {
      return new Map();
    }
    const grouped = groupRowsByCargo(periodData);
    const counts = new Map<string, number>();
    for (const [cargo, rows] of grouped) {
      counts.set(cargo, rows.length);
    }
    return counts;
  }, [periodData, hasPeriodData]);

  // Filtra KPIs por busca (apenas os cards individuais)
  const filteredCargoKpis = useMemo(() => {
    if (!searchQuery.trim()) {
      return allCargoKpis;
    }
    const query = searchQuery.toLowerCase().trim();
    return allCargoKpis.filter((cargoKpi) =>
      cargoKpi.cargo.toLowerCase().includes(query)
    );
  }, [allCargoKpis, searchQuery]);

  // Ordena os cards filtrados
  const sortedCargoKpis = useMemo(() => {
    if (sortBy === "default") {
      return filteredCargoKpis;
    }

    return [...filteredCargoKpis].sort((a, b) => {
      const aKpi = a.kpis.find(k => k.id === sortBy);
      const bKpi = b.kpis.find(k => k.id === sortBy);

      const aValue = aKpi?.value as number || 0;
      const bValue = bKpi?.value as number || 0;

      // Ordenação decrescente (maior primeiro)
      return bValue - aValue;
    });
  }, [filteredCargoKpis, sortBy]);

  const displayedCargoKpis = useMemo(
    () => maskFinancialKpiGroups(sortedCargoKpis, showFinancialValues),
    [sortedCargoKpis, showFinancialValues]
  );

  const displayedCargoTableRows = useMemo(
    () => maskFinancialKpiGroups(filteredCargoKpis, showFinancialValues),
    [filteredCargoKpis, showFinancialValues]
  );

  const handleCargoClick = (cargo: string) => {
    navigate(
      `/indicadores/cargo/${encodeURIComponent(
        cargo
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
              visualizar os indicadores
            </p>
            <p className="empty-hint">
              Os indicadores são calculados automaticamente por Cargo
            </p>
          </div>
        </section>
      ) : (
        <section className="indicators-content">
          <div className="section-header">
            <h2>📊 Indicadores por Cargo</h2>
            <p className="section-subtitle">
              Visão detalhada de {periodData.length} registros em {allCargoKpis.length} Cargos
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
              totalResults={filteredCargoKpis.length}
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

          {/* Controles de Ordenação */}
          {viewMode === "cards" && (
          <div className="sort-controls">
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
          </div>
          )}

          {(viewMode === "cards" ? displayedCargoKpis : displayedCargoTableRows).length > 0 ? (
            viewMode === "cards" ? (
            <CargoIndicatorsGrid
              allCargoKpis={displayedCargoKpis}
              rowCounts={cargoRecordCounts}
              onCardClick={handleCargoClick}
            />
            ) : (
            <CargoIndicatorsTable
              rows={displayedCargoTableRows}
              onCargoClick={handleCargoClick}
            />
            )
          ) : (
            <div className="search-no-results">
              <div className="empty-state-content">
                <div className="empty-icon">🔍</div>
                <h3>Nenhum Cargo encontrado</h3>
                <p>Nenhum resultado para: <strong>"{searchQuery}"</strong></p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
