import type { UploadedDataset } from "../types/dataset";

/**
 * Extrai o lote, mês e ano do nome do arquivo.
 * Tenta identificar padrões como "DRP-MID-ABRIL", "DRP-UP-MARCO", etc.
 */
export function extractLotAndMonthFromFilename(
  fileName: string
): {
  lot: string;
  month: string;
  monthNumber: number;
  year: number;
  detected: boolean;
} {
  const defaultResult = {
    lot: "Arquivo não identificado",
    month: "Mês não identificado",
    monthNumber: 0,
    year: new Date().getFullYear(),
    detected: false,
  };

  if (!fileName) return defaultResult;

  const baseName = fileName.toUpperCase().replace(/\.(csv|txt)$/i, "");
  const pattern = /^DRP-([A-Z]+)-([A-Z]+)$/;
  const match = baseName.match(pattern);

  if (!match) {
    return defaultResult;
  }

  const [, lotPart, monthPart] = match;
  const validLots = ["MID", "CORP", "UP"];

  if (!validLots.includes(lotPart)) {
    return defaultResult;
  }

  const monthMap: Record<string, { name: string; number: number }> = {
    JANEIRO: { name: "Janeiro", number: 1 },
    JAN: { name: "Janeiro", number: 1 },
    FEVEREIRO: { name: "Fevereiro", number: 2 },
    FEV: { name: "Fevereiro", number: 2 },
    MARCO: { name: "Março", number: 3 },
    MARÇO: { name: "Março", number: 3 },
    MAR: { name: "Março", number: 3 },
    ABRIL: { name: "Abril", number: 4 },
    ABR: { name: "Abril", number: 4 },
    MAIO: { name: "Maio", number: 5 },
    MAI: { name: "Maio", number: 5 },
    JUNHO: { name: "Junho", number: 6 },
    JUN: { name: "Junho", number: 6 },
    JULHO: { name: "Julho", number: 7 },
    JUL: { name: "Julho", number: 7 },
    AGOSTO: { name: "Agosto", number: 8 },
    AGO: { name: "Agosto", number: 8 },
    SETEMBRO: { name: "Setembro", number: 9 },
    SET: { name: "Setembro", number: 9 },
    OUTUBRO: { name: "Outubro", number: 10 },
    OUT: { name: "Outubro", number: 10 },
    NOVEMBRO: { name: "Novembro", number: 11 },
    NOV: { name: "Novembro", number: 11 },
    DEZEMBRO: { name: "Dezembro", number: 12 },
    DEZ: { name: "Dezembro", number: 12 },
  };

  const monthInfo = monthMap[monthPart];
  if (!monthInfo) {
    return defaultResult;
  }

  const yearMatch = fileName.match(/(\d{4})/);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : new Date().getFullYear();

  return {
    lot: lotPart,
    month: monthInfo.name,
    monthNumber: monthInfo.number,
    year,
    detected: true,
  };
}

/**
 * Extrai o mês e ano do nome do arquivo.
 * @deprecated Use extractLotAndMonthFromFilename instead.
 */
export function extractMonthFromFilename(
  fileName: string
): { month: string; monthNumber: number; year: number; detected: boolean } {
  const defaultMonth = {
    month: "Mês não identificado",
    monthNumber: 0,
    year: new Date().getFullYear(),
    detected: false,
  };

  if (!fileName) return defaultMonth;

  const baseName = fileName.toLowerCase().replace(/\.(csv|txt)$/i, "");

  const monthMap: Record<string, { name: string; number: number }> = {
    janeiro: { name: "Janeiro", number: 1 },
    jan: { name: "Janeiro", number: 1 },
    fevereiro: { name: "Fevereiro", number: 2 },
    fev: { name: "Fevereiro", number: 2 },
    marco: { name: "Março", number: 3 },
    "março": { name: "Março", number: 3 },
    mar: { name: "Março", number: 3 },
    abril: { name: "Abril", number: 4 },
    abr: { name: "Abril", number: 4 },
    maio: { name: "Maio", number: 5 },
    mai: { name: "Maio", number: 5 },
    junho: { name: "Junho", number: 6 },
    jun: { name: "Junho", number: 6 },
    julho: { name: "Julho", number: 7 },
    jul: { name: "Julho", number: 7 },
    agosto: { name: "Agosto", number: 8 },
    ago: { name: "Agosto", number: 8 },
    setembro: { name: "Setembro", number: 9 },
    set: { name: "Setembro", number: 9 },
    outubro: { name: "Outubro", number: 10 },
    out: { name: "Outubro", number: 10 },
    novembro: { name: "Novembro", number: 11 },
    nov: { name: "Novembro", number: 11 },
    dezembro: { name: "Dezembro", number: 12 },
    dez: { name: "Dezembro", number: 12 },
  };

  for (const [key, value] of Object.entries(monthMap)) {
    if (baseName.includes(key)) {
      const yearMatch = baseName.match(/(\d{4})/);
      const year = yearMatch ? parseInt(yearMatch[1], 10) : new Date().getFullYear();

      return {
        month: value.name,
        monthNumber: value.number,
        year,
        detected: true,
      };
    }
  }

  return defaultMonth;
}

/**
 * Gera um ID único para um dataset.
 */
export function generateDatasetId(fileName: string): string {
  const timestamp = new Date().getTime();
  const sanitized = fileName.replace(/[^a-z0-9]/gi, "").toLowerCase();
  return `dataset_${sanitized}_${timestamp}`;
}

/**
 * Formata o nome do dataset para exibição.
 * Ex: "MID-Abril 2024" ou "Arquivo não identificado (mês desconhecido)".
 */
export function formatDatasetName(
  fileName: string,
  lot: string,
  month: string,
  year: number
): string {
  if (lot === "Arquivo não identificado" || month === "Mês não identificado") {
    return `${fileName} (lote/mês desconhecido)`;
  }

  return `${lot}-${month} ${year}`;
}

export function formatDatasetPeriodLabel(
  dataset: Pick<UploadedDataset, "lot" | "month">
): string {
  return `${dataset.lot}-${dataset.month}`;
}

export function formatDatasetPeriodTitle(
  dataset: Pick<UploadedDataset, "fileName" | "lot" | "month" | "year">
): string {
  return `${formatDatasetPeriodLabel(dataset)} ${dataset.year} (${dataset.fileName})`;
}
