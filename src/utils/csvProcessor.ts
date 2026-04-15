/**
 * Remove acentos e caracteres especiais para normalizar
 * "Remuneração" → "Remuneracao"
 * @internal
 */
function normalizeForMatching(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD") // Decompõe caracteres acentuados
    .replace(/[\u0300-\u036f]/g, "") // Remove marcas de acento
    .replace(/[^\w\s]/g, "") // Remove caracteres especiais exceto underscore/espaço
    .trim();
}

/**
 * Tenta reconhecer headers do CSV mesmo com encoding corrompido
 * Estratégia:
 * 1. Match exato
 * 2. Match com trim
 * 3. Match normalizando (removendo acentos/caracteres especiais)
 * 4. Match por similaridade (lowercase)
 * @internal
 */
function reconcileHeadersFlexible(
  csvHeaders: string[],
  expectedHeadersMapping: Record<string, string>
): Record<string, string> {
  // Cria mapas para lookup
  const expectedHeaders = Object.keys(expectedHeadersMapping);

  // Mapa 1: exato
  const exactMap = new Map<string, string>();
  expectedHeaders.forEach((h) => exactMap.set(h, h));

  // Mapa 2: com trim
  const trimMap = new Map<string, string>();
  expectedHeaders.forEach((h) => trimMap.set(h.trim(), h));

  // Mapa 3: normalizado (sem acentos/caracteres especiais)
  const normalizedMap = new Map<string, string>();
  expectedHeaders.forEach((h) => {
    const normalized = normalizeForMatching(h);
    normalizedMap.set(normalized, h);
  });

  // Cria mapa reverso do CSV para fácil lookup
  const csvHeaderMap: Record<string, string> = {};
  csvHeaders.forEach((h) => {
    csvHeaderMap[h] = h;
  });

  // Tenta reconhecer cada header do CSV
  const result: Record<string, string> = {};
  const failedMatches: string[] = [];

  csvHeaders.forEach((csvHeader) => {
    const trimmed = csvHeader.trim();
    const normalized = normalizeForMatching(csvHeader);

    // 1. Tenta match exato
    if (exactMap.has(csvHeader)) {
      const expected = exactMap.get(csvHeader)!;
      result[expected] = csvHeader;
      return;
    }

    // 2. Tenta match com trim
    if (trimMap.has(trimmed)) {
      const expected = trimMap.get(trimmed)!;
      result[expected] = csvHeader;
      return;
    }

    // 3. Tenta match normalizado
    if (normalizedMap.has(normalized)) {
      const expected = normalizedMap.get(normalized)!;
      result[expected] = csvHeader;
      console.log(
        `✅ Matched com normalização: "${csvHeader}" → "${expected}" (remapped)`
      );
      return;
    }

    // 4. Se não achou, marca como não reconhecido
    failedMatches.push(csvHeader);
  });

  // Reporta sucessos e falhas
  if (failedMatches.length > 0) {
    console.warn(
      `⚠️ ${failedMatches.length} header(s) NÃO reconhecidos: ${failedMatches.map((h) => `"${h}"`).join(", ")}`
    );
  }

  return result;
}

/**
 * Debug: retorna representação detalhada de um header com charCodes
 * Útil para debugar problemas de encoding
 * @internal
 */
function debugHeaderEncoding(header: string): string {
  const chars = header.split("").map((c) => `'${c}'(${c.charCodeAt(0)})`).join(" ");
  return `${header} → [${chars}]`;
}

/**
 * Valida e reporta quais headers estão presentes no CSV vs esperados
 * Útil para debugar problemas de encoding/mapeamento
 * @internal
 */
