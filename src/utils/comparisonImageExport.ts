import { toPng } from "html-to-image";
import JSZip from "jszip";

export interface ComparisonImageExportItem {
  index: number;
  element: HTMLElement;
  baseFileName: string;
  comparedFileName: string;
}

function safeFilePart(value: string): string {
  return value
    .replace(/\.csv$/i, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "arquivo";
}

export function getComparisonImageFileName(item: ComparisonImageExportItem): string {
  const base = safeFilePart(item.baseFileName);
  const compared = safeFilePart(item.comparedFileName);
  return `par-${String(item.index).padStart(2, "0")}-${base}-vs-${compared}.png`;
}

async function waitForLayout(): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

async function capturePair(item: ComparisonImageExportItem): Promise<string> {
  item.element.classList.add("comparison-pair-exporting");

  try {
    await waitForLayout();
    const width = Math.max(item.element.scrollWidth, item.element.clientWidth);
    const height = Math.max(item.element.scrollHeight, item.element.clientHeight);

    return await toPng(item.element, {
      backgroundColor: "#ffffff",
      cacheBust: true,
      height,
      pixelRatio: 2,
      width,
    });
  } finally {
    item.element.classList.remove("comparison-pair-exporting");
  }
}

export async function buildComparisonImagesZip(
  items: readonly ComparisonImageExportItem[]
): Promise<Blob> {
  if (items.length === 0) {
    throw new Error("Nenhum quadro comparativo disponivel para exportacao.");
  }

  const zip = new JSZip();

  for (const item of items) {
    const dataUrl = await capturePair(item);
    const base64 = dataUrl.split(",")[1];

    if (!base64) {
      throw new Error(`Nao foi possivel gerar a imagem do Par ${item.index}.`);
    }

    zip.file(getComparisonImageFileName(item), base64, { base64: true });
  }

  return zip.generateAsync({ type: "blob" });
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
