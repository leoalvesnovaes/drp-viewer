import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { UploadedDataset } from "../types/dataset";
import type { ComparisonResultPair } from "../utils/comparisonUtils";
import { ComparisonResults } from "./ComparisonResults";

function dataset(id: string): UploadedDataset {
  return {
    id,
    fileName: `${id}.csv`,
    lot: "unknown",
    month: "unknown",
    monthNumber: 0,
    year: 2026,
    data: [],
    uploadedAt: new Date("2026-01-01T00:00:00.000Z"),
    recordCount: 1,
    lotAndMonthAutoDetected: false,
  };
}

const rows = [
  {
    id: "fte",
    title: "Total de FTE",
    format: "number" as const,
    baseValue: 2,
    comparedValue: 3,
    absoluteDelta: 1,
    relativeDelta: 50,
    trend: "increase" as const,
    isFinancial: false,
  },
  {
    id: "remuneracao1",
    title: "Remuneracao Media",
    format: "currency" as const,
    baseValue: 100,
    comparedValue: 120,
    absoluteDelta: 20,
    relativeDelta: 20,
    trend: "increase" as const,
    isFinancial: true,
  },
  {
    id: "margin",
    title: "Margem",
    format: "percentage" as const,
    baseValue: 10,
    comparedValue: 15,
    absoluteDelta: 5,
    relativeDelta: 50,
    trend: "increase" as const,
    isFinancial: false,
  },
];

describe("ComparisonResults", () => {
  it("renders one result block per positional pair", () => {
    const result: ComparisonResultPair = {
      index: 1,
      baseDatasetId: "base",
      comparedDatasetId: "compared",
      rows,
    };
    const markup = renderToStaticMarkup(
      <ComparisonResults
        results={[result]}
        datasets={[dataset("base"), dataset("compared")]}
        showFinancialValues
      />
    );

    expect(markup).toContain("Par 1");
    expect(markup).toContain("Total de FTE");
    expect(markup).toContain("Aumento");
    expect(markup).toContain("100,00");
    expect(markup).toContain("5,00 p.p.");
  });

  it("masks financial values, deltas and trend without masking non-financial KPIs", () => {
    const result: ComparisonResultPair = {
      index: 1,
      baseDatasetId: "base",
      comparedDatasetId: "compared",
      rows,
    };
    const markup = renderToStaticMarkup(
      <ComparisonResults
        results={[result]}
        datasets={[dataset("base"), dataset("compared")]}
        showFinancialValues={false}
      />
    );

    expect(markup).toContain("3,00");
    expect(markup).toContain("Oculto");
    expect(markup).not.toContain("R$ 100,00");
    expect(markup).not.toContain("R$ 120,00");
  });
});
