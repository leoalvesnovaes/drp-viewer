import { useMemo, useState } from "react";
import type { DRPDisplayRow } from "../types/drp";
import type { UploadedDataset } from "../types/dataset";
import { maskFinancialKpis } from "../utils/financialKpis";
import { calculateConsolidatedKpis } from "../utils/kpiCalculations";
import {
  filterDatasetsByCycle,
  filterRowsByCycle,
  getDataForPeriod,
  normalizePeriodSelection,
  sumAllKpisAcrossDatasets,
  sumCyclePKpisAcrossDatasets,
  sumCycleRKpisAcrossDatasets,
  type CycleFilterValue,
} from "../utils/periodUtils";
import { CycleFilter } from "./CycleFilter";
import { FinancialVisibilityToggle } from "./FinancialVisibilityToggle";
import { PeriodSelector } from "./PeriodSelector";
import { OverallKpiGrid } from "./indicators/OverallKpiGrid";
import "./indicators/IndicatorsTab.css";

interface ConsolidatedIndicatorsTabProps {
  hasData: boolean;
  data: DRPDisplayRow[];
  datasets: UploadedDataset[];
}

export function ConsolidatedIndicatorsTab({
  hasData,
  data,
  datasets,
}: ConsolidatedIndicatorsTabProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [showFinancialValues, setShowFinancialValues] = useState(true);
  const [selectedCycle, setSelectedCycle] =
    useState<CycleFilterValue>("all");
  const normalizedSelectedPeriod = normalizePeriodSelection(
    datasets,
    selectedPeriod
  );

  const periodSourceData = useMemo(() => {
    if (datasets.length > 0) {
      return getDataForPeriod(datasets, normalizedSelectedPeriod);
    }

    return data;
  }, [normalizedSelectedPeriod, datasets, data]);

  const periodData = useMemo(
    () => filterRowsByCycle(periodSourceData, selectedCycle),
    [periodSourceData, selectedCycle]
  );

  const cycleFilteredDatasets = useMemo(
    () => filterDatasetsByCycle(datasets, selectedCycle),
    [datasets, selectedCycle]
  );

  const hasPeriodData = periodData.length > 0;

  const consolidatedAllKpis = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      return sumAllKpisAcrossDatasets(cycleFilteredDatasets);
    }

    if (!hasPeriodData) {
      return [];
    }

    return calculateConsolidatedKpis(periodData);
  }, [
    normalizedSelectedPeriod,
    datasets,
    cycleFilteredDatasets,
    periodData,
    hasPeriodData,
  ]);

  const consolidatedCycleRKpis = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      return sumCycleRKpisAcrossDatasets(datasets);
    }

    if (!hasPeriodData) {
      return [];
    }

    const cycleRData = periodData.filter(
      (row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R"
    );

    if (cycleRData.length === 0) {
      return [];
    }

    return calculateConsolidatedKpis(cycleRData);
  }, [normalizedSelectedPeriod, datasets, periodData, hasPeriodData]);

  const consolidatedCyclePKpis = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      return sumCyclePKpisAcrossDatasets(datasets);
    }

    if (!hasPeriodData) {
      return [];
    }

    const cyclePData = periodData.filter(
      (row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P"
    );

    if (cyclePData.length === 0) {
      return [];
    }

    return calculateConsolidatedKpis(cyclePData);
  }, [normalizedSelectedPeriod, datasets, periodData, hasPeriodData]);

  const cycleRCount = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      return datasets.reduce((total, dataset) => {
        return (
          total +
          dataset.data.filter(
            (row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R"
          ).length
        );
      }, 0);
    }

    return !hasPeriodData
      ? 0
      : periodData.filter(
          (row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R"
        ).length;
  }, [normalizedSelectedPeriod, datasets, periodData, hasPeriodData]);

  const cyclePCount = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      return datasets.reduce((total, dataset) => {
        return (
          total +
          dataset.data.filter(
            (row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P"
          ).length
        );
      }, 0);
    }

    return !hasPeriodData
      ? 0
      : periodData.filter(
          (row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P"
        ).length;
  }, [normalizedSelectedPeriod, datasets, periodData, hasPeriodData]);

  const totalRecords = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      return cycleFilteredDatasets.reduce(
        (total, dataset) => total + dataset.data.length,
        0
      );
    }

    return periodData.length;
  }, [normalizedSelectedPeriod, datasets, cycleFilteredDatasets, periodData]);

  const uniqueAsCount = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      const allAs = new Set<string>();

      cycleFilteredDatasets.forEach((dataset) => {
        dataset.data.forEach((row) => allAs.add(row.as));
      });

      return allAs.size;
    }

    return new Set(periodData.map((row) => row.as)).size;
  }, [normalizedSelectedPeriod, datasets, cycleFilteredDatasets, periodData]);

  const uniqueAsCountCycleR = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      const allAs = new Set<string>();

      datasets.forEach((dataset) => {
        dataset.data
          .filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R")
          .forEach((row) => allAs.add(row.as));
      });

      return allAs.size;
    }

    return new Set(
      periodData
        .filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R")
        .map((row) => row.as)
    ).size;
  }, [normalizedSelectedPeriod, datasets, periodData]);

  const uniqueAsCountCycleP = useMemo(() => {
    if (normalizedSelectedPeriod === "all" && datasets.length > 0) {
      const allAs = new Set<string>();

      datasets.forEach((dataset) => {
        dataset.data
          .filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P")
          .forEach((row) => allAs.add(row.as));
      });

      return allAs.size;
    }

    return new Set(
      periodData
        .filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P")
        .map((row) => row.as)
    ).size;
  }, [normalizedSelectedPeriod, datasets, periodData]);

  const displayedConsolidatedAllKpis = useMemo(
    () => maskFinancialKpis(consolidatedAllKpis, showFinancialValues),
    [consolidatedAllKpis, showFinancialValues]
  );

  const displayedConsolidatedCycleRKpis = useMemo(
    () => maskFinancialKpis(consolidatedCycleRKpis, showFinancialValues),
    [consolidatedCycleRKpis, showFinancialValues]
  );

  const displayedConsolidatedCyclePKpis = useMemo(
    () => maskFinancialKpis(consolidatedCyclePKpis, showFinancialValues),
    [consolidatedCyclePKpis, showFinancialValues]
  );

  return (
    <div className="tab-content indicators-tab">
      {!hasData ? (
        <section className="indicators-empty-state">
          <div className="empty-state-content">
            <div className="empty-icon">📈</div>
            <h3>Indicadores ainda não disponíveis</h3>
            <p>
              Carregue um arquivo CSV na aba <strong>Importação</strong> para
              visualizar os indicadores consolidados
            </p>
            <p className="empty-hint">
              Os indicadores são calculados automaticamente para a operação
              consolidada
            </p>
          </div>
        </section>
      ) : (
        <section className="indicators-content">
          <div className="section-header">
            <h2>📊 Indicadores Consolidados</h2>
            <p className="section-subtitle">Visão macro dos KPIs da operação</p>
          </div>

          <FinancialVisibilityToggle
            showFinancialValues={showFinancialValues}
            onToggle={() => setShowFinancialValues((current) => !current)}
          />

          <PeriodSelector
            datasets={datasets}
            selectedPeriod={normalizedSelectedPeriod}
            onSelectPeriod={setSelectedPeriod}
          />

          <CycleFilter
            selectedCycle={selectedCycle}
            onSelectCycle={setSelectedCycle}
          />

          {!hasPeriodData ? (
            <section className="indicators-empty-state">
              <div className="empty-state-content">
                <div className="empty-icon">📋</div>
                <h3>Nenhum dado disponível</h3>
                <p>O período e ciclo selecionados não possuem dados carregados</p>
              </div>
            </section>
          ) : (
            <>
              <OverallKpiGrid
                kpis={displayedConsolidatedAllKpis}
                totalRecords={totalRecords}
                uniqueAsCount={uniqueAsCount}
                title="Visão consolidada geral"
                subtitle={
                  selectedCycle === "all"
                    ? "Considerando todos os registros do período"
                    : `Considerando apenas registros do ciclo ${selectedCycle}`
                }
              />

              {selectedCycle === "all" && (
                <>
                  {cycleRCount > 0 ? (
                    <OverallKpiGrid
                      kpis={displayedConsolidatedCycleRKpis}
                      totalRecords={cycleRCount}
                      uniqueAsCount={uniqueAsCountCycleR}
                      title="Visão consolidada - Ciclo R"
                      subtitle="Considerando apenas registros do ciclo real"
                    />
                  ) : (
                    <section className="indicators-empty-block">
                      <div className="empty-block-content">
                        <div className="empty-icon">🔍</div>
                        <h3>Nenhum registros ciclo R</h3>
                        <p>
                          Não foram encontrados registros com TIPOCICLO = R nos
                          dados carregados
                        </p>
                      </div>
                    </section>
                  )}

                  {cyclePCount > 0 ? (
                    <OverallKpiGrid
                      kpis={displayedConsolidatedCyclePKpis}
                      totalRecords={cyclePCount}
                      uniqueAsCount={uniqueAsCountCycleP}
                      title="Visão consolidada - Ciclo P"
                      subtitle="Considerando apenas registros do ciclo presumido"
                    />
                  ) : (
                    <section className="indicators-empty-block">
                      <div className="empty-block-content">
                        <div className="empty-icon">🔍</div>
                        <h3>Nenhum registros ciclo P</h3>
                        <p>
                          Não foram encontrados registros com TIPOCICLO = P nos
                          dados carregados
                        </p>
                      </div>
                    </section>
                  )}
                </>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
