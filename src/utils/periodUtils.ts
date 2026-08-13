import type { DRPDisplayRow } from "../types/drp";
import type { UploadedDataset } from "../types/dataset";
import {
  calculateConsolidatedKpis,
  formatKpiValue as formatDisplayKpiValue,
  KPI_DEFINITIONS,
} from "./kpiCalculations";
import type {
  KpiCalculationDetails,
  KpiCalculationMetric,
  KpiValue,
  KpiValueFormat,
} from "./kpiCalculations";
import { groupRowsByAS, groupRowsByCargo } from "./kpiCalculations";
import type { KpisByAS, KpisByCargo } from "./kpiCalculations";

export type CycleFilterValue = "all" | "P" | "R";

/**
 * Garante que "Todos os meses" so seja usado quando ha mais de um dataset.
 */
export function normalizePeriodSelection(
  datasets: UploadedDataset[],
  selectedPeriod: string
): string {
  if (datasets.length === 0) {
    return selectedPeriod;
  }

  if (datasets.length === 1) {
    return datasets[0].id;
  }

  if (selectedPeriod === "all") {
    return selectedPeriod;
  }

  return datasets.some((dataset) => dataset.id === selectedPeriod)
    ? selectedPeriod
    : "all";
}

export function normalizeCycleSelection(
  selectedCycle: string | null | undefined
): CycleFilterValue {
  const normalized = selectedCycle?.trim().toUpperCase();
  return normalized === "P" || normalized === "R" ? normalized : "all";
}

export function filterRowsByCycle(
  rows: DRPDisplayRow[],
  selectedCycle: CycleFilterValue
): DRPDisplayRow[] {
  if (selectedCycle === "all") {
    return rows;
  }

  return rows.filter(
    (row) => row.tipoCiclo?.trim().toUpperCase() === selectedCycle
  );
}

export function filterDatasetsByCycle(
  datasets: UploadedDataset[],
  selectedCycle: CycleFilterValue
): UploadedDataset[] {
  if (selectedCycle === "all") {
    return datasets;
  }

  return datasets
    .map((dataset) => {
      const filteredData = filterRowsByCycle(dataset.data, selectedCycle);
      return {
        ...dataset,
        data: filteredData,
        recordCount: filteredData.length,
      };
    })
    .filter((dataset) => dataset.data.length > 0);
}

/**
 * Combina dados de multiplos datasets em um unico array.
 * Mantem a ordem e nao deduplica porque os dados representam meses diferentes.
 */
export function mergeDatasets(datasets: UploadedDataset[]): DRPDisplayRow[] {
  const merged: DRPDisplayRow[] = [];

  datasets.forEach((dataset) => {
    merged.push(...dataset.data);
  });

  return merged;
}

/**
 * Obtem dados para um periodo especifico.
 */
export function getDataForPeriod(
  datasets: UploadedDataset[],
  period: string
): DRPDisplayRow[] {
  if (period === "all") {
    return mergeDatasets(datasets);
  }

  const dataset = datasets.find((item) => item.id === period);
  return dataset?.data || [];
}

interface DatasetKpiSnapshot {
  dataset: UploadedDataset;
  kpis: KpiValue[];
  recordCount: number;
}

const SUM_KPI_IDS = [
  "fte",
  "ipindiv",
  "horasdesenv",
  "horasconcluld",
  "horasuteis",
  "horasreal",
  "horas",
  "custohoratotal",
  "valortotalimpostos",
  "receitaliquidatotal",
  "valortotalrendabrutareal",
  "valortotalrendaliquidareal",
  "valortotalresultadobruto",
  "resultadobrutoproposta",
] as const;

const AVERAGE_KPI_IDS = [
  "remuneracao1",
  "remuneracao2",
  "custohoraunitario",
] as const;

const RATIO_KPI_IDS = ["margembruta", "margembrutatreal"] as const;
const TEXT_KPI_IDS = ["tipociclo"] as const;

type RatioKpiId = (typeof RATIO_KPI_IDS)[number];

