import type { KpiValue } from "./kpiCalculations";

export const FINANCIAL_KPI_IDS = [
  "remuneracao1",
  "remuneracao2",
  "custohoraunitario",
  "custohoratotal",
  "valortotalimpostos",
  "receitaliquidatotal",
  "valortotalrendabrutareal",
  "valortotalrendaliquidareal",
  "valortotalresultadobruto",
  "resultadobrutoproposta",
] as const;

const FINANCIAL_KPI_ID_SET = new Set<string>(FINANCIAL_KPI_IDS);

export const HIDDEN_FINANCIAL_VALUE = "Oculto";

export function isFinancialKpi(kpiId: string): boolean {
  return FINANCIAL_KPI_ID_SET.has(kpiId);
}

export function maskFinancialKpis(
  kpis: KpiValue[],
  showFinancialValues: boolean
): KpiValue[] {
  if (showFinancialValues) {
    return kpis;
  }

  return kpis.map((kpi) => {
    const maskedKpi = isFinancialKpi(kpi.id)
      ? {
          ...kpi,
          formatted: HIDDEN_FINANCIAL_VALUE,
        }
      : kpi;

    return maskedKpi.calculation
      ? {
          ...maskedKpi,
          calculation: undefined,
        }
      : maskedKpi;
  });
}

export function maskFinancialKpiGroups<T extends { kpis: KpiValue[] }>(
  items: T[],
  showFinancialValues: boolean
): T[] {
  if (showFinancialValues) {
    return items;
  }

  return items.map((item) => ({
    ...item,
    kpis: maskFinancialKpis(item.kpis, showFinancialValues),
  }));
}
