import { useMemo } from "react";
import type { DRPDisplayRow } from "../types/drp";
import { calculateConsolidatedKpis } from "../utils/kpiCalculations";
import { OverallKpiGrid } from "./indicators/OverallKpiGrid";
import "./indicators/IndicatorsTab.css";

interface ConsolidatedIndicatorsTabProps {
  hasData: boolean;
  data: DRPDisplayRow[];
}

export function ConsolidatedIndicatorsTab({
  hasData,
  data,
}: ConsolidatedIndicatorsTabProps) {
  // Consolidado geral: todos os registros
  const consolidatedAllKpis = useMemo(() => {
    if (!hasData || data.length === 0) {
      return [];
    }
    return calculateConsolidatedKpis(data);
  }, [data, hasData]);

  // Consolidado ciclo R: apenas TIPOCICLO = "R"
  const consolidatedCycleRKpis = useMemo(() => {
    if (!hasData || data.length === 0) {
      return [];
    }
    const cycleRData = data.filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R");
    if (cycleRData.length === 0) {
      return [];
    }
    return calculateConsolidatedKpis(cycleRData);
  }, [data, hasData]);

  // Consolidado ciclo P: apenas TIPOCICLO = "P"
  const consolidatedCyclePKpis = useMemo(() => {
    if (!hasData || data.length === 0) {
      return [];
    }
    const cyclePData = data.filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P");
    if (cyclePData.length === 0) {
      return [];
    }
    return calculateConsolidatedKpis(cyclePData);
  }, [data, hasData]);

  const cycleRCount = useMemo(
    () => (!hasData ? 0 : data.filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R").length),
    [data, hasData]
  );

  const cyclePCount = useMemo(
    () => (!hasData ? 0 : data.filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P").length),
    [data, hasData]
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
              Os indicadores são calculados automaticamente para a operação consolidada
            </p>
          </div>
        </section>
      ) : (
        <section className="indicators-content">
          <div className="section-header">
            <h2>📊 Indicadores Consolidados</h2>
            <p className="section-subtitle">
              Visão macro dos KPIs da operação
            </p>
          </div>

          {/* Bloco 1: Consolidado Geral */}
          <OverallKpiGrid
            kpis={consolidatedAllKpis}
            totalRecords={data.length}
            uniqueAsCount={new Set(data.map((row) => row.as)).size}
            title="Visão consolidada geral"
            subtitle="Considerando todos os registros importados"
          />

          {/* Bloco 2: Consolidado Ciclo R */}
          {cycleRCount > 0 ? (
            <OverallKpiGrid
              kpis={consolidatedCycleRKpis}
              totalRecords={cycleRCount}
              uniqueAsCount={new Set(
                data
                  .filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "R")
                  .map((row) => row.as)
              ).size}
              title="Visão consolidada - Ciclo R"
              subtitle="Considerando apenas registros do ciclo real"
            />
          ) : (
            <section className="indicators-empty-block">
              <div className="empty-block-content">
                <div className="empty-icon">🔍</div>
                <h3>Nenhum registros ciclo R</h3>
                <p>Não foram encontrados registros com TIPOCICLO = R nos dados carregados</p>
              </div>
            </section>
          )}

          {/* Bloco 3: Consolidado Ciclo P */}
          {cyclePCount > 0 ? (
            <OverallKpiGrid
              kpis={consolidatedCyclePKpis}
              totalRecords={cyclePCount}
              uniqueAsCount={new Set(
                data
                  .filter((row) => row.tipoCiclo && row.tipoCiclo.toUpperCase() === "P")
                  .map((row) => row.as)
              ).size}
              title="Visão consolidada - Ciclo P"
              subtitle="Considerando apenas registros do ciclo presumido"
            />
          ) : (
            <section className="indicators-empty-block">
              <div className="empty-block-content">
                <div className="empty-icon">🔍</div>
                <h3>Nenhum registros ciclo P</h3>
                <p>Não foram encontrados registros com TIPOCICLO = P nos dados carregados</p>
              </div>
            </section>
          )}
        </section>
      )}
    </div>
  );
}