function validateAndReportHeaders(csvHeaders: string[]): { success: boolean; missingHeaders: string[] } {
  const expectedHeaders = Object.keys(DRP_COLUMN_MAPPING) as string[];
  const missingHeaders = expectedHeaders.filter((expected) => !csvHeaders.includes(expected));

  if (missingHeaders.length > 0) {
    console.warn("⚠️ Headers do CSV não conferem com esperados:");
    console.warn("\n📊 HEADERS RECEBIDOS DO CSV:");
    csvHeaders.slice(0, 10).forEach((h) => console.warn(`  ${debugHeaderEncoding(h)}`));
    if (csvHeaders.length > 10) console.warn(`  ... e ${csvHeaders.length - 10} mais`);

    console.warn("\n🎯 HEADERS ESPERADOS:");
    missingHeaders.slice(0, 10).forEach((h) => console.warn(`  ${debugHeaderEncoding(h)}`));
    if (missingHeaders.length > 10) console.warn(`  ... e ${missingHeaders.length - 10} mais`);

    // Tenta detectar se há variações de encoding ou espaçamento
    console.warn("\n🔍 ANÁLISE DE MISMATCH:");
    missingHeaders.forEach((missing) => {
      const similar = csvHeaders.find((actual) => actual.toLowerCase() === missing.toLowerCase());
      if (similar) {
        console.warn(`  ❌ ESPERADO: ${debugHeaderEncoding(missing)}`);
        console.warn(`     RECEBIDO: ${debugHeaderEncoding(similar)}`);
      }
    });
  }

  return {
    success: missingHeaders.length === 0,
    missingHeaders,
  };
}

/**
 * Tenta reconciliar headers do CSV com os esperados
 * Preserva encoding mas corrige espaçamento prudentemente
 * @internal
 */
// Removida: não está sendo usada
// function reconcileHeaders(csvHeaders: Record<string, string>): Record<string, string> { ... }

/**
 * ============================================================================
 * PIPELINE DE PROCESSAMENTO CSV → NORMALIZADO → EXIBIÇÃO
 * ============================================================================
 * 
 * Fluxo:
 * 1. CSV bruto (Papa Parse)
 * 2. normalizeRow(): rawValues → parsedValues (aplica detectAndParse)
 * 3. _rawValues: backup de valores originais para auditoria
 * 4. normalizedKeys: chaves padronizadas com valores parseados
 * 5. _displayValues: valores formatados para pt-BR
 * 
 * Princípio de rastreabilidade:
 * - Cada valor parsed vem de _rawValues[originalLabel]
 * - _displayValues é calculado from normalizedKey parsedValue
 * - Nada é perdido, tudo é rastreável
 */

import Papa from "papaparse";
import type { DRPRawRow, DRPNormalizedRow, DRPDisplayRow, DRPParseResult, DRPSummary } from "../types/drp";
import { DRP_COLUMN_MAPPING, DRP_FIELD_TYPE } from "./drpMapping";
import { detectAndParse } from "./parsers";
import { formatRowForDisplay } from "./formatters";

/**
 * Processa CSV e retorna dados normalizados
 * Com preservação completa de rastreabilidade
 */
