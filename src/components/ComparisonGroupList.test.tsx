import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { UploadedDataset } from "../types/dataset";
import { ComparisonGroupList } from "./ComparisonGroupList";

function createDataset(id: string): UploadedDataset {
  return {
    id,
    fileName: `${id}.csv`,
    lot: "Arquivo não identificado",
    month: "Mês não identificado",
    monthNumber: 0,
    year: 2026,
    data: [],
    uploadedAt: new Date("2026-01-01T00:00:00.000Z"),
    recordCount: 0,
    lotAndMonthAutoDetected: false,
  };
}

describe("ComparisonGroupList", () => {
  it("renders the three exclusive areas and preserves group order", () => {
    const datasets = [createDataset("upload-1"), createDataset("upload-2")];
    const markup = renderToStaticMarkup(
      <ComparisonGroupList
        availableDatasets={[datasets[0]]}
        baseDatasets={[datasets[1]]}
        comparedDatasets={[]}
        onAddDatasetToGroup={vi.fn()}
        onRemoveDatasetFromGroup={vi.fn()}
        onMoveDataset={vi.fn()}
      />
    );

    expect(markup).toContain("Disponiveis");
    expect(markup).toContain("Grupo Base");
    expect(markup).toContain("Grupo Comparado");
    expect(markup).toContain('aria-label="Posição 1"');
    expect(markup).toContain('aria-label="Adicionar upload-1.csv');
    expect(markup).toContain('aria-label="Remover upload-2.csv');
    expect(markup).toContain("Nenhum arquivo no Grupo comparado.");
  });

  it("disables movement controls at both ends of an ordered group", () => {
    const datasets = [
      createDataset("first"),
      createDataset("middle"),
      createDataset("last"),
    ];
    const markup = renderToStaticMarkup(
      <ComparisonGroupList
        availableDatasets={[]}
        baseDatasets={datasets}
        comparedDatasets={[]}
        onAddDatasetToGroup={vi.fn()}
        onRemoveDatasetFromGroup={vi.fn()}
        onMoveDataset={vi.fn()}
      />
    );

    expect(markup).toContain('aria-label="Mover first.csv');
    expect(markup).toContain('aria-label="Mover last.csv');
    expect(markup).toContain(
      'aria-label="Mover first.csv (lote/mês desconhecido) para cima no Grupo Base"'
    );
    expect(markup).toContain(
      'aria-label="Mover last.csv (lote/mês desconhecido) para baixo no Grupo Base"'
    );
    expect(markup.indexOf("first.csv")).toBeLessThan(markup.indexOf("middle.csv"));
    expect(markup.indexOf("middle.csv")).toBeLessThan(markup.indexOf("last.csv"));
  });
});
