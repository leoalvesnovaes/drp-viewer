import type { UploadedDataset } from "../types/dataset";
import {
  calculateConsolidatedKpis,
  formatKpiValue,
  KPI_DEFINITIONS,
} from "./kpiCalculations";
import type { KpiValue, KpiValueFormat } from "./kpiCalculations";
import { HIDDEN_FINANCIAL_VALUE, isFinancialKpi } from "./financialKpis";

export type ComparisonGroup = "base" | "compared";

export interface ComparisonSelection {
  baseIds: string[];
  comparedIds: string[];
}

export type ComparisonTrend =
  | "increase"
  | "decrease"
  | "stable"
  | "not-applicable";

export type ComparisonPreviewState =
  | "no-datasets"
  | "no-groups"
  | "one-group"
  | "misaligned"
  | "ready";

export interface ComparisonPairPreview {
  index: number;
  baseDatasetId: string | null;
  comparedDatasetId: string | null;
  baseDataset: UploadedDataset | null;
  comparedDataset: UploadedDataset | null;
  isComplete: boolean;
}

export interface KpiComparisonRow {
  id: string;
  title: string;
  format: KpiValueFormat;
  baseValue: number | null;
  comparedValue: number | null;
  absoluteDelta: number | null;
  relativeDelta: number | null;
  trend: ComparisonTrend;
  isFinancial: boolean;
}

export type ComparisonDisplayValue =
  | number
  | null
  | typeof HIDDEN_FINANCIAL_VALUE;

export interface MaskedKpiComparisonRow
  extends Omit<
    KpiComparisonRow,
    "baseValue" | "comparedValue" | "absoluteDelta" | "relativeDelta" | "trend"
  > {
  baseValue: ComparisonDisplayValue;
  comparedValue: ComparisonDisplayValue;
  absoluteDelta: ComparisonDisplayValue;
  relativeDelta: ComparisonDisplayValue;
  trend: ComparisonTrend | typeof HIDDEN_FINANCIAL_VALUE;
}

export interface ComparisonResultPair {
  index: number;
  baseDatasetId: string;
  comparedDatasetId: string;
  rows: KpiComparisonRow[];
}

function uniqueIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();

  return ids.filter((id) => {
    if (seen.has(id)) {
      return false;
    }

    seen.add(id);
    return true;
  });
}

function removeId(ids: readonly string[], datasetId: string): string[] {
  return ids.filter((id) => id !== datasetId);
}

function addUniqueId(ids: readonly string[], datasetId: string): string[] {
  return ids.includes(datasetId) ? [...ids] : [...ids, datasetId];
}

/** Adds a dataset to one group and removes it from the other group. */
export function selectDataset(
  selection: ComparisonSelection,
  datasetId: string,
  group: ComparisonGroup
): ComparisonSelection {
  const baseIds = uniqueIds(selection.baseIds);
  const comparedIds = uniqueIds(selection.comparedIds);

  if (group === "base") {
    return {
      baseIds: addUniqueId(baseIds, datasetId),
      comparedIds: removeId(comparedIds, datasetId),
    };
  }

  return {
    baseIds: removeId(baseIds, datasetId),
    comparedIds: addUniqueId(comparedIds, datasetId),
  };
}

export const addDatasetToGroup = selectDataset;

export function removeDatasetFromGroup(
  ids: readonly string[],
  datasetId: string
): string[] {
  return removeId(ids, datasetId);
}

export function removeDatasetFromSelection(
  selection: ComparisonSelection,
  datasetId: string
): ComparisonSelection {
  return {
    baseIds: removeId(selection.baseIds, datasetId),
    comparedIds: removeId(selection.comparedIds, datasetId),
  };
}

export function reorderDatasetIds(
  ids: readonly string[],
  fromIndex: number,
  toIndex: number
): string[] {
  const reordered = [...ids];

  if (
    fromIndex < 0 ||
    fromIndex >= reordered.length ||
    toIndex < 0 ||
    toIndex >= reordered.length ||
    fromIndex === toIndex
  ) {
    return reordered;
  }

  const [movedId] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, movedId);
  return reordered;
}

