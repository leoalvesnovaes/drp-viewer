import type { DRPDisplayRow } from "../types/drp";

/**
 * Definição de um KPI com sua configuração de cálculo
 */
export interface KpiDefinition {
  id: string;
  title: string;
  dataKey: keyof DRPDisplayRow;
  aggregationType: "sum" | "average" | "text";
  format: KpiValueFormat;
}

/**
 * Valor calculado de um KPI
 */
export type KpiValueFormat = "currency" | "percentage" | "number" | "text";

export type KpiCalculationKind = "sum" | "average" | "text" | "ratio";

export type KpiMarginMode = "imported" | "calculated";

export interface KpiCalculationOptions {
  marginMode?: KpiMarginMode;
}

export interface KpiCalculationMetric {
  label: string;
  value: number | string | null;
  format: KpiValueFormat;
}

export interface KpiCalculationStep {
  id: string;
  label: string;
  fileName?: string;
  recordCount?: number;
  metrics: KpiCalculationMetric[];
}

export interface KpiCalculationDetails {
  kind: KpiCalculationKind;
  title: string;
  formula: string;
  resultLabel: string;
  result: number | string | null;
  resultFormat: KpiValueFormat;
  steps: KpiCalculationStep[];
  totals?: KpiCalculationMetric[];
}

export interface KpiValue {
  id: string;
  title: string;
  value: number | string | null;
  formatted: string;
  calculation?: KpiCalculationDetails;
}

/**
 * Dados agregados por AS
 */
export interface KpisByAS {
  as: string;
  kpis: KpiValue[];
}

/**
 * Definições dos 20 KPIs solicitados
 * ORDEM: id, title, dataKey (campo normalizado), aggregationType, format
 */
export const KPI_DEFINITIONS: KpiDefinition[] = [
  {
    id: "fte",
    title: "Total de FTE",
    dataKey: "fte",
    aggregationType: "sum",
    format: "number",
  },
  {
    id: "tipociclo",
    title: "Tipo de Ciclo",
    dataKey: "tipoCiclo",
    aggregationType: "text",
    format: "text",
  },
  {
    id: "ipindiv",
    title: "IP Total",
    dataKey: "ipIndiv",
    aggregationType: "sum",
    format: "number",
  },
  {
    id: "horasdesenv",
    title: "Entrega Presumida Ciclo",
    dataKey: "horasDesenv",
    aggregationType: "sum",
    format: "number",
  },
  {
    id: "horasconcluld",
    title: "Entrega Realizada Ciclo",
    dataKey: "horasConclud",
    aggregationType: "sum",
    format: "number",
  },
  {
    id: "horasuteis",
    title: "Total de Horas Úteis",
    dataKey: "horasUteis",
    aggregationType: "sum",
    format: "number",
  },
  {
    id: "horasreal",
    title: "Total de Horas Real",
    dataKey: "horasReal",
    aggregationType: "sum",
    format: "number",
  },
  {
    id: "horas",
    title: "Total de Horas",
    dataKey: "horas",
    aggregationType: "sum",
    format: "number",
  },
  {
    id: "remuneracao1",
    title: "Remuneração Média",
    dataKey: "remuneracao1",
    aggregationType: "average",
    format: "currency",
  },
  {
    id: "remuneracao2",
    title: "Remuneração 2",
    dataKey: "remuneracao2",
    aggregationType: "average",
    format: "currency",
  },
  {
    id: "custohoraunitario",
    title: "Custo Médio",
    dataKey: "custoHoraUnitario",
    aggregationType: "average",
    format: "currency",
  },
  {
    id: "custohoratotal",
    title: "Custo de Pessoal",
    dataKey: "custoHoraTotal",
    aggregationType: "sum",
    format: "currency",
  },
  {
    id: "valortotalimpostos",
    title: "Valor Total de Impostos",
    dataKey: "valorTotalImpostos",
    aggregationType: "sum",
    format: "currency",
  },
  {
    id: "receitaliquidatotal",
    title: "Receita Líquida Total",
    dataKey: "receitaLiquidaTotal",
    aggregationType: "sum",
    format: "currency",
  },
  {
    id: "valortotalrendabrutareal",
    title: "Valor Total de Renda Bruta Real",
    dataKey: "valorTotalRendaBrutaReal",
    aggregationType: "sum",
    format: "currency",
  },
  {
    id: "valortotalrendaliquidareal",
    title: "Valor Total de Renda Líquida Real",
    dataKey: "valorTotalRendaLiquidaReal",
    aggregationType: "sum",
    format: "currency",
  },
  {
    id: "valortotalresultadobruto",
    title: "Valor Total Resultado Bruto",
    dataKey: "valorTotalResultadoBruto",
    aggregationType: "sum",
    format: "currency",
  },
  {
    id: "resultadobrutoproposta",
    title: "Resultado Bruto da Proposta",
    dataKey: "resultadoBrutoProposta",
    aggregationType: "sum",
    format: "currency",
  },
  {
    id: "margembruta",
    title: "Margem Bruta",
    dataKey: "margemBruta",
    aggregationType: "average",
    format: "percentage",
  },
  {
    id: "margembrutatreal",
    title: "Margem Bruta Real",
    dataKey: "margemBrutaReal",
    aggregationType: "average",
    format: "percentage",
  },
];

