import { describe, expect, it } from "vitest";
import type { UploadedDataset } from "../types/dataset";
import type { DRPDisplayRow } from "../types/drp";
import {
  buildComparisonPairs,
  calculateComparisonResults,
  calculateDatasetComparison,
  deriveAvailableDatasets,
  formatComparisonValue,
  isComparisonReady,
  maskComparisonRows,
  moveDataset,
  reorderDatasetIds,
  removeDatasetFromSelection,
  selectDataset,
} from "./comparisonUtils";
import { HIDDEN_FINANCIAL_VALUE } from "./financialKpis";

function createRow(overrides: Partial<DRPDisplayRow> = {}): DRPDisplayRow {
  return {
    tipoCiclo: "P",
    fte: null,
    remuneracao1: null,
    receitaLiquidaTotal: null,
    resultadoBrutoProposta: null,
    ...overrides,
  } as DRPDisplayRow;
}

function createDataset(
  id: string,
  data: DRPDisplayRow[] = [],
  metadata: Partial<UploadedDataset> = {}
): UploadedDataset {
  return {
    id,
    fileName: `${id}.csv`,
    lot: metadata.lot ?? `lot-${id}`,
    month: metadata.month ?? `month-${id}`,
    monthNumber: metadata.monthNumber ?? 1,
    year: metadata.year ?? 2025,
    data,
    uploadedAt: metadata.uploadedAt ?? new Date("2025-01-01T00:00:00.000Z"),
    recordCount: data.length,
    lotAndMonthAutoDetected: metadata.lotAndMonthAutoDetected ?? false,
  };
}

describe("comparison selection", () => {
  const datasets = [
    createDataset("a"),
    createDataset("b"),
    createDataset("c"),
  ];

  it("keeps selection exclusive and derives available datasets in upload order", () => {
    const baseSelection = selectDataset(
      { baseIds: [], comparedIds: [] },
      "b",
      "base"
    );
    expect(selectDataset(baseSelection, "b", "base")).toEqual(baseSelection);
    const selection = selectDataset(baseSelection, "b", "compared");

    expect(selection).toEqual({ baseIds: [], comparedIds: ["b"] });
    expect(deriveAvailableDatasets(datasets, selection)).toEqual([
      datasets[0],
      datasets[2],
    ]);
  });

  it("removes IDs and reorders without changing the other entries", () => {
    const selection = removeDatasetFromSelection(
      { baseIds: ["a", "b"], comparedIds: ["c"] },
      "b"
    );

    expect(selection).toEqual({ baseIds: ["a"], comparedIds: ["c"] });
    expect(reorderDatasetIds(["a", "b", "c"], 0, 2)).toEqual([
      "b",
      "c",
      "a",
    ]);
    expect(moveDataset(["a", "b", "c"], "b", "down")).toEqual([
      "a",
      "c",
      "b",
    ]);
  });
});

describe("comparison pairs", () => {
  it("pairs by position and ignores names and temporal metadata", () => {
    const datasets = [
      createDataset("base-old", [], {
        year: 2025,
        month: "January",
        lot: "lot-a",
      }),
      createDataset("base-new", [], {
        year: 2026,
        month: "December",
        lot: "lot-z",
      }),
      createDataset("comp-first", [], {
        year: 2030,
        month: "March",
        lot: "lot-q",
      }),
      createDataset("comp-second", [], {
        year: 2024,
        month: "April",
        lot: "lot-b",
      }),
    ];
    const pairs = buildComparisonPairs(
      ["base-new", "base-old"],
      ["comp-first", "comp-second"],
      datasets
    );

    expect(pairs.map((pair) => [pair.baseDatasetId, pair.comparedDatasetId])).toEqual([
      ["base-new", "comp-first"],
      ["base-old", "comp-second"],
    ]);
  });

  it("discards unknown IDs and exposes placeholders in an unaligned preview", () => {
    const datasets = [
      createDataset("base-1"),
      createDataset("base-2"),
      createDataset("comp-1"),
    ];
    const pairs = buildComparisonPairs(
      ["base-1", "unknown", "base-2"],
      ["comp-1"],
      datasets
    );

    expect(pairs).toHaveLength(2);
    expect(pairs[1]).toMatchObject({
      index: 2,
      baseDatasetId: "base-2",
      comparedDatasetId: null,
      baseDataset: datasets[1],
      comparedDataset: null,
      isComplete: false,
    });
    expect(isComparisonReady(["base-1", "unknown"], ["comp-1"], datasets)).toBe(false);
    expect(isComparisonReady(["base-1"], ["base-1"], datasets)).toBe(false);
    expect(calculateComparisonResults(["base-1"], [], datasets)).toEqual([]);
  });
});

