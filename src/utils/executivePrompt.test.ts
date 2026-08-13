import { describe, expect, it } from "vitest";
import type { UploadedDataset } from "../types/dataset";
import type { ComparisonResultPair } from "./comparisonUtils";
import { buildExecutivePrompt } from "./executivePrompt";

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

const results: ComparisonResultPair[] = [
  {
    index: 1,
    baseDatasetId: "base-1",
    comparedDatasetId: "comp-1",
    rows: [
      {
        id: "fte",
        title: "Total de FTE",
        format: "number",
        baseValue: 2,
        comparedValue: 3,
        absoluteDelta: 1,
        relativeDelta: 50,
        trend: "increase",
        isFinancial: false,
      },
    ],
  },
  {
    index: 2,
    baseDatasetId: "base-2",
    comparedDatasetId: "comp-2",
    rows: [
      {
        id: "remuneracao1",
        title: "Remuneracao Media",
        format: "currency",
        baseValue: 100,
        comparedValue: 120,
        absoluteDelta: 20,
        relativeDelta: 20,
        trend: "increase",
        isFinancial: true,
      },
    ],
  },
];

describe("buildExecutivePrompt", () => {
  it("includes every pair and preserves the selected order", () => {
    const prompt = buildExecutivePrompt(
      results,
      [dataset("base-1"), dataset("comp-1"), dataset("base-2"), dataset("comp-2")],
      true
    );

    expect(prompt).toContain("Quantidade total de pares analisados: 2");
    expect(prompt.indexOf("base-1.csv")).toBeLessThan(prompt.indexOf("base-2.csv"));
    expect(prompt).toContain("comp-2.csv");
    expect(prompt).toContain("Total de FTE");
    expect(prompt).toContain("Principais variacoes");
  });

  it("does not expose hidden financial values", () => {
    const prompt = buildExecutivePrompt(results, [dataset("base-2"), dataset("comp-2")], false);

    expect(prompt).toContain("Oculto");
    expect(prompt).not.toContain("R$ 100,00");
    expect(prompt).not.toContain("R$ 120,00");
    expect(prompt).toContain("Valores marcados como Oculto");
  });
});