type MarginKpiId = "margembruta" | "margembrutatreal";

const MARGIN_RATIO_CONFIGS: Record<
  MarginKpiId,
  {
    formula: string;
    numeratorKey: keyof DRPDisplayRow;
    numeratorLabel: string;
    denominatorKey: keyof DRPDisplayRow;
    denominatorLabel: string;
  }
> = {
  margembruta: {
    formula: "(Resultado Bruto da Proposta / Receita Liquida Total) x 100",
    numeratorKey: "resultadoBrutoProposta",
    numeratorLabel: "Resultado Bruto da Proposta",
    denominatorKey: "receitaLiquidaTotal",
    denominatorLabel: "Receita Liquida Total",
  },
  margembrutatreal: {
    formula:
      "(Valor Total Resultado Bruto / Valor Total de Renda Liquida Real) x 100",
    numeratorKey: "valorTotalResultadoBruto",
    numeratorLabel: "Valor Total Resultado Bruto",
    denominatorKey: "valorTotalRendaLiquidaReal",
    denominatorLabel: "Valor Total de Renda Liquida Real",
  },
};

function isMarginKpiId(kpiId: string): kpiId is MarginKpiId {
  return kpiId === "margembruta" || kpiId === "margembrutatreal";
}

/**
 * Agrupa as linhas de dados por AS
 */
export function groupRowsByAS(data: DRPDisplayRow[]): Map<string, DRPDisplayRow[]> {
  const grouped = new Map<string, DRPDisplayRow[]>();

  for (const row of data) {
    const as = row.as || "Sem AS";
    if (!grouped.has(as)) {
      grouped.set(as, []);
    }
    grouped.get(as)!.push(row);
  }

  return grouped;
}

/**
 * Agrupa as linhas de dados por Cargo (perfil)
 */
export function groupRowsByCargo(data: DRPDisplayRow[]): Map<string, DRPDisplayRow[]> {
  const grouped = new Map<string, DRPDisplayRow[]>();

  for (const row of data) {
    const cargo = row.perfil || "Sem Cargo";
    if (!grouped.has(cargo)) {
      grouped.set(cargo, []);
    }
    grouped.get(cargo)!.push(row);
  }

  return grouped;
}

/**
 * Obtém todas as AS únicas dos dados
 */
export function getUniqueAS(data: DRPDisplayRow[]): string[] {
  const asSet = new Set<string>();
  for (const row of data) {
    if (row.as) {
      asSet.add(row.as);
    }
  }
  return Array.from(asSet).sort();
}

/**
 * Calcula um valor numérico para um KPI baseado em uma definição
 */
function calculateNumericKpi(
  values: (number | null)[],
  aggregationType: "sum" | "average"
): number | null {
  const validValues = getValidNumericValues(values);

  if (validValues.length === 0) {
    return null;
  }

  if (aggregationType === "sum") {
    return sumValues(validValues);
  } else if (aggregationType === "average") {
    return sumValues(validValues) / validValues.length;
  }

  return null;
}

/**
 * Extrai valores únicos/predominantes para campos textuais
 */