const RATIO_CONFIGS: Record<
  RatioKpiId,
  {
    formula: string;
    numeratorId: string;
    numeratorLabel: string;
    denominatorId: string;
    denominatorLabel: string;
  }
> = {
  margembruta: {
    formula: "(Resultado Bruto da Proposta / Receita Liquida Total) x 100",
    numeratorId: "resultadobrutoproposta",
    numeratorLabel: "Resultado Bruto da Proposta",
    denominatorId: "receitaliquidatotal",
    denominatorLabel: "Receita Liquida Total",
  },
  margembrutatreal: {
    formula:
      "(Valor Total Resultado Bruto / Valor Total de Renda Liquida Real) x 100",
    numeratorId: "valortotalresultadobruto",
    numeratorLabel: "Valor Total Resultado Bruto",
    denominatorId: "valortotalrendaliquidareal",
    denominatorLabel: "Valor Total de Renda Liquida Real",
  },
};

function listIncludes(list: readonly string[], value: string): boolean {
  return list.includes(value);
}

function isRatioKpiId(kpiId: string): kpiId is RatioKpiId {
  return listIncludes(RATIO_KPI_IDS, kpiId);
}

function getDatasetPeriodLabel(dataset: UploadedDataset): string {
  const period = [dataset.month, dataset.year || ""]
    .filter(Boolean)
    .join(" ");

  return period || dataset.fileName;
}

function getKpiValue(kpis: KpiValue[], kpiId: string): number | string | null {
  const kpi = kpis.find((item) => item.id === kpiId);
  return kpi?.value ?? null;
}

function getNumericKpiValue(kpis: KpiValue[], kpiId: string): number {
  const value = getKpiValue(kpis, kpiId);
  return typeof value === "number" ? value : 0;
}

function getKpiFormattedValue(kpis: KpiValue[], kpiId: string): string {
  const kpi = kpis.find((item) => item.id === kpiId);
  return kpi?.formatted ?? "";
}

function getKpiDefinition(kpiId: string) {
  return KPI_DEFINITIONS.find((definition) => definition.id === kpiId);
}

function getKpiFormat(kpiId: string): KpiValueFormat {
  return getKpiDefinition(kpiId)?.format ?? "number";
}

function getKpiTitle(kpiId: string, fallback: string): string {
  return getKpiDefinition(kpiId)?.title ?? fallback;
}

function formatAggregatedKpiValue(
  value: number | string | null,
  kpiId: string
): string {
  return formatDisplayKpiValue(value, getKpiFormat(kpiId));
}

function sumRecordCounts(snapshots: DatasetKpiSnapshot[]): number {
  return snapshots.reduce((total, snapshot) => total + snapshot.recordCount, 0);
}

function createStep(
  snapshot: DatasetKpiSnapshot,
  metrics: KpiCalculationMetric[]
) {
  return {
    id: snapshot.dataset.id,
    label: getDatasetPeriodLabel(snapshot.dataset),
    fileName: snapshot.dataset.fileName,
    recordCount: snapshot.recordCount,
    metrics,
  };
}

function createSumCalculationDetails(
  snapshots: DatasetKpiSnapshot[],
  kpiId: string,
  title: string,
  result: number
): KpiCalculationDetails {
  const format = getKpiFormat(kpiId);
  let runningTotal = 0;

  return {
    kind: "sum",
    title,
    formula: `Soma dos valores consolidados por arquivo para ${title}`,
    resultLabel: "Soma final",
    result,
    resultFormat: format,
    steps: snapshots.map((snapshot) => {
      const value = getNumericKpiValue(snapshot.kpis, kpiId);
      runningTotal += value;

      return createStep(snapshot, [
        {
          label: "Registros",
          value: snapshot.recordCount,
          format: "number",
        },
        {
          label: "Valor usado",
          value,
          format,
        },
        {
          label: "Acumulado",
          value: runningTotal,
          format,
        },
      ]);
    }),
    totals: [
      {
        label: "Registros",
        value: sumRecordCounts(snapshots),
        format: "number",
      },
      {
        label: "Valor usado",
        value: result,
        format,
      },
      {
        label: "Acumulado",
        value: result,
        format,
      },
    ],
  };
}