describe("dataset KPI comparison", () => {
  it("uses all rows, matches KPIs by ID, excludes text, and calculates deltas", () => {
    const base = createDataset("base", [
      createRow({
        tipoCiclo: "P",
        fte: 2,
        remuneracao1: 100,
        receitaLiquidaTotal: 100,
        resultadoBrutoProposta: 20,
      }),
      createRow({
        tipoCiclo: "R",
        fte: 1,
        remuneracao1: 200,
        receitaLiquidaTotal: 100,
        resultadoBrutoProposta: 20,
      }),
    ]);
    const compared = createDataset("compared", [
      createRow({
        tipoCiclo: "P",
        fte: 3,
        remuneracao1: 150,
        receitaLiquidaTotal: 200,
        resultadoBrutoProposta: 50,
      }),
    ]);
    const rows = calculateDatasetComparison(base, compared);
    const fte = rows.find((row) => row.id === "fte");
    const remuneration = rows.find((row) => row.id === "remuneracao1");
    const margin = rows.find((row) => row.id === "margembruta");

    expect(rows.some((row) => row.id === "tipociclo")).toBe(false);
    expect(fte).toMatchObject({
      baseValue: 3,
      comparedValue: 3,
      absoluteDelta: 0,
      relativeDelta: 0,
      trend: "stable",
    });
    expect(remuneration).toMatchObject({
      baseValue: 150,
      comparedValue: 150,
      absoluteDelta: 0,
      relativeDelta: 0,
      format: "currency",
    });
    expect(margin).toMatchObject({
      baseValue: 20,
      comparedValue: 25,
      absoluteDelta: 5,
      relativeDelta: 25,
      format: "percentage",
      trend: "increase",
    });
  });

  it("returns non-applicable variation for null, zero, and non-numeric bases", () => {
    const base = createDataset("base", [createRow({ fte: 0 })]);
    const compared = createDataset("compared", [createRow({ fte: 10 })]);
    const zeroBaseRow = calculateDatasetComparison(base, compared).find(
      (row) => row.id === "fte"
    );

    expect(zeroBaseRow).toMatchObject({
      baseValue: 0,
      comparedValue: 10,
      absoluteDelta: 10,
      relativeDelta: null,
      trend: "increase",
    });

    const nullBaseRow = calculateDatasetComparison(
      createDataset("empty"),
      compared
    ).find((row) => row.id === "fte");
    const nonNumericBaseRow = calculateDatasetComparison(
      createDataset("invalid", [createRow({ fte: "invalid" as unknown as null })]),
      compared
    ).find((row) => row.id === "fte");

    expect(nullBaseRow).toMatchObject({
      baseValue: null,
      comparedValue: 10,
      absoluteDelta: null,
      relativeDelta: null,
      trend: "not-applicable",
    });
    expect(nonNumericBaseRow).toMatchObject({
      baseValue: null,
      absoluteDelta: null,
      relativeDelta: null,
      trend: "not-applicable",
    });
  });

  it("classifies trends using the two-decimal display precision", () => {
    const base = createDataset("base", [createRow({ fte: 1 })]);
    const stableCompared = createDataset("stable", [createRow({ fte: 1.004 })]);
    const increasedCompared = createDataset("increase", [createRow({ fte: 1.01 })]);

    expect(
      calculateDatasetComparison(base, stableCompared).find((row) => row.id === "fte")?.trend
    ).toBe("stable");
    expect(
      calculateDatasetComparison(base, increasedCompared).find((row) => row.id === "fte")?.trend
    ).toBe("increase");
  });
});

describe("comparison visibility", () => {
  it("masks every financial derived field without mutating or masking other KPIs", () => {
    const rows = calculateDatasetComparison(
      createDataset("base", [createRow({ fte: 1, remuneracao1: 100 })]),
      createDataset("compared", [createRow({ fte: 2, remuneracao1: 150 })])
    );
    const maskedRows = maskComparisonRows(rows, false);
    const maskedFinancial = maskedRows.find((row) => row.id === "remuneracao1");
    const visibleNumber = maskedRows.find((row) => row.id === "fte");
    const originalFinancial = rows.find((row) => row.id === "remuneracao1");

    expect(maskedFinancial).toMatchObject({
      baseValue: HIDDEN_FINANCIAL_VALUE,
      comparedValue: HIDDEN_FINANCIAL_VALUE,
      absoluteDelta: HIDDEN_FINANCIAL_VALUE,
      relativeDelta: HIDDEN_FINANCIAL_VALUE,
      trend: HIDDEN_FINANCIAL_VALUE,
    });
    expect(visibleNumber).toMatchObject({
      baseValue: 1,
      comparedValue: 2,
      absoluteDelta: 1,
      relativeDelta: 100,
      trend: "increase",
    });
    expect(originalFinancial).toMatchObject({
      baseValue: 100,
      comparedValue: 150,
      absoluteDelta: 50,
      relativeDelta: 50,
      trend: "increase",
    });
    expect(formatComparisonValue(1234.5, "currency")).toContain("1.234,50");
    expect(formatComparisonValue(12.5, "percentage")).toContain("12,50%");
  });
});