function getTextKpi(values: (string | null)[]): string | null {
  const validValues = values.filter(
    (v) => v !== null && v !== undefined && v !== ""
  ) as string[];

  if (validValues.length === 0) {
    return null;
  }

  // Se todos os valores são iguais, retorna esse valor
  const unique = new Set(validValues);
  if (unique.size === 1) {
    return validValues[0];
  }

  // Se há múltiplos valores, retorna uma contagem legível
  // Ex: "Tipo A, Tipo B (2 tipos)"
  return `${Array.from(unique).join(", ")} (${unique.size} tipos)`;
}

function getValidNumericValues(values: (number | null)[]): number[] {
  return values.filter(
    (value) =>
      value !== null && value !== undefined && !Number.isNaN(value as number)
  ) as number[];
}

function sumValues(values: number[]): number {
  return values.reduce((acc, value) => acc + value, 0);
}

function getNumericRowValue(
  row: DRPDisplayRow,
  dataKey: keyof DRPDisplayRow
): number | null {
  const value = row[dataKey];
  return typeof value === "number" && !Number.isNaN(value) ? value : null;
}

function sumRowsByKey(
  rows: DRPDisplayRow[],
  dataKey: keyof DRPDisplayRow
): number {
  return rows.reduce((total, row) => {
    const value = getNumericRowValue(row, dataKey);
    return total + (value ?? 0);
  }, 0);
}

function createCalculatedMarginDetails(
  definition: KpiDefinition,
  rows: DRPDisplayRow[],
  result: number | null
): KpiCalculationDetails {
  const config = MARGIN_RATIO_CONFIGS[definition.id as MarginKpiId];
  const numerator = sumRowsByKey(rows, config.numeratorKey);
  const denominator = sumRowsByKey(rows, config.denominatorKey);
  const metrics: KpiCalculationMetric[] = [
    {
      label: "Registros filtrados",
      value: rows.length,
      format: "number",
    },
    {
      label: config.numeratorLabel,
      value: numerator,
      format: "currency",
    },
    {
      label: config.denominatorLabel,
      value: denominator,
      format: "currency",
    },
    {
      label: "Resultado",
      value: result,
      format: "percentage",
    },
  ];

  return {
    kind: "ratio",
    title: definition.title,
    formula: config.formula,
    resultLabel: "Resultado final",
    result,
    resultFormat: "percentage",
    steps: [
      {
        id: `${definition.id}-margem-calculada`,
        label: "Linhas filtradas",
        recordCount: rows.length,
        metrics,
      },
    ],
    totals: metrics,
  };
}

function createImportedMarginCalculationDetails(
  definition: KpiDefinition,
  values: (number | null)[],
  result: number | null
): KpiCalculationDetails {
  const validValues = getValidNumericValues(values);
  const total = sumValues(validValues);
  const ignoredValues = values.length - validValues.length;
  const hasMultipleValues = validValues.length > 1;
  const importedValue = validValues.length > 0 ? total : null;
  const metrics: KpiCalculationMetric[] = [
    {
      label: "Registros filtrados",
      value: values.length,
      format: "number",
    },
    {
      label: "Valores importados",
      value: validValues.length,
      format: "number",
    },
    {
      label: "Valores ignorados",
      value: ignoredValues,
      format: "number",
    },
    {
      label: hasMultipleValues ? "Soma importada" : "Valor importado",
      value: importedValue,
      format: definition.format,
    },
    {
      label: "Resultado",
      value: result,
      format: definition.format,
    },
  ];

  return {
    kind: hasMultipleValues ? "average" : "sum",
    title: definition.title,
    formula: hasMultipleValues
      ? `Media dos valores importados no campo ${definition.title}`
      : `Valor importado do arquivo no campo ${definition.title}`,
    resultLabel: "Resultado final",
    result,
    resultFormat: definition.format,
    steps: [
      {
        id: `${definition.id}-margem-importada`,
        label: "Valor importado",
        recordCount: values.length,
        metrics,
      },
    ],
    totals: metrics,
  };
}