export function moveDataset(
  ids: readonly string[],
  datasetId: string,
  direction: "up" | "down"
): string[] {
  const index = ids.indexOf(datasetId);

  if (index === -1) {
    return [...ids];
  }

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  return reorderDatasetIds(ids, index, targetIndex);
}

function isComparisonSelection(
  value: ComparisonSelection | readonly string[]
): value is ComparisonSelection {
  return !Array.isArray(value);
}

export function deriveAvailableDatasets(
  datasets: readonly UploadedDataset[],
  selection: ComparisonSelection
): UploadedDataset[];
export function deriveAvailableDatasets(
  datasets: readonly UploadedDataset[],
  baseIds: readonly string[],
  comparedIds: readonly string[]
): UploadedDataset[];
export function deriveAvailableDatasets(
  datasets: readonly UploadedDataset[],
  selectionOrBaseIds: ComparisonSelection | readonly string[],
  comparedIds: readonly string[] = []
): UploadedDataset[] {
  const selection = isComparisonSelection(selectionOrBaseIds)
    ? selectionOrBaseIds
    : { baseIds: selectionOrBaseIds, comparedIds };
  const selectedIds = new Set([
    ...selection.baseIds,
    ...selection.comparedIds,
  ]);

  return datasets.filter((dataset) => !selectedIds.has(dataset.id));
}

export const getAvailableDatasets = deriveAvailableDatasets;

function resolveDatasets(
  ids: readonly string[],
  datasets: readonly UploadedDataset[]
): UploadedDataset[] {
  const datasetsById = new Map(datasets.map((dataset) => [dataset.id, dataset]));
  const resolvedIds = uniqueIds(ids);

  return resolvedIds
    .map((id) => datasetsById.get(id))
    .filter((dataset): dataset is UploadedDataset => dataset !== undefined);
}

function allIdsAreKnownAndUnique(
  ids: readonly string[],
  datasets: readonly UploadedDataset[]
): boolean {
  const knownIds = new Set(datasets.map((dataset) => dataset.id));
  return (
    ids.every((id) => knownIds.has(id)) &&
    new Set(ids).size === ids.length
  );
}

function groupsAreExclusive(
  baseIds: readonly string[],
  comparedIds: readonly string[]
): boolean {
  const comparedIdSet = new Set(comparedIds);
  return !baseIds.some((id) => comparedIdSet.has(id));
}

export function buildComparisonPairs(
  baseIds: readonly string[],
  comparedIds: readonly string[],
  datasets: readonly UploadedDataset[]
): ComparisonPairPreview[] {
  const baseDatasets = resolveDatasets(baseIds, datasets);
  const comparedDatasets = resolveDatasets(comparedIds, datasets);
  const pairCount = Math.max(baseDatasets.length, comparedDatasets.length);

  return Array.from({ length: pairCount }, (_, index) => {
    const baseDataset = baseDatasets[index] ?? null;
    const comparedDataset = comparedDatasets[index] ?? null;

    return {
      index: index + 1,
      baseDatasetId: baseDataset?.id ?? null,
      comparedDatasetId: comparedDataset?.id ?? null,
      baseDataset,
      comparedDataset,
      isComplete: baseDataset !== null && comparedDataset !== null,
    };
  });
}

export function isComparisonReady(
  baseIds: readonly string[],
  comparedIds: readonly string[],
  datasets?: readonly UploadedDataset[]
): boolean {
  if (baseIds.length === 0 || baseIds.length !== comparedIds.length) {
    return false;
  }

  if (!datasets) {
    return true;
  }

  return (
    groupsAreExclusive(baseIds, comparedIds) &&
    allIdsAreKnownAndUnique(baseIds, datasets) &&
    allIdsAreKnownAndUnique(comparedIds, datasets)
  );
}

export const canCalculateComparison = isComparisonReady;

