import Papa from "papaparse";

const INITIAL_ROWS_TO_REMOVE = 3;
const RAW_COLUMNS_TO_REMOVE = ["AI", "S"] as const;
const DECIMAL_COLUMNS = [
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "V",
  "X",
  "Z",
  "AB",
  "AC",
  "AD",
  "AE",
  "AF",
  "AG",
  "AH",
] as const;
const INTEGER_COLUMN = "L" as const;
const EXPECTED_FINAL_HEADERS = [
  "NOME SQUAD / TIME",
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
  "HORAS UTEIS",
  "HORAS REAL",
  "HORAS",
  "REMUNERACAO1",
  "REMUNERACAO2",
  "CUSTOHORAUNITARIO",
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
] as const;
const EXPECTED_FINAL_COLUMN_COUNT = EXPECTED_FINAL_HEADERS.length;
const MAX_LOGGED_STRUCTURE_LINES = 5;
const MAX_LOGGED_CONVERSION_WARNINGS = 5;

export interface RawCsvImportLog {
  level: "info" | "warning" | "error" | "success";
  message: string;
}

interface ConversionWarning {
  lineNumber: number;
  columnLetter: string;
  header: string;
  value: string;
}

interface StructureAdjustment {
  lineNumber: number;
  foundColumns: number;
}

interface RowNormalizationResult {
  rows: string[][];
  extraColumnAdjustments: StructureAdjustment[];
  missingColumnAdjustments: StructureAdjustment[];
  extraColumnsDiscarded: number;
}

interface RawCsvProcessingSummary {
  fileName: string;
  initialRowsRemoved: number;
  removedColumns: string[];
  preservedColumnA: boolean;
  columnsBeforeRemoval: number;
  columnsAfterRemoval: number;
  columnsAfterFinalCut: number;
  extraColumnsDiscarded: number;
  extraColumnAdjustments: StructureAdjustment[];
  missingColumnAdjustments: StructureAdjustment[];
  finalHeader: string[];
  invalidRowsRemoved: number;
  discardedRows: number;
  decimalColumnsConverted: string[];
  integerColumnConverted: string;
  firstColumnsValidationLogs: string[];
  conversionWarnings: ConversionWarning[];
  finalRowCount: number;
}

export interface RawCsvProcessingResult {
  success: boolean;
  treatedCsvContent: string | null;
  logs: RawCsvImportLog[];
  error?: string;
}

function excelLetterToIndex(letter: string): number {
  return (
    letter
      .toUpperCase()
      .split("")
      .reduce((acc, char) => acc * 26 + (char.charCodeAt(0) - 64), 0) - 1
  );
}

function stripBom(value: string): string {
  return value.replace(/^\uFEFF/, "");
}

function countMaxColumns(rows: string[][]): number {
  return Math.max(...rows.map((row) => row.length), 0);
}

export function removeInitialRows(rows: string[][]): string[][] {
  return rows.slice(INITIAL_ROWS_TO_REMOVE);
}

export function removeColumnsByExcelLetter(
  rows: string[][],
  letters: readonly string[]
): { rows: string[][]; removedColumns: string[] } {
  const nextRows = rows.map((row) => [...row]);
  const headerRow = nextRows[0] || [];
  const removedColumns = letters.map((letter) => {
    const header = stripBom(headerRow[excelLetterToIndex(letter)] || "").trim();
    return header ? `${letter} (${header})` : letter;
  });

  [...letters]
    .sort((left, right) => excelLetterToIndex(right) - excelLetterToIndex(left))
    .forEach((letter) => {
      const index = excelLetterToIndex(letter);

      nextRows.forEach((row) => {
        if (index < row.length) {
          row.splice(index, 1);
        }
      });
    });

  return { rows: nextRows, removedColumns };
}