function createAverageCalculationDetails(
  snapshots: DatasetKpiSnapshot[],
  kpiId: string,
  title: string,
  total: number,
  count: number,
  result: number | null
): KpiCalculationDetails {
  const format = getKpiFormat(kpiId);
  let runningTotal = 0;
  let runningCount = 0;

  return {
    kind: "average",
    title,
    formula: `Media simples dos valores consolidados por CSV para ${title}`,
    resultLabel: "Media final",
    result,
    resultFormat: format,
    steps: snapshots.map((snapshot) => {
      const value = getKpiValue(snapshot.kpis, kpiId);
      const numericValue = typeof value === "number" ? value : null;

      if (numericValue !== null) {
        runningTotal += numericValue;
        runningCount += 1;
      }

      return createStep(snapshot, [
        {
          label: "Registros",
          value: snapshot.recordCount,
          format: "number",
        },
        {
          label: "Media do arquivo",
          value: numericValue,
          format,
        },
        {
          label: "Arquivos validos",
          value: runningCount,
          format: "number",
        },
        {
          label: "Soma das medias",
          value: runningTotal,
          format,
        },
      ]);
    }),
    totals: [
      {
        label: "Registros",
        value: sumRecordCounts(snapshots),
        format: "number",
      },
      {
        label: "Media do arquivo",
        value: result,
        format,
      },
      {
        label: "Arquivos validos",
        value: count,
        format: "number",
      },
      {
        label: "Soma das medias",
        value: total,
        format,
      },
    ],
  };
}

function createTextCalculationDetails(
  snapshots: DatasetKpiSnapshot[],
  kpiId: string,
  title: string,
  result: string
): KpiCalculationDetails {
  return {
    kind: "text",
    title,
    formula: `Texto consolidado dos valores por arquivo para ${title}`,
    resultLabel: "Resultado final",
    result,
    resultFormat: "text",
    steps: snapshots.map((snapshot) =>
      createStep(snapshot, [
        {
          label: "Registros",
          value: snapshot.recordCount,
          format: "number",
        },
        {
          label: "Valor encontrado",
          value: getKpiFormattedValue(snapshot.kpis, kpiId) || null,
          format: "text",
        },
      ])
    ),
    totals: [
      {
        label: "Registros",
        value: sumRecordCounts(snapshots),
        format: "number",
      },
      {
        label: "Valor encontrado",
        value: result,
        format: "text",
      },
    ],
  };
}

function createRatioCalculationDetails(
  snapshots: DatasetKpiSnapshot[],
  kpiId: RatioKpiId,
  title: string,
  numeratorTotal: number,
  denominatorTotal: number,
  result: number | null
): KpiCalculationDetails {
  const config = RATIO_CONFIGS[kpiId];
  const numeratorFormat = getKpiFormat(config.numeratorId);
  const denominatorFormat = getKpiFormat(config.denominatorId);

  return {
    kind: "ratio",
    title,
    formula: config.formula,
    resultLabel: "Resultado final",
    result,
    resultFormat: "percentage",
    steps: snapshots.map((snapshot) => {
      const numerator = getNumericKpiValue(snapshot.kpis, config.numeratorId);
      const denominator = getNumericKpiValue(snapshot.kpis, config.denominatorId);
      const stepResult = denominator !== 0 ? (numerator / denominator) * 100 : null;

      return createStep(snapshot, [
        {
          label: "Registros",
          value: snapshot.recordCount,
          format: "number",
        },
        {
          label: config.numeratorLabel,
          value: numerator,
          format: numeratorFormat,
        },
        {
          label: config.denominatorLabel,
          value: denominator,
          format: denominatorFormat,
        },
        {
          label: "Resultado",
          value: stepResult,
          format: "percentage",
        },
      ]);
    }),
    totals: [
      {
        label: "Registros",
        value: sumRecordCounts(snapshots),
        format: "number",
      },
      {
        label: config.numeratorLabel,
        value: numeratorTotal,
        format: numeratorFormat,
      },
      {
        label: config.denominatorLabel,
        value: denominatorTotal,
        format: denominatorFormat,
      },
      {
        label: "Resultado",
        value: result,
        format: "percentage",
      },
    ],
  };
}