export function getComparisonPreviewState(
  datasetCount: number,
  baseCount: number,
  comparedCount: number,
  comparisonReady: boolean
): ComparisonPreviewState {
  if (datasetCount === 0) {
    return "no-datasets";
  }

  if (baseCount === 0 && comparedCount === 0) {
    return "no-groups";
  }

  if (baseCount === 0 || comparedCount === 0) {
    return "one-group";
  }

  return comparisonReady && baseCount === comparedCount
    ? "ready"
    : "misaligned";
}

function numericValue(kpi: KpiValue | undefined): number | null {
  return typeof kpi?.value === "number" && Number.isFinite(kpi.value)
    ? kpi.value
    : null;
}

function roundToDisplayPrecision(value: number): number {
  const rounded = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  }).format(value);

  return Number(rounded);
}

function classifyTrend(absoluteDelta: number | null): ComparisonTrend {
  if (absoluteDelta === null) {
    return "not-applicable";
  }

  const displayedDelta = roundToDisplayPrecision(absoluteDelta);

  if (displayedDelta > 0) {
    return "increase";
  }

  if (displayedDelta < 0) {
    return "decrease";
  }

  return "stable";
}

function createComparisonRow(
  definition: (typeof KPI_DEFINITIONS)[number],
  baseKpi: KpiValue | undefined,
  comparedKpi: KpiValue | undefined
): KpiComparisonRow {
  const baseValue = numericValue(baseKpi);
  const comparedValue = numericValue(comparedKpi);
  const absoluteDelta =
    baseValue !== null && comparedValue !== null
      ? comparedValue - baseValue
      : null;
  const relativeDelta =
    absoluteDelta !== null && baseValue !== null && baseValue !== 0
      ? (absoluteDelta / baseValue) * 100
      : null;

  return {
    id: definition.id,
    title: definition.title,
    format: definition.format,
    baseValue,
    comparedValue,
    absoluteDelta,
    relativeDelta:
      relativeDelta !== null && Number.isFinite(relativeDelta)
        ? relativeDelta
        : null,
    trend: classifyTrend(absoluteDelta),
    isFinancial: isFinancialKpi(definition.id),
  };
}

export function calculateDatasetComparison(
  base: UploadedDataset,
  compared: UploadedDataset
): KpiComparisonRow[] {
  const baseKpis = new Map(
    calculateConsolidatedKpis(base.data).map((kpi) => [kpi.id, kpi])
  );
  const comparedKpis = new Map(
    calculateConsolidatedKpis(compared.data).map((kpi) => [kpi.id, kpi])
  );

  return KPI_DEFINITIONS.filter(
    (definition) =>
      definition.aggregationType !== "text" && definition.format !== "text"
  ).map((definition) =>
    createComparisonRow(
      definition,
      baseKpis.get(definition.id),
      comparedKpis.get(definition.id)
    )
  );
}

export function calculateComparisonResults(
  baseIds: readonly string[],
  comparedIds: readonly string[],
  datasets: readonly UploadedDataset[]
): ComparisonResultPair[] {
  if (!isComparisonReady(baseIds, comparedIds, datasets)) {
    return [];
  }

  return buildComparisonPairs(baseIds, comparedIds, datasets).map((pair) => ({
    index: pair.index,
    baseDatasetId: pair.baseDataset!.id,
    comparedDatasetId: pair.comparedDataset!.id,
    rows: calculateDatasetComparison(pair.baseDataset!, pair.comparedDataset!),
  }));
}

export function formatComparisonValue(
  value: number | string | null,
  format: KpiValueFormat
): string {
  return formatKpiValue(value, format);
}

export function maskComparisonRows(
  rows: readonly KpiComparisonRow[],
  showFinancialValues: boolean
): MaskedKpiComparisonRow[] {
  return rows.map((row) => {
    if (showFinancialValues || !isFinancialKpi(row.id)) {
      return { ...row };
    }

    return {
      ...row,
      baseValue: HIDDEN_FINANCIAL_VALUE,
      comparedValue: HIDDEN_FINANCIAL_VALUE,
      absoluteDelta: HIDDEN_FINANCIAL_VALUE,
      relativeDelta: HIDDEN_FINANCIAL_VALUE,
      trend: HIDDEN_FINANCIAL_VALUE,
    };
  });
}