function calculateMarginKpi(
  kpiId: MarginKpiId,
  rows: DRPDisplayRow[]
): number | null {
  const config = MARGIN_RATIO_CONFIGS[kpiId];
  const numerator = sumRowsByKey(rows, config.numeratorKey);
  const denominator = sumRowsByKey(rows, config.denominatorKey);

  return denominator !== 0 ? (numerator / denominator) * 100 : null;
}

function createNumericCalculationDetails(
  definition: KpiDefinition,
  values: (number | null)[],
  result: number | null
): KpiCalculationDetails {
  const validValues = getValidNumericValues(values);
  const total = sumValues(validValues);
  const ignoredValues = values.length - validValues.length;
  const isAverage = definition.aggregationType === "average";

  const metrics: KpiCalculationMetric[] = [
    {
      label: "Registros filtrados",
      value: values.length,
      format: "number",
    },
    {
      label: "Valores validos",
      value: validValues.length,
      format: "number",
    },
    {
      label: "Valores ignorados",
      value: ignoredValues,
      format: "number",
    },
    {
      label: isAverage ? "Soma usada" : "Valor usado",
      value: total,
      format: definition.format,
    },
    {
      label: "Resultado",
      value: result,
      format: definition.format,
    },
  ];

  return {
    kind: definition.aggregationType,
    title: definition.title,
    formula: isAverage
      ? `Soma dos valores validos de ${definition.title} / quantidade de valores validos`
      : `Soma dos valores validos de ${definition.title}`,
    resultLabel: "Resultado final",
    result,
    resultFormat: definition.format,
    steps: [
      {
        id: `${definition.id}-linhas-filtradas`,
        label: "Linhas filtradas",
        recordCount: values.length,
        metrics,
      },
    ],
    totals: metrics,
  };
}

function createTextCalculationDetails(
  definition: KpiDefinition,
  values: (string | null)[],
  result: string | null
): KpiCalculationDetails {
  const validValues = values.filter(
    (value) => value !== null && value !== undefined && value !== ""
  ) as string[];
  const distinctValues = Array.from(new Set(validValues));
  const distinctText = distinctValues.length > 0 ? distinctValues.join(", ") : null;
  const metrics: KpiCalculationMetric[] = [
    {
      label: "Registros filtrados",
      value: values.length,
      format: "number",
    },
    {
      label: "Valores validos",
      value: validValues.length,
      format: "number",
    },
    {
      label: "Valores distintos",
      value: distinctText,
      format: "text",
    },
    {
      label: "Resultado",
      value: result,
      format: "text",
    },
  ];

  return {
    kind: "text",
    title: definition.title,
    formula: `Valores distintos encontrados em ${definition.title}`,
    resultLabel: "Resultado final",
    result,
    resultFormat: "text",
    steps: [
      {
        id: `${definition.id}-linhas-filtradas`,
        label: "Linhas filtradas",
        recordCount: values.length,
        metrics,
      },
    ],
    totals: metrics,
  };
}

/**
 * Formata um valor de KPI de acordo com seu tipo
 */
export function formatKpiValue(value: number | string | null, format: string): string {
  if (value === null || value === undefined) {
    return "—";
  }

  if (typeof value === "string") {
    return value;
  }

  if (isNaN(value as number)) {
    return "—";
  }

  const numValue = value as number;

  if (format === "currency") {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(numValue);
  }

  if (format === "percentage") {
    return new Intl.NumberFormat("pt-BR", {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numValue / 100);
  }

  // number format
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numValue);
}

/**
 * Calcula todos os KPIs para um conjunto de linhas (geralmente uma AS)
 */