function aggregateKpisAcrossSnapshots(
  snapshots: DatasetKpiSnapshot[],
  textOverrides: Partial<Record<string, string>> = {}
): KpiValue[] {
  const activeSnapshots = snapshots.filter((snapshot) => snapshot.kpis.length > 0);

  if (activeSnapshots.length === 0) {
    return [];
  }

  const sumMap = new Map<string, number>();
  const countMap = new Map<string, number>();
  const textSet = new Map<string, Set<string>>();

  activeSnapshots.forEach((snapshot) => {
    snapshot.kpis.forEach((kpi) => {
      const numericValue = typeof kpi.value === "number" ? kpi.value : null;

      if (listIncludes(SUM_KPI_IDS, kpi.id)) {
        sumMap.set(kpi.id, (sumMap.get(kpi.id) || 0) + (numericValue || 0));
      } else if (listIncludes(AVERAGE_KPI_IDS, kpi.id)) {
        if (numericValue !== null) {
          sumMap.set(kpi.id, (sumMap.get(kpi.id) || 0) + numericValue);
          countMap.set(kpi.id, (countMap.get(kpi.id) || 0) + 1);
        }
      } else if (listIncludes(TEXT_KPI_IDS, kpi.id)) {
        if (!textSet.has(kpi.id)) {
          textSet.set(kpi.id, new Set());
        }
        textSet.get(kpi.id)!.add(kpi.formatted);
      }
    });
  });

  const templateKpis = activeSnapshots[0].kpis;

  return templateKpis.map((template) => {
    const kpiId = template.id;
    const title = getKpiTitle(kpiId, template.title);

    if (listIncludes(SUM_KPI_IDS, kpiId)) {
      const summedValue = sumMap.get(kpiId) || 0;

      return {
        ...template,
        title,
        value: summedValue,
        formatted: formatAggregatedKpiValue(summedValue, kpiId),
        calculation: createSumCalculationDetails(
          activeSnapshots,
          kpiId,
          title,
          summedValue
        ),
      };
    }

    if (listIncludes(AVERAGE_KPI_IDS, kpiId)) {
      const total = sumMap.get(kpiId) || 0;
      const count = countMap.get(kpiId) || 0;
      const averageValue = count > 0 ? total / count : null;

      return {
        ...template,
        title,
        value: averageValue,
        formatted: formatAggregatedKpiValue(averageValue, kpiId),
        calculation: createAverageCalculationDetails(
          activeSnapshots,
          kpiId,
          title,
          total,
          count,
          averageValue
        ),
      };
    }

    if (isRatioKpiId(kpiId)) {
      const config = RATIO_CONFIGS[kpiId];
      const numerator = sumMap.get(config.numeratorId) || 0;
      const denominator = sumMap.get(config.denominatorId) || 0;
      const ratioValue = denominator !== 0 ? (numerator / denominator) * 100 : null;

      return {
        ...template,
        title,
        value: ratioValue,
        formatted: formatAggregatedKpiValue(ratioValue, kpiId),
        calculation: createRatioCalculationDetails(
          activeSnapshots,
          kpiId,
          title,
          numerator,
          denominator,
          ratioValue
        ),
      };
    }

    if (listIncludes(TEXT_KPI_IDS, kpiId)) {
      const values = textSet.get(kpiId);
      const consolidatedText =
        textOverrides[kpiId] ??
        (values && values.size > 1
          ? "Multiplos"
          : values
          ? Array.from(values)[0]
          : template.formatted);

      return {
        ...template,
        title,
        value: consolidatedText,
        formatted: consolidatedText,
        calculation: createTextCalculationDetails(
          activeSnapshots,
          kpiId,
          title,
          consolidatedText
        ),
      };
    }

    const summedValue = sumMap.get(kpiId) || 0;

    return {
      ...template,
      title,
      value: summedValue,
      formatted: formatAggregatedKpiValue(summedValue, kpiId),
      calculation: createSumCalculationDetails(
        activeSnapshots,
        kpiId,
        title,
        summedValue
      ),
    };
  });
}