function normalizeRowsToExpectedColumns(
  rows: string[][],
  lineNumbers: number[]
): RowNormalizationResult {
  let extraColumnsDiscarded = 0;
  const extraColumnAdjustments: StructureAdjustment[] = [];
  const missingColumnAdjustments: StructureAdjustment[] = [];

  const normalizedRows = rows.map((row, index) => {
    const nextRow = [...row];
    const lineNumber = lineNumbers[index] ?? index + 1;

    if (nextRow.length > EXPECTED_FINAL_COLUMN_COUNT) {
      extraColumnsDiscarded += nextRow.length - EXPECTED_FINAL_COLUMN_COUNT;
      extraColumnAdjustments.push({
        lineNumber,
        foundColumns: nextRow.length,
      });
    }

    if (nextRow.length < EXPECTED_FINAL_COLUMN_COUNT) {
      missingColumnAdjustments.push({
        lineNumber,
        foundColumns: nextRow.length,
      });
    }

    while (nextRow.length < EXPECTED_FINAL_COLUMN_COUNT) {
      nextRow.push("");
    }

    return nextRow.slice(0, EXPECTED_FINAL_COLUMN_COUNT);
  });

  return {
    rows: normalizedRows,
    extraColumnAdjustments,
    missingColumnAdjustments,
    extraColumnsDiscarded,
  };
}

function applyExpectedHeader(rows: string[][]): string[][] {
  if (rows.length === 0) {
    return [[...EXPECTED_FINAL_HEADERS]];
  }

  const nextRows = rows.map((row) => [...row]);
  nextRows[0] = [...EXPECTED_FINAL_HEADERS];
  return nextRows;
}

function parseFlexibleNumber(value: string): number | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  let cleaned = trimmed
    .replace(/\u00A0/g, " ")
    .replace(/[R$%\s]/g, "")
    .trim();

  if (!cleaned) {
    return null;
  }

  let isNegative = false;

  if (cleaned.startsWith("(") && cleaned.endsWith(")")) {
    isNegative = true;
    cleaned = cleaned.slice(1, -1);
  }

  if (cleaned.includes("-")) {
    isNegative = true;
    cleaned = cleaned.replace(/-/g, "");
  }

  if (!/[0-9]/.test(cleaned)) {
    return null;
  }

  const lastCommaIndex = cleaned.lastIndexOf(",");
  const lastDotIndex = cleaned.lastIndexOf(".");

  let normalized = cleaned;

  if (lastCommaIndex >= 0 && lastDotIndex >= 0) {
    normalized =
      lastCommaIndex > lastDotIndex
        ? cleaned.replace(/\./g, "").replace(/,/g, ".")
        : cleaned.replace(/,/g, "");
  } else if (lastCommaIndex >= 0) {
    normalized = cleaned.replace(/,/g, ".");
  }

  const parsed = Number(normalized);

  if (!Number.isFinite(parsed)) {
    return null;
  }

  return isNegative ? -parsed : parsed;
}

function formatNumberForCsv(value: number, decimalPlaces: number): string {
  return value.toFixed(decimalPlaces).replace(".", ",");
}

export function convertColumnsToNumber(
  rows: string[][],
  letters: readonly string[],
  decimalPlaces: number,
  lineNumbers: number[]
): { rows: string[][]; warnings: ConversionWarning[] } {
  const nextRows = rows.map((row) => [...row]);
  const headerRow = nextRows[0] || [];
  const warnings: ConversionWarning[] = [];

  letters.forEach((letter) => {
    const columnIndex = excelLetterToIndex(letter);

    if (columnIndex >= headerRow.length) {
      throw new Error(
        `A coluna ${letter} não existe após o tratamento do CSV bruto.`
      );
    }

    const header = headerRow[columnIndex] || letter;

    for (let rowIndex = 1; rowIndex < nextRows.length; rowIndex += 1) {
      const row = nextRows[rowIndex];
      const rawValue = String(row[columnIndex] ?? "").trim();

      if (!rawValue) {
        row[columnIndex] = "";
        continue;
      }

      const parsedValue = parseFlexibleNumber(rawValue);

      if (parsedValue === null) {
        row[columnIndex] = "";
        warnings.push({
          lineNumber: lineNumbers[rowIndex] ?? rowIndex + 1,
          columnLetter: letter,
          header,
          value: rawValue,
        });
        continue;
      }

      row[columnIndex] = formatNumberForCsv(parsedValue, decimalPlaces);
    }
  });

  return { rows: nextRows, warnings };
}

function looksLikeNumericAs(value: string): boolean {
  return /^\d+(?:[./-]\d+)*$/.test(value.trim());
}

function looksLikeTextValue(value: string): boolean {
  return /[A-Za-zÀ-ÿ]/u.test(value.trim());
}

