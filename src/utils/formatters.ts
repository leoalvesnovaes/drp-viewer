/**
 * Utilitários para formatação de valores para exibição em pt-BR
 */

/**
 * Formata number como moeda brasileira
 * @example formatCurrency(15342.74) => "R$ 15.342,74"
 * formatCurrency(-10406.11) => "-R$ 10.406,11"
 */
export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";

  const isNegative = value < 0;
  const absValue = Math.abs(value);

  const formatted = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absValue);

  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Formata number como percentual
 * @example formatPercentage(100) => "100,00%"
 * formatPercentage(0.65) => "0,65%"
 * formatPercentage(-37.3) => "-37,30%"
 */
export function formatPercentage(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined) return "—";

  const isNegative = value < 0;
  const absValue = Math.abs(value);

  const formatted = new Intl.NumberFormat("pt-BR", {
    style: "decimal",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(absValue);

  const withPercent = `${formatted}%`;
  return isNegative ? `-${withPercent}` : withPercent;
}

/**
 * Formata number como decimal brasileiro
 * @example formatDecimal(0.33) => "0,33"
 * formatDecimal(160) => "160,00"
 */
export function formatDecimal(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined) return "—";

  return new Intl.NumberFormat("pt-BR", {
    style: "decimal",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Formata valor baseado em seu tipo
 * @example formatValue(15342.74, "currency") => "R$ 15.342,74"
 * formatValue(100, "percentage") => "100,00%"
 * formatValue("Squad A", "string") => "Squad A"
 */
export function formatValue(value: unknown, type: "string" | "number" | "currency" | "percentage"): string {
  if (value === null || value === undefined) return "—";

  switch (type) {
    case "currency":
      return formatCurrency(value as number);
    case "percentage":
      return formatPercentage(value as number);
    case "number":
      return formatDecimal(value as number);
    case "string":
    default:
      return String(value);
  }
}

/**
 * Formata objeto completo para exibição
 * Retorna um Record com os valores já formatados
 */
export function formatRowForDisplay(row: Record<string, unknown>, fieldTypes: Record<string, "string" | "number" | "currency" | "percentage">): Record<string, string> {
  const displayValues: Record<string, string> = {};

  for (const [key, value] of Object.entries(row)) {
    const fieldType = fieldTypes[key] || "string";
    displayValues[key] = formatValue(value, fieldType);
  }

  return displayValues;
}