function createDatasetSnapshots(datasets: UploadedDataset[]): DatasetKpiSnapshot[] {
  return datasets
    .filter((dataset) => dataset.data.length > 0)
    .map((dataset) => ({
      dataset,
      kpis: calculateConsolidatedKpis(dataset.data),
      recordCount: dataset.data.length,
    }));
}

function createCycleSnapshots(
  datasets: UploadedDataset[],
  cycle: "P" | "R"
): DatasetKpiSnapshot[] {
  return datasets.map((dataset) => {
    const cycleData = dataset.data.filter(
      (row) => row.tipoCiclo?.trim().toUpperCase() === cycle
    );

    return {
      dataset,
      kpis: cycleData.length > 0 ? calculateConsolidatedKpis(cycleData) : [],
      recordCount: cycleData.length,
    };
  });
}

/**
 * Soma todos os KPIs de todos os datasets para "Todos os meses".
 */
export function sumAllKpisAcrossDatasets(datasets: UploadedDataset[]): KpiValue[] {
  return aggregateKpisAcrossSnapshots(createDatasetSnapshots(datasets));
}

/**
 * Soma KPIs apenas do ciclo R de todos os datasets.
 */
export function sumCycleRKpisAcrossDatasets(datasets: UploadedDataset[]): KpiValue[] {
  return aggregateKpisAcrossSnapshots(createCycleSnapshots(datasets, "R"), {
    tipociclo: "R",
  });
}

/**
 * Soma KPIs apenas do ciclo P de todos os datasets.
 */
export function sumCyclePKpisAcrossDatasets(datasets: UploadedDataset[]): KpiValue[] {
  return aggregateKpisAcrossSnapshots(createCycleSnapshots(datasets, "P"), {
    tipociclo: "P",
  });
}

/**
 * Calcula KPIs consolidados para todas as AS considerando multiplos meses.
 */
export function calculateAllKpisConsolidated(
  datasets: UploadedDataset[]
): KpisByAS[] {
  if (datasets.length === 0) return [];

  const allDataByAS = new Map<string, UploadedDataset[]>();

  datasets.forEach((dataset) => {
    const grouped = groupRowsByAS(dataset.data);
    for (const [as, rows] of grouped) {
      if (!allDataByAS.has(as)) {
        allDataByAS.set(as, []);
      }
      allDataByAS.get(as)!.push({
        ...dataset,
        data: rows,
        recordCount: rows.length,
      });
    }
  });

  const results: KpisByAS[] = [];

  for (const [as, asDatasets] of allDataByAS) {
    results.push({
      as,
      kpis: sumAllKpisAcrossDatasets(asDatasets),
    });
  }

  results.sort((a, b) => a.as.localeCompare(b.as));
  return results;
}

/**
 * Calcula KPIs consolidados para todos os Cargos considerando multiplos meses.
 */
export function calculateAllKpisByCargoConsolidated(
  datasets: UploadedDataset[]
): KpisByCargo[] {
  if (datasets.length === 0) return [];

  const allDataByCargo = new Map<string, UploadedDataset[]>();

  datasets.forEach((dataset) => {
    const grouped = groupRowsByCargo(dataset.data);
    for (const [cargo, rows] of grouped) {
      if (!allDataByCargo.has(cargo)) {
        allDataByCargo.set(cargo, []);
      }
      allDataByCargo.get(cargo)!.push({
        ...dataset,
        data: rows,
        recordCount: rows.length,
      });
    }
  });

  const results: KpisByCargo[] = [];

  for (const [cargo, cargoDatasets] of allDataByCargo) {
    results.push({
      cargo,
      kpis: sumAllKpisAcrossDatasets(cargoDatasets),
    });
  }

  results.sort((a, b) => a.cargo.localeCompare(b.cargo));
  return results;
}
