import type { DRPDisplayRow } from "../types/drp";

/**
 * Definição de um KPI com sua configuração de cálculo
 */
export interface KpiDefinition {
  id: string;
  title: string;
  dataKey: keyof DRPDisplayRow;
  aggregationType: "sum" | "average" | "text";
  format: "currency" | "percentage" | "number" | "text";
}

/**
 * Valor calculado de um KPI
 */
export interface KpiValue {
  id: string;
  title: string;
  value: number | string | null;
  formatted: string;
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
  const validValues = values.filter(
    (v) => v !== null && v !== undefined && !isNaN(v as number)
  ) as number[];

  if (validValues.length === 0) {
    return null;
  }

  if (aggregationType === "sum") {
    return validValues.reduce((acc, val) => acc + val, 0);
  } else if (aggregationType === "average") {
    return validValues.reduce((acc, val) => acc + val, 0) / validValues.length;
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
  rows: DRPDisplayRow[]
): Map<string, KpiValue> {
  const kpiValues = new Map<string, KpiValue>();

  for (const definition of KPI_DEFINITIONS) {
    let rawValue: number | string | null = null;

    if (definition.aggregationType === "text") {
      // Para campos textuais
      const values = rows
        .map((row) => {
          const val = row[definition.dataKey];
          return typeof val === "string" ? val : null;
        });
      rawValue = getTextKpi(values as (string | null)[]);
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
    }

    const formatted = formatKpiValue(rawValue, definition.format);

    kpiValues.set(definition.id, {
      id: definition.id,
      title: definition.title,
      value: rawValue,
      formatted,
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
    const kpis = calculateKpisForRows(rows);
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

  const kpis = calculateKpisForRows(data);
  return Array.from(kpis.values());
}
