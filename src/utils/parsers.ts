/**
 * Utilitários para parsing e conversão de valores
 * Padrão brasileiro: moeda usa . para milhares e , para centavos
 */

import { DRP_CONVERSION_TYPE } from "./drpMapping";
import type { DRPNormalizedRow } from "../types/drp";

/**
 * Converte moeda brasileira para number
 * @example
 * parseBrazilianCurrency("R$ 15.342,74") => 15342.74
 * parseBrazilianCurrency("-R$ 10.406,11") => -10406.11
 * parseBrazilianCurrency(" $33.965,29 ") => 33965.29
 * parseBrazilianCurrency("") => null
 * parseBrazilianCurrency("N/A") => null
 */
export function parseBrazilianCurrency(value: string): number | null {
  if (!value || typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed || trimmed === "N/A" || trimmed === "-") return null;

  try {
    // Remove símbolos de moeda e espaços
    let cleaned = trimmed.replace(/[R$]+/g, "").trim();

    // Detecta se é negativo
    const isNegative = cleaned.includes("-");
    cleaned = cleaned.replace(/-/g, "").trim();

    // Padrão brasileiro: . para milhares, , para centavos
    // Substitui . por vazio (remove milhares) e , por . (converte centavos)
    const normalized = cleaned.replace(/\./g, "").replace(/,/g, ".");

    const parsed = parseFloat(normalized);
    if (isNaN(parsed)) return null;

    return isNegative ? -parsed : parsed;
  } catch {
    return null;
  }
}

/**
 * Converte percentual brasileiro para number
 * @example
 * parseBrazilianPercentage("100%") => 100
 * parseBrazilianPercentage("0,65%") => 0.65
 * parseBrazilianPercentage("-37,30%") => -37.3
 * parseBrazilianPercentage("") => null
 */
export function parseBrazilianPercentage(value: string): number | null {
  if (!value || typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed || trimmed === "N/A" || trimmed === "-") return null;

  try {
    // Remove símbolo %
    let cleaned = trimmed.replace(/%/g, "").trim();

    // Detecta se é negativo
    const isNegative = cleaned.includes("-");
    cleaned = cleaned.replace(/-/g, "").trim();

    // Padrão brasileiro: , para vírgula decimal
    const normalized = cleaned.replace(/,/g, ".");

    const parsed = parseFloat(normalized);
    if (isNaN(parsed)) return null;

    return isNegative ? -parsed : parsed;
  } catch {
    return null;
  }
}

/**
 * Converte decimal brasileiro para number
 * @example
 * parseBrazilianDecimal("0,33") => 0.33
 * parseBrazilianDecimal("160") => 160
 * parseBrazilianDecimal("") => null
 */
export function parseBrazilianDecimal(value: string): number | null {
  if (!value || typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed || trimmed === "N/A" || trimmed === "-") return null;

  try {
    // Detecta se é negativo
    const isNegative = trimmed.includes("-");

    // Padrão brasileiro: , para vírgula decimal
    // Mas também pode ter . para milhares, então:
    // Se tem ambos: último , é decimal, . é milhares
    const lastCommaIdx = trimmed.lastIndexOf(",");
    const lastDotIdx = trimmed.lastIndexOf(".");

    let normalized: string;
    if (lastCommaIdx > lastDotIdx) {
      // Retirar . e substituir , por .
      normalized = trimmed.replace(/\./g, "").replace(/,/g, ".");
    } else if (lastDotIdx > lastCommaIdx) {
      // Tem . como decimal (separador americano)
      normalized = trimmed.replace(/,/g, "");
    } else if (lastCommaIdx >= 0) {
      // Só tem ,
      normalized = trimmed.replace(/,/g, ".");
    } else {
      // Nem . nem ,
      normalized = trimmed;
    }

    const parsed = parseFloat(normalized);
    if (isNaN(parsed)) return null;

    return isNegative ? -parsed : parsed;
  } catch {
    return null;
  }
}

/**
 * Detecta tipo de campo baseado em valor string
 * Usa DRP_CONVERSION_TYPE para roteamento explícito
 * Retorna a função apropriada de parsing
 */
export function detectAndParse(
  value: string,
  fieldName: keyof DRPNormalizedRow
): number | string | null {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Importa tipo de conversão esperado
  const conversionType = DRP_CONVERSION_TYPE[fieldName];

  // Conduz parsing conforme tipo
  switch (conversionType) {
    case "text":
      return trimmed;

    case "currency":
      // Tenta parse como moeda brasileira, fallback para decimal
      return parseBrazilianCurrency(trimmed) ?? parseBrazilianDecimal(trimmed);

    case "percentage":
      // Tenta parse como percentual brasileiro, fallback para decimal
      return parseBrazilianPercentage(trimmed) ?? parseBrazilianDecimal(trimmed);

    case "decimal":
      // Parse direto como decimal
      return parseBrazilianDecimal(trimmed);

    default:
      // Fallback: assume text
      return trimmed;
  }
}

/**
 * Valida se um CSV tem as colunas esperadas
 */
export function validateCSVHeaders(headers: string[]): boolean {
  const expectedHeaders = [
    " NOME SQUAD / TIME",
    "AS",
    "INNOVATION STUDIO",
    "PERFIL",
    "SENIORIDADE",
    "PROFISSIONAL",
    "FTE",
    "TIPOCICLO",
    "IP INDIV",
    "HORAS DESENV",
    "HORAS CONCLUD",
    "HORAS éTEIS",
    "HORAS REAL",
    "HORAS",
    "REMUNERA€ÇO",
    "REMUNERA€ÇO.1",
    "CUSTO HORA UNITµRIO",
    "CUSTO HORA TOTAL",
    "RATECARD",
    "RECEITA BRUTA",
    "PIS",
    "VALORPIS",
    "COFINS",
    "VALORCOFINS",
    "INSS",
    "VALORINSS",
    "ISSQN",
    "VALORISSQN",
    "VALORTOTALDEIMPOSTOS",
    "RECEITALIQUIDATOTAL",
    "VALORTOTALDERENDABRUTAREAL",
    "VALORTOTALDERENDALIQUIDAREAL",
    "VALORTOTALRESULTADOBRUTO",
    "RESULTADOBRUTODAPROPOSTA",
    "MARGEMBRUTA",
    "MARGEMBRUTAREAL",
  ];

  return expectedHeaders.every((header) => headers.includes(header));
}
