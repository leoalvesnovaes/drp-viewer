import {
  KPI_DEFINITIONS,
  type KpiValue,
} from "./kpiCalculations";

export const LABEL_COLUMN_ID = "__label__";

export type IndicatorTableSortDirection = "asc" | "desc";

export interface IndicatorTableSortState {
  columnId: string;
  direction: IndicatorTableSortDirection;
}

const kpiDefinitionMap = new Map(
  KPI_DEFINITIONS.map((definition) => [definition.id, definition])
);

function getDefaultSortDirection(columnId: string): IndicatorTableSortDirection {
  if (columnId === LABEL_COLUMN_ID) {
    return "asc";
  }

  return kpiDefinitionMap.get(columnId)?.format === "text" ? "asc" : "desc";
}

function getKpiValue(kpis: KpiValue[], columnId: string): number | string | null {
  const kpi = kpis.find((item) => item.id === columnId);

  if (!kpi) {
    return null;
  }

  const definition = kpiDefinitionMap.get(columnId);

  if (definition?.format === "text") {
    if (typeof kpi.value === "string" && kpi.value.trim()) {
      return kpi.value;
    }

    if (kpi.formatted && kpi.formatted !== "—") {
      return kpi.formatted;
    }

    return null;
  }

  return kpi.value ?? null;
}

function compareTextValues(
  a: string | null,
  b: string | null,
  direction: IndicatorTableSortDirection = "asc"
): number {
  if (!a && !b) {
    return 0;
  }

  if (!a) {
    return 1;
  }

  if (!b) {
    return -1;
  }

  const comparison = a.localeCompare(b, "pt-BR", {
    numeric: true,
    sensitivity: "base",
  });

  return direction === "asc" ? comparison : -comparison;
}

function compareNumberValues(
  a: number | null,
  b: number | null,
  direction: IndicatorTableSortDirection = "asc"
): number {
  if (a === null && b === null) {
    return 0;
  }

  if (a === null) {
    return 1;
  }

  if (b === null) {
    return -1;
  }

  const comparison = a - b;
  return direction === "asc" ? comparison : -comparison;
}

export function getNextIndicatorTableSortState(
  currentSort: IndicatorTableSortState | null,
  columnId: string
): IndicatorTableSortState {
  if (!currentSort || currentSort.columnId !== columnId) {
    return {
      columnId,
      direction: getDefaultSortDirection(columnId),
    };
  }

  return {
    columnId,
    direction: currentSort.direction === "asc" ? "desc" : "asc",
  };
}

export function getIndicatorTableAriaSort(
  currentSort: IndicatorTableSortState | null,
  columnId: string
): "ascending" | "descending" | "none" {
  if (!currentSort || currentSort.columnId !== columnId) {
    return "none";
  }

  return currentSort.direction === "asc" ? "ascending" : "descending";
}

export function getIndicatorTableSortIcon(
  currentSort: IndicatorTableSortState | null,
  columnId: string
): string {
  if (!currentSort || currentSort.columnId !== columnId) {
    return "↕";
  }

  return currentSort.direction === "asc" ? "↑" : "↓";
}

export function sortIndicatorTableRows<T extends { kpis: KpiValue[] }>(
  rows: T[],
  currentSort: IndicatorTableSortState | null,
  getLabel: (row: T) => string
): T[] {
  if (!currentSort) {
    return rows;
  }

  const sortedRows = [...rows].sort((a, b) => {
    let comparison = 0;

    if (currentSort.columnId === LABEL_COLUMN_ID) {
      comparison = compareTextValues(
        getLabel(a),
        getLabel(b),
        currentSort.direction
      );
    } else {
      const aValue = getKpiValue(a.kpis, currentSort.columnId);
      const bValue = getKpiValue(b.kpis, currentSort.columnId);
      const isTextColumn =
        kpiDefinitionMap.get(currentSort.columnId)?.format === "text";

      comparison = isTextColumn
        ? compareTextValues(
            typeof aValue === "string" ? aValue : null,
            typeof bValue === "string" ? bValue : null,
            currentSort.direction
          )
        : compareNumberValues(
            typeof aValue === "number" ? aValue : null,
            typeof bValue === "number" ? bValue : null,
            currentSort.direction
          );
    }

    if (comparison === 0) {
      comparison = compareTextValues(getLabel(a), getLabel(b));
    }

    return comparison;
  });

  return sortedRows;
}