function validateFirstColumns(
  rows: string[][],
  lineNumbers: number[]
): { logs: string[]; error?: string } {
  const logs: string[] = [];

  for (let index = 1; index < rows.length && logs.length < 3; index += 1) {
    const row = rows[index];
    const squadValue = String(row[0] ?? "").trim();
    const asValue = String(row[1] ?? "").trim();
    const studioValue = String(row[2] ?? "").trim();

    if (!squadValue && !asValue && !studioValue) {
      continue;
    }

    logs.push(
      `Linha ${lineNumbers[index] ?? index + 1}: NOME SQUAD / TIME="${squadValue || "(vazio)"}", AS="${asValue || "(vazio)"}", INNOVATION STUDIO="${studioValue || "(vazio)"}"`
    );

    if (looksLikeNumericAs(squadValue) && looksLikeTextValue(asValue)) {
      return {
        logs,
        error:
          `Possível desalinhamento detectado na linha ${lineNumbers[index] ?? index + 1}: ` +
          `NOME SQUAD / TIME recebeu "${squadValue}" e AS recebeu "${asValue}".`,
      };
    }
  }

  return { logs };
}

export function removeInvalidRows(
  rows: string[][],
  lineNumbers: number[]
): { rows: string[][]; lineNumbers: number[]; removedRows: number } {
  const validRows = [rows[0] || [...EXPECTED_FINAL_HEADERS]];
  const validLineNumbers = [lineNumbers[0] ?? INITIAL_ROWS_TO_REMOVE + 1];
  let removedRows = 0;

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex];
    const squadValue = String(row[0] ?? "").trim();
    const asValue = String(row[1] ?? "").trim();

    if (!squadValue && !asValue) {
      removedRows += 1;
      continue;
    }

    validRows.push(row);
    validLineNumbers.push(lineNumbers[rowIndex] ?? rowIndex + INITIAL_ROWS_TO_REMOVE + 1);
  }

  return { rows: validRows, lineNumbers: validLineNumbers, removedRows };
}

function addStructureLogs(
  logs: RawCsvImportLog[],
  adjustments: StructureAdjustment[],
  message: string
): void {
  if (adjustments.length === 0) {
    return;
  }

  logs.push({
    level: "warning",
    message: `${adjustments.length} linha(s) ${message}`,
  });

  adjustments.slice(0, MAX_LOGGED_STRUCTURE_LINES).forEach((adjustment) => {
    logs.push({
      level: "warning",
      message: `Linha ${adjustment.lineNumber}: ${adjustment.foundColumns} coluna(s) encontrada(s).`,
    });
  });
}

export function generateImportLogs(
  summary: RawCsvProcessingSummary
): RawCsvImportLog[] {
  const logs: RawCsvImportLog[] = [
    {
      level: "info",
      message: `Arquivo recebido: ${summary.fileName}`,
    },
    {
      level: "info",
      message: `Linhas 1, 2 e 3 removidas: ${summary.initialRowsRemoved}`,
    },
    {
      level: "info",
      message: `Colunas removidas: ${summary.removedColumns.join(", ")}`,
    },
    {
      level: "info",
      message: `Coluna A preservada: ${summary.preservedColumnA ? "sim" : "não"}`,
    },
    {
      level: "info",
      message: `Quantidade de colunas antes da remoção: ${summary.columnsBeforeRemoval}`,
    },
    {
      level: "info",
      message: `Quantidade de colunas depois da remoção: ${summary.columnsAfterRemoval}`,
    },
    {
      level: "info",
      message: `Quantidade de colunas depois do corte final para 36: ${summary.columnsAfterFinalCut}`,
    },
    {
      level: "info",
      message: `Quantidade de colunas extras descartadas: ${summary.extraColumnsDiscarded}`,
    },
    {
      level: "info",
      message: `Cabeçalho esperado aplicado: ${summary.finalHeader.join(", ")}`,
    },
  ];

  summary.firstColumnsValidationLogs.forEach((message) => {
    logs.push({
      level: "info",
      message,
    });
  });

  addStructureLogs(
    logs,
    summary.extraColumnAdjustments,
    "tinham colunas extras e foram cortadas após a 36ª coluna."
  );
  addStructureLogs(
    logs,
    summary.missingColumnAdjustments,
    "tinham menos de 36 colunas e foram completadas com vazio."
  );

  if (summary.conversionWarnings.length > 0) {
    logs.push({
      level: "warning",
      message: `${summary.conversionWarnings.length} valor(es) não puderam ser convertidos e foram mantidos vazios.`,
    });

    summary.conversionWarnings
      .slice(0, MAX_LOGGED_CONVERSION_WARNINGS)
      .forEach((warning) => {
        logs.push({
          level: "warning",
          message: `Linha ${warning.lineNumber}, coluna ${warning.columnLetter} (${warning.header}): "${warning.value}" foi mantido vazio.`,
        });
      });
  }

  logs.push({
    level: "info",
    message: `Quantidade de linhas válidas importadas: ${summary.finalRowCount}`,
  });
  logs.push({
    level: "info",
    message: `Quantidade de linhas descartadas por NOME SQUAD / TIME e AS vazios: ${summary.invalidRowsRemoved}`,
  });
  logs.push({
    level: "info",
    message: `Quantidade total de linhas descartadas no tratamento: ${summary.discardedRows}`,
  });
  logs.push({
    level: "success",
    message: "Tratamento concluído. Iniciando a importação com a lógica padrão da aplicação.",
  });

  return logs;
}