export function calculateKpisForRows(
  rows: DRPDisplayRow[],
  options: KpiCalculationOptions = {}
): Map<string, KpiValue> {
  const kpiValues = new Map<string, KpiValue>();
  const marginMode = options.marginMode ?? "imported";

  for (const definition of KPI_DEFINITIONS) {
    let rawValue: number | string | null = null;
    let calculation: KpiCalculationDetails | undefined;

    if (isMarginKpiId(definition.id) && marginMode === "calculated") {
      rawValue = calculateMarginKpi(definition.id, rows);
      calculation = createCalculatedMarginDetails(definition, rows, rawValue);
    } else if (definition.aggregationType === "text") {
      // Para campos textuais
      const values = rows
        .map((row) => {
          const val = row[definition.dataKey];
          return typeof val === "string" ? val : null;
        });
      rawValue = getTextKpi(values as (string | null)[]);
      calculation = createTextCalculationDetails(
        definition,
        values as (string | null)[],
        rawValue
      );
    } else {
      // Para campos numéricos
      const values = rows.map((row) => {
        const val = row[definition.dataKey];
        return typeof val === "number" ? val : null;
      });
      rawValue = calculateNumericKpi(
        values,
        definition.aggregationType
      );
      calculation = isMarginKpiId(definition.id)
        ? createImportedMarginCalculationDetails(definition, values, rawValue)
        : createNumericCalculationDetails(definition, values, rawValue);
    }

    const formatted = formatKpiValue(rawValue, definition.format);

    kpiValues.set(definition.id, {
      id: definition.id,
      title: definition.title,
      value: rawValue,
      formatted,
      calculation,
    });
  }

  return kpiValues;
}

/**
 * Calcula KPIs para todas as AS de um conjunto de dados
 */
export function calculateAllKpis(data: DRPDisplayRow[]): KpisByAS[] {
  if (data.length === 0) {
    return [];
  }

  const grouped = groupRowsByAS(data);
  const results: KpisByAS[] = [];

  for (const [as, rows] of grouped) {
    const kpis = calculateKpisForRows(rows, { marginMode: "calculated" });
    results.push({
      as,
      kpis: Array.from(kpis.values()),
    });
  }

  // Ordena por AS alfabeticamente
  results.sort((a, b) => a.as.localeCompare(b.as));

  return results;
}

/**
 * Dados agregados por Cargo
 */
export interface KpisByCargo {
  cargo: string;
  kpis: KpiValue[];
}

/**
 * Calcula KPIs para todos os Cargos de um conjunto de dados
 */
export function calculateAllKpisByCargo(data: DRPDisplayRow[]): KpisByCargo[] {
  if (data.length === 0) {
    return [];
  }

  const grouped = groupRowsByCargo(data);
  const results: KpisByCargo[] = [];

  for (const [cargo, rows] of grouped) {
    const kpis = calculateKpisForRows(rows, { marginMode: "calculated" });
    results.push({
      cargo,
      kpis: Array.from(kpis.values()),
    });
  }

  // Ordena por Cargo alfabeticamente
  results.sort((a, b) => a.cargo.localeCompare(b.cargo));

  return results;
}

/**
 * Dados agregados por profissional dentro de uma AS
 */
export interface KpisByProfessional {
  profissional: string;
  kpis: KpiValue[];
}

/**
 * Agrupa as linhas por profissional dentro de uma AS
 */
export function groupRowsByProfessional(
  data: DRPDisplayRow[]
): Map<string, DRPDisplayRow[]> {
  const grouped = new Map<string, DRPDisplayRow[]>();

  for (const row of data) {
    const profissional = row.profissional || "Sem Profissional";
    if (!grouped.has(profissional)) {
      grouped.set(profissional, []);
    }
    grouped.get(profissional)!.push(row);
  }

  return grouped;
}

/**
 * Calcula KPIs para todos os profissionais de um conjunto de dados (geralmente uma AS)
 */
export function calculateKpisByProfessional(
  data: DRPDisplayRow[]
): KpisByProfessional[] {
  if (data.length === 0) {
    return [];
  }

  const grouped = groupRowsByProfessional(data);
  const results: KpisByProfessional[] = [];

  for (const [profissional, rows] of grouped) {
    const kpis = calculateKpisForRows(rows);
    results.push({
      profissional,
      kpis: Array.from(kpis.values()),
    });
  }

  // Ordena por nome do profissional
  results.sort((a, b) => a.profissional.localeCompare(b.profissional));

  return results;
}

/**
 * Calcula KPIs consolidados para TODAS as linhas de dados
 * Retorna um objeto único com todos os KPIs agregados
 */
export function calculateConsolidatedKpis(data: DRPDisplayRow[]): KpiValue[] {
  if (data.length === 0) {
    return [];
  }

  const kpis = calculateKpisForRows(data, { marginMode: "calculated" });
  return Array.from(kpis.values());
}
