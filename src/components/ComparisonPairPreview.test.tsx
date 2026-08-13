import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { UploadedDataset } from "../types/dataset";
import { buildComparisonPairs } from "../utils/comparisonUtils";
import { ComparisonPairPreview } from "./ComparisonPairPreview";

function createDataset(id: string): UploadedDataset {
  return {
    id,
    fileName: `${id}.csv`,
    lot: "Arquivo nao identificado",
    month: "Mes nao identificado",
    monthNumber: 0,
    year: 2026,
    data: [],
    uploadedAt: new Date("2026-01-01T00:00:00.000Z"),
    recordCount: 0,
    lotAndMonthAutoDetected: false,
  };
}

describe("ComparisonPairPreview", () => {
  it("renders 1-based positions and a placeholder for the missing side", () => {
    const datasets = [
      createDataset("base-1"),
      createDataset("base-2"),
      createDataset("comp-1"),
    ];
    const pairs = buildComparisonPairs(
      ["base-1", "base-2"],
      ["comp-1"],
      datasets
    );
    const markup = renderToStaticMarkup(
      <ComparisonPairPreview
        pairs={pairs}
        state="misaligned"
        baseCount={2}
        comparedCount={1}
      />
    );

    expect(markup).toContain("Base");
    expect(markup).toContain("Comparado");
    expect(markup).toContain(">1</th>");
    expect(markup).toContain(">2</th>");
    expect(markup).toContain("base-2.csv");
    expect(markup).toContain("Nenhum arquivo nesta posicao.");
    expect(markup).toContain("Resultados bloqueados");
  });
});
