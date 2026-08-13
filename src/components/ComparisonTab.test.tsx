import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { UploadedDataset } from "../types/dataset";
import { getComparisonPreviewState } from "../utils/comparisonUtils";
import { ComparisonTab } from "./ComparisonTab";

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
    recordCount: 2,
    lotAndMonthAutoDetected: false,
  };
}

describe("ComparisonTab group integration", () => {
  it("derives available files and renders selected IDs in the supplied order", () => {
    const datasets = [
      createDataset("upload-a"),
      createDataset("upload-b"),
      createDataset("upload-c"),
    ];
    const markup = renderToStaticMarkup(
      <ComparisonTab
        datasets={datasets}
        baseIds={["upload-c", "upload-a"]}
        comparedIds={["upload-b"]}
        onAddDatasetToGroup={vi.fn()}
        onRemoveDatasetFromGroup={vi.fn()}
        onMoveDataset={vi.fn()}
      />
    );

    expect(markup).toContain("0 dispon");
    expect(markup).toContain('aria-label="Grupo Base"');
    expect(markup).toContain('aria-label="Grupo Comparado"');
    expect(markup.indexOf("upload-c.csv")).toBeLessThan(
      markup.indexOf("upload-a.csv")
    );
    expect(markup).not.toContain('aria-label="Adicionar upload-a.csv');
    expect(markup).not.toContain('aria-label="Adicionar upload-b.csv');
    expect(markup).not.toContain('aria-label="Adicionar upload-c.csv');
  });

  it("shows the positional preview before the results gate and keeps its order", () => {
    const datasets = [
      createDataset("base-first"),
      createDataset("base-second"),
      createDataset("comp-first"),
      createDataset("comp-second"),
    ];
    const markup = renderToStaticMarkup(
      <ComparisonTab
        datasets={datasets}
        baseIds={["base-second", "base-first"]}
        comparedIds={["comp-second", "comp-first"]}
        onAddDatasetToGroup={vi.fn()}
        onRemoveDatasetFromGroup={vi.fn()}
        onMoveDataset={vi.fn()}
      />
    );

    expect(markup).toContain("Previa dos pares");
    expect(markup).toContain("Correspondencia 1:1 validada");
    expect(markup).toContain("Gerar prompt");
    expect(markup).toContain("Baixar imagens");
    expect(markup).toContain('data-comparison-ready="true"');
    expect(markup.indexOf("base-second.csv")).toBeLessThan(
      markup.indexOf("base-first.csv")
    );
    expect(markup.indexOf("Previa dos pares")).toBeLessThan(
      markup.indexOf("Resultados")
    );
  });

  it("renders the missing side and blocks results when group counts differ", () => {
    const datasets = [createDataset("base-only"), createDataset("comp-a")];
    const markup = renderToStaticMarkup(
      <ComparisonTab
        datasets={datasets}
        baseIds={["base-only"]}
        comparedIds={[]}
        onAddDatasetToGroup={vi.fn()}
        onRemoveDatasetFromGroup={vi.fn()}
        onMoveDataset={vi.fn()}
      />
    );

    expect(markup).toContain("Complete o grupo vazio");
    expect(markup).toContain("Nenhum arquivo nesta posicao.");
    expect(markup).toContain('data-comparison-ready="false"');
    expect(markup).toContain("Resultados indisponiveis");
    expect(markup).not.toContain("Baixar imagens");
  });

  it("communicates empty and partial group states", () => {
    const dataset = createDataset("available");
    const noGroupsMarkup = renderToStaticMarkup(
      <ComparisonTab
        datasets={[dataset]}
        baseIds={[]}
        comparedIds={[]}
        onAddDatasetToGroup={vi.fn()}
        onRemoveDatasetFromGroup={vi.fn()}
        onMoveDataset={vi.fn()}
      />
    );
    const noDatasetsMarkup = renderToStaticMarkup(
      <ComparisonTab
        datasets={[]}
        baseIds={[]}
        comparedIds={[]}
        onAddDatasetToGroup={vi.fn()}
        onRemoveDatasetFromGroup={vi.fn()}
        onMoveDataset={vi.fn()}
      />
    );

    expect(noGroupsMarkup).toContain(
      "Selecione pelo menos um arquivo em cada grupo"
    );
    expect(noGroupsMarkup).toContain("Resultados indisponiveis");
    expect(noDatasetsMarkup).toContain("Volte para Importa");
  });
});

describe("comparison preview state", () => {
  it("keeps readiness tied to the same 1:1 validation", () => {
    expect(getComparisonPreviewState(0, 0, 0, false)).toBe("no-datasets");
    expect(getComparisonPreviewState(2, 0, 0, false)).toBe("no-groups");
    expect(getComparisonPreviewState(2, 1, 0, false)).toBe("one-group");
    expect(getComparisonPreviewState(3, 2, 1, false)).toBe("misaligned");
    expect(getComparisonPreviewState(4, 2, 2, true)).toBe("ready");
  });
});