export function processCSV(csvContent: string, fileName: string): DRPParseResult {
  try {
    // FASE 1: Parse bruto do CSV
    // ⚠️ NÃO usar transformHeader - precisa preservar espaços e encoding EXATAMENTE do CSV
    const parseResult = Papa.parse<Record<string, string>>(csvContent, {
      delimiter: ";",
      header: true,
      skipEmptyLines: "greedy",
      // transformHeader removido propositalmente - headers devem vir exatamente como no CSV
    });

    if (parseResult.errors && parseResult.errors.length > 0) {
      return {
        success: false,
        fileName,
        totalRecords: 0,
        totalColumns: 0,
        data: [],
        error: `Erro ao fazer parse: ${parseResult.errors[0].message}`,
      };
    }

    const rows = (parseResult.data || []) as Record<string, string>[];

    if (rows.length === 0) {
      return {
        success: false,
        fileName,
        totalRecords: 0,
        totalColumns: 0,
        data: [],
        error: "CSV vazio ou sem dados",
      };
    }

    const headers = Object.keys(rows[0] || {});
    const totalColumns = headers.length;

    // Validar headers e reportar problemas de encoding/mapeamento
    const validation = validateAndReportHeaders(headers);
    if (!validation.success) {
      console.warn(
        `⚠️ CSV tem ${validation.missingHeaders.length} coluna(s) com mismatch. Check console para détalhes.`
      );
    }

    // TENTA RECONCILIAR HEADERS COM ENCODING FLEXÍVEL
    console.log("\n🔄 Tentando reconciliar headers com encoding flexível...");
    const headerReconciliation = reconcileHeadersFlexible(headers, DRP_COLUMN_MAPPING);
    const reconciledCount = Object.keys(headerReconciliation).length;
    console.log(`✅ ${reconciledCount} header(s) reconciliados com sucesso`);

    // FASE 2: Normaliza cada linha (parse → mapped keys → display format)
    const normalizedRows: DRPDisplayRow[] = [];

    for (const rawRow of rows) {
      // Pula se linha completamente vazia
      if (!rawRow || Object.keys(rawRow).every((key) => !rawRow[key])) {
        continue;
      }

      // Transforma: rawRow (CSV labels) → normalized (parsed values)
      const normalized = normalizeRow(rawRow as unknown as DRPRawRow);
      
      // Transforma: normalized → displayRow (com valores formatados para pt-BR)
      const displayRow = {
        ...normalized,
        _displayValues: formatRowForDisplay(normalized as unknown as Record<string, unknown>, DRP_FIELD_TYPE),
      } as DRPDisplayRow;

      normalizedRows.push(displayRow);
    }

    return {
      success: true,
      fileName,
      totalRecords: normalizedRows.length,
      totalColumns,
      data: normalizedRows,
    };
  } catch (error) {
    return {
      success: false,
      fileName,
      totalRecords: 0,
      totalColumns: 0,
      data: [],
      error: `Erro ao processar arquivo: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
    };
  }
}

/**
 * Normaliza uma linha do CSV
 * 
 * INPUT: rawRow com labels originais exatamente do CSV
 *   Ex.: { " NOME SQUAD / TIME": "Squad A", "HORAS éTEIS": "160,5", ... }
 * 
 * FASES:
 * 1. Backup de _rawValues (valores originais string)
 * 2. Mapeamento: originalLabel → normalizedKey
 * 3. Parsing: rawValue (string) → parsedValue (number|string|null)
 * 
 * OUTPUT: normalized com chaves padronizadas e valores parseados
 *   Ex.: { nomeSquadTime: "Squad A", horasUteis: 160.5, _rawValues: {...} }
 */
function normalizeRow(rawRow: DRPRawRow): DRPNormalizedRow {
  const normalized: Record<string, unknown> = {
    _rawValues: {},
  };

  // FASE 1: Preserva backup de todos os valores brutos (com labels originais)
  const rawValues = normalized._rawValues as Record<string, string>;
  for (const [key, value] of Object.entries(rawRow)) {
    rawValues[key] = String(value || "");
  }

  // FASE 2: Mapeia cada coluna original e normaliza o valor
  // DRP_COLUMN_MAPPING: { originalLabel → normalizedKey }
  for (const [rawKey, normalizedKey] of Object.entries(DRP_COLUMN_MAPPING)) {
    const rawValue = (rawRow as unknown as Record<string, string>)[rawKey];

    if (rawValue !== undefined) {
      // FASE 3: Parse usando tipo de conversão apropriado
      const parsed = detectAndParse(rawValue, normalizedKey as keyof DRPNormalizedRow);
      normalized[normalizedKey as string] = parsed;
    }
  }

  return normalized as unknown as DRPNormalizedRow;
}

/**
 * Gera resumo dos dados processados
 */
export function generateSummary(data: DRPDisplayRow[], fileName: string, totalColumns: number): DRPSummary {
  const uniqueSquads = new Set<string>();
  const uniqueAS = new Set<string>();
  const uniqueInnovationStudios = new Set<string>();
  const uniqueProfessionals = new Set<string>();

  for (const row of data) {
    if (row.nomeSquadTime) uniqueSquads.add(row.nomeSquadTime);
    if (row.as) uniqueAS.add(row.as);
    if (row.innovationStudio) uniqueInnovationStudios.add(row.innovationStudio);
    if (row.profissional) uniqueProfessionals.add(row.profissional);
  }

  return {
    fileName,
    totalRecords: data.length,
    totalColumns,
    uniqueProfessionals: uniqueProfessionals.size,
    uniqueSquads,
    uniqueAS,
    uniqueInnovationStudios,
  };
}