export function processRawCsv(
  csvContent: string,
  fileName: string
): RawCsvProcessingResult {
  const baseLogs: RawCsvImportLog[] = [
    {
      level: "info",
      message: `Arquivo recebido: ${fileName}`,
    },
  ];

  try {
    const parseResult = Papa.parse<string[]>(csvContent, {
      delimiter: ";",
      header: false,
      skipEmptyLines: false,
    });

    if (parseResult.errors.length > 0) {
      const errorMessage = `Erro ao ler CSV bruto: ${parseResult.errors[0].message}`;

      return {
        success: false,
        treatedCsvContent: null,
        logs: [...baseLogs, { level: "error", message: errorMessage }],
        error: errorMessage,
      };
    }

    const parsedRows = (parseResult.data || []).map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? "")) : []
    );
    let lineNumbers = parsedRows.map((_, index) => index + 1);

    if (parsedRows.length <= INITIAL_ROWS_TO_REMOVE) {
      const errorMessage =
        "O CSV bruto não possui linhas suficientes para remover as 3 linhas iniciais e manter dados válidos.";

      return {
        success: false,
        treatedCsvContent: null,
        logs: [...baseLogs, { level: "error", message: errorMessage }],
        error: errorMessage,
      };
    }

    let treatedRows = removeInitialRows(parsedRows);
    lineNumbers = lineNumbers.slice(INITIAL_ROWS_TO_REMOVE);

    if (treatedRows.length < 2) {
      const errorMessage =
        "Após remover as linhas iniciais, o CSV bruto ficou sem linhas suficientes para importação.";

      return {
        success: false,
        treatedCsvContent: null,
        logs: [...baseLogs, { level: "error", message: errorMessage }],
        error: errorMessage,
      };
    }

    treatedRows[0] = [...treatedRows[0]];
    treatedRows[0][0] = stripBom(treatedRows[0][0] || "");

    const columnsBeforeRemoval = countMaxColumns(treatedRows);
    const removedColumnsResult = removeColumnsByExcelLetter(
      treatedRows,
      RAW_COLUMNS_TO_REMOVE
    );
    treatedRows = removedColumnsResult.rows;

    const columnsAfterRemoval = countMaxColumns(treatedRows);
    const normalizationResult = normalizeRowsToExpectedColumns(
      treatedRows,
      lineNumbers
    );
    treatedRows = normalizationResult.rows;
    treatedRows = applyExpectedHeader(treatedRows);

    const invalidRowsResult = removeInvalidRows(treatedRows, lineNumbers);
    treatedRows = invalidRowsResult.rows;
    lineNumbers = invalidRowsResult.lineNumbers;

    const firstColumnsValidation = validateFirstColumns(treatedRows, lineNumbers);

    if (firstColumnsValidation.error) {
      const summary: RawCsvProcessingSummary = {
        fileName,
        initialRowsRemoved: INITIAL_ROWS_TO_REMOVE,
        removedColumns: removedColumnsResult.removedColumns,
        preservedColumnA: true,
        columnsBeforeRemoval,
        columnsAfterRemoval,
        columnsAfterFinalCut: EXPECTED_FINAL_COLUMN_COUNT,
        extraColumnsDiscarded: normalizationResult.extraColumnsDiscarded,
        extraColumnAdjustments: normalizationResult.extraColumnAdjustments,
        missingColumnAdjustments: normalizationResult.missingColumnAdjustments,
        finalHeader: [...EXPECTED_FINAL_HEADERS],
        invalidRowsRemoved: invalidRowsResult.removedRows,
        discardedRows: INITIAL_ROWS_TO_REMOVE + invalidRowsResult.removedRows,
        decimalColumnsConverted: [...DECIMAL_COLUMNS],
        integerColumnConverted: INTEGER_COLUMN,
        firstColumnsValidationLogs: firstColumnsValidation.logs,
        conversionWarnings: [],
        finalRowCount: Math.max(treatedRows.length - 1, 0),
      };

      return {
        success: false,
        treatedCsvContent: null,
        logs: [
          ...generateImportLogs(summary),
          {
            level: "error",
            message: firstColumnsValidation.error,
          },
        ],
        error: firstColumnsValidation.error,
      };
    }

    const decimalConversionResult = convertColumnsToNumber(
      treatedRows,
      DECIMAL_COLUMNS,
      2,
      lineNumbers
    );
    treatedRows = decimalConversionResult.rows;

    const integerConversionResult = convertColumnsToNumber(
      treatedRows,
      [INTEGER_COLUMN],
      0,
      lineNumbers
    );
    treatedRows = integerConversionResult.rows;

    const finalRowCount = Math.max(treatedRows.length - 1, 0);

    if (finalRowCount === 0) {
      const errorMessage =
        "Após os tratamentos, nenhuma linha válida restou para importação.";
      const summary: RawCsvProcessingSummary = {
        fileName,
        initialRowsRemoved: INITIAL_ROWS_TO_REMOVE,
        removedColumns: removedColumnsResult.removedColumns,
        preservedColumnA: true,
        columnsBeforeRemoval,
        columnsAfterRemoval,
        columnsAfterFinalCut: EXPECTED_FINAL_COLUMN_COUNT,
        extraColumnsDiscarded: normalizationResult.extraColumnsDiscarded,
        extraColumnAdjustments: normalizationResult.extraColumnAdjustments,
        missingColumnAdjustments: normalizationResult.missingColumnAdjustments,
        finalHeader: [...EXPECTED_FINAL_HEADERS],
        invalidRowsRemoved: invalidRowsResult.removedRows,
        discardedRows: INITIAL_ROWS_TO_REMOVE + invalidRowsResult.removedRows,
        decimalColumnsConverted: [...DECIMAL_COLUMNS],
        integerColumnConverted: INTEGER_COLUMN,
        firstColumnsValidationLogs: firstColumnsValidation.logs,
        conversionWarnings: [
          ...decimalConversionResult.warnings,
          ...integerConversionResult.warnings,
        ],
        finalRowCount,
      };

      return {
        success: false,
        treatedCsvContent: null,
        logs: [
          ...generateImportLogs(summary),
          { level: "error", message: errorMessage },
        ],
        error: errorMessage,
      };
    }

    const summary: RawCsvProcessingSummary = {
      fileName,
      initialRowsRemoved: INITIAL_ROWS_TO_REMOVE,
      removedColumns: removedColumnsResult.removedColumns,
      preservedColumnA: true,
      columnsBeforeRemoval,
      columnsAfterRemoval,
      columnsAfterFinalCut: EXPECTED_FINAL_COLUMN_COUNT,
      extraColumnsDiscarded: normalizationResult.extraColumnsDiscarded,
      extraColumnAdjustments: normalizationResult.extraColumnAdjustments,
      missingColumnAdjustments: normalizationResult.missingColumnAdjustments,
      finalHeader: [...EXPECTED_FINAL_HEADERS],
      invalidRowsRemoved: invalidRowsResult.removedRows,
      discardedRows: INITIAL_ROWS_TO_REMOVE + invalidRowsResult.removedRows,
      decimalColumnsConverted: [...DECIMAL_COLUMNS],
      integerColumnConverted: INTEGER_COLUMN,
      firstColumnsValidationLogs: firstColumnsValidation.logs,
      conversionWarnings: [
        ...decimalConversionResult.warnings,
        ...integerConversionResult.warnings,
      ],
      finalRowCount,
    };

    return {
      success: true,
      treatedCsvContent: Papa.unparse(treatedRows, {
        delimiter: ";",
        newline: "\r\n",
      }),
      logs: generateImportLogs(summary),
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Erro desconhecido ao tratar o CSV bruto.";

    return {
      success: false,
      treatedCsvContent: null,
      logs: [...baseLogs, { level: "error", message: errorMessage }],
      error: errorMessage,
    };
  }
}
