/**
 * ============================================================================
 * MAPEAMENTO DE COLUNAS DRP - METADATA EXPLÍCITA
 * ============================================================================
 * 
 * Este arquivo define o mapeamento entre:
 * - Colunas bruta do CSV (com encoding corrompido preservado)
 * - Nomes normalizados internos
 * - Tipos de conversão/parsing
 * - Labels amigáveis para UI
 * 
 * PRINCÍPIOS:
 * 1. Preserva originalLabel exatamente como vem no CSV (inclusive encoding ruim)
 * 2. Usa normalizedKey como chave interna (camelCase, ASCII)
 * 3. Define conversionType explicitamente para cada campo
 * 4. Não toma decisões implícitas sobre significado de negócio
 * 5. Mantém rastreabilidade completa para auditoria
 */

/**
 * Tipo que define a descrição completa de uma coluna com toda rastreabilidade
 */
export interface DRPColumnDefinition {
  /** Ordem da coluna original (1-36) */
  readonly columnIndex: number;
  
  /** Nome exatamente como aparece no CSV (preserva encoding) */
  readonly originalLabel: string;
  
  /** Nome normalizado usado internamente (camelCase, ASCII) */
  readonly normalizedKey: keyof import("../types/drp").DRPNormalizedRow;
  
  /** Tipo de conversão/parsing a aplicar */
  readonly conversionType: "text" | "currency" | "percentage" | "decimal";
  
  /** Label amigável para exibição em pt-BR */
  readonly displayLabel: string;
  
  /** Descrição do significado do campo (para documentação/manutenção) */
  readonly description: string;
  
  /** Categoria/agrupamento lógico do campo */
  readonly category: 
    | "squad"
    | "pessoal"
    | "alocacao"
    | "performance"
    | "horas"
    | "remuneracao"
    | "custos"
    | "receita"
    | "imposto-pis"
    | "imposto-cofins"
    | "imposto-inss"
    | "imposto-issqn"
    | "totalizacao"
    | "margem";
}

/**
 * Array definitivo com metadata de TODAS as 36 colunas do CSV
 * Ordem exatamente como no CSV original
 */
export const DRP_COLUMN_DEFINITIONS: readonly DRPColumnDefinition[] = [
  // SQUAD/TIME (3 colunas)
  {
    columnIndex: 1,
    originalLabel: " NOME SQUAD / TIME",
    normalizedKey: "nomeSquadTime",
    conversionType: "text",
    displayLabel: "Squad / Time",
    description: "Nome do squad ou time ao qual o profissional está alocado",
    category: "squad",
  },
  {
    columnIndex: 2,
    originalLabel: "AS",
    normalizedKey: "as",
    conversionType: "text",
    displayLabel: "AS (Account/Sector)",
    description: "Identificação da Account ou Sector",
    category: "squad",
  },
  {
    columnIndex: 3,
    originalLabel: "INNOVATION STUDIO",
    normalizedKey: "innovationStudio",
    conversionType: "text",
    displayLabel: "Innovation Studio",
    description: "Studio de inovação ou departamento especializado",
    category: "squad",
  },

  // PESSOAL (3 colunas)
  {
    columnIndex: 4,
    originalLabel: "PERFIL",
    normalizedKey: "perfil",
    conversionType: "text",
    displayLabel: "Perfil",
    description: "Perfil profissional (Dev, PM, Designer, etc)",
    category: "pessoal",
  },
  {
    columnIndex: 5,
    originalLabel: "SENIORIDADE",
    normalizedKey: "senioridade",
    conversionType: "text",
    displayLabel: "Senioridade",
    description: "Nível de senioridade (Junior, Pleno, Senior, etc)",
    category: "pessoal",
  },
  {
    columnIndex: 6,
    originalLabel: "PROFISSIONAL",
    normalizedKey: "profissional",
    conversionType: "text",
    displayLabel: "Profissional",
    description: "Nome ou ID do profissional",
    category: "pessoal",
  },

  // ALOCAÇÃO (2 colunas)
  {
    columnIndex: 7,
    originalLabel: "FTE",
    normalizedKey: "fte",
    conversionType: "decimal",
    displayLabel: "FTE",
    description: "Full-Time Equivalent - fração de tempo dedicado (0-1 ou percentual)",
    category: "alocacao",
  },
  {
    columnIndex: 8,
    originalLabel: "TIPOCICLO",
    normalizedKey: "tipoCiclo",
    conversionType: "text",
    displayLabel: "Tipo Ciclo",
    description: "Tipo de ciclo de trabalho ou sprint",
    category: "alocacao",
  },

  // PERFORMANCE (1 coluna)
  {
    columnIndex: 9,
    originalLabel: "IP INDIV",
    normalizedKey: "ipIndiv",
    conversionType: "percentage",
    displayLabel: "IP Individual",
    description: "Índice de Performance Individual (percentual)",
    category: "performance",
  },

  // HORAS (5 colunas)
  {
    columnIndex: 10,
    originalLabel: "HORAS DESENV",
    normalizedKey: "horasDesenv",
    conversionType: "decimal",
    displayLabel: "Horas Desenvolvimento",
    description: "Horas alocadas para desenvolvimento",
    category: "horas",
  },
  {
    columnIndex: 11,
    originalLabel: "HORAS CONCLUD",
    normalizedKey: "horasConclud",
    conversionType: "decimal",
    displayLabel: "Horas Concluídas",
    description: "Horas efetivamente concluídas",
    category: "horas",
  },
  {
    columnIndex: 12,
    originalLabel: "HORAS éTEIS",
    normalizedKey: "horasUteis",
    conversionType: "decimal",
    displayLabel: "Horas Úteis",
    description: "Horas úteis trabalhadas (nome original tem encoding: éTEIS)",
    category: "horas",
  },
  {
    columnIndex: 13,
    originalLabel: "HORAS REAL",
    normalizedKey: "horasReal",
    conversionType: "decimal",
    displayLabel: "Horas Real",
    description: "Horas efetivamente registradas",
    category: "horas",
  },
  {
    columnIndex: 14,
    originalLabel: "HORAS",
    normalizedKey: "horas",
    conversionType: "decimal",
    displayLabel: "Horas",
    description: "Total de horas (pode ser agregado ou distinto)",
    category: "horas",
  },

  // REMUNERAÇÃO (2 colunas com encoding corrompido - AMBAS PRESERVADAS)
  {
    columnIndex: 15,
    originalLabel: "REMUNERA€ÇO",
    normalizedKey: "remuneracao1",
    conversionType: "currency",
    displayLabel: "Remuneração 1",
    description: "Primeira coluna de remuneração (nome original com encoding: REMUNERA€ÇO)",
    category: "remuneracao",
  },
  {
    columnIndex: 16,
    originalLabel: "REMUNERA€ÇO.1",
    normalizedKey: "remuneracao2",
    conversionType: "currency",
    displayLabel: "Remuneração 2",
    description: "Segunda coluna de remuneração (nome original com encoding: REMUNERA€ÇO.1) - significado diferenciado não foi especificado no req",
    category: "remuneracao",
  },

  // CUSTOS (3 colunas)
  {
    columnIndex: 17,
    originalLabel: "CUSTO HORA UNITµRIO",
    normalizedKey: "custoHoraUnitario",
    conversionType: "currency",
    displayLabel: "Custo/Hora Unitário",
    description: "Custo por hora unitário (nome original tem encoding: UNITµRIO)",
    category: "custos",
  },
  {
    columnIndex: 18,
    originalLabel: "CUSTO HORA TOTAL",
    normalizedKey: "custoHoraTotal",
    conversionType: "currency",
    displayLabel: "Custo/Hora Total",
    description: "Custo total de horas",
    category: "custos",
  },
  {
    columnIndex: 19,
    originalLabel: "RATECARD",
    normalizedKey: "ratecard",
    conversionType: "currency",
    displayLabel: "Ratecard",
    description: "Taxa / valor de mercado (ratecard)",
    category: "custos",
  },

  // RECEITA (1 coluna)
  {
    columnIndex: 20,
    originalLabel: "RECEITA BRUTA",
    normalizedKey: "receitaBruta",
    conversionType: "currency",
    displayLabel: "Receita Bruta",
    description: "Receita bruta sem descontos de impostos",
    category: "receita",
  },

  // IMPOSTOS - PIS (2 colunas)
  {
    columnIndex: 21,
    originalLabel: "PIS",
    normalizedKey: "pisPercentual",
    conversionType: "percentage",
    displayLabel: "PIS %",
    description: "Alíquota de Programa de Integração Social (percentual)",
    category: "imposto-pis",
  },
  {
    columnIndex: 22,
    originalLabel: "VALORPIS",
    normalizedKey: "valorPis",
    conversionType: "currency",
    displayLabel: "Valor PIS",
    description: "Valor de PIS em reais",
    category: "imposto-pis",
  },

  // IMPOSTOS - COFINS (2 colunas)
  {
    columnIndex: 23,
    originalLabel: "COFINS",
    normalizedKey: "cofinsPercentual",
    conversionType: "percentage",
    displayLabel: "COFINS %",
    description: "Alíquota de COFINS (percentual)",
    category: "imposto-cofins",
  },
  {
    columnIndex: 24,
    originalLabel: "VALORCOFINS",
    normalizedKey: "valorCofins",
    conversionType: "currency",
    displayLabel: "Valor COFINS",
    description: "Valor de COFINS em reais",
    category: "imposto-cofins",
  },

  // IMPOSTOS - INSS (2 colunas)
  {
    columnIndex: 25,
    originalLabel: "INSS",
    normalizedKey: "inssPercentual",
    conversionType: "percentage",
    displayLabel: "INSS %",
    description: "Alíquota de INSS (percentual)",
    category: "imposto-inss",
  },
  {
    columnIndex: 26,
    originalLabel: "VALORINSS",
    normalizedKey: "valorInss",
    conversionType: "currency",
    displayLabel: "Valor INSS",
    description: "Valor de INSS em reais",
    category: "imposto-inss",
  },

  // IMPOSTOS - ISSQN (2 colunas)
  {
    columnIndex: 27,
    originalLabel: "ISSQN",
    normalizedKey: "issqnPercentual",
    conversionType: "percentage",
    displayLabel: "ISSQN %",
    description: "Alíquota de ISSQN/ISS (percentual)",
    category: "imposto-issqn",
  },
  {
    columnIndex: 28,
    originalLabel: "VALORISSQN",
    normalizedKey: "valorIssqn",
    conversionType: "currency",
    displayLabel: "Valor ISSQN",
    description: "Valor de ISSQN em reais",
    category: "imposto-issqn",
  },

  // TOTALIZAÇÕES (6 colunas)
  {
    columnIndex: 29,
    originalLabel: "VALORTOTALDEIMPOSTOS",
    normalizedKey: "valorTotalImpostos",
    conversionType: "currency",
    displayLabel: "Valor Total Impostos",
    description: "Soma de todos os impostos (PIS + COFINS + INSS + ISSQN)",
    category: "totalizacao",
  },
  {
    columnIndex: 30,
    originalLabel: "RECEITALIQUIDATOTAL",
    normalizedKey: "receitaLiquidaTotal",
    conversionType: "currency",
    displayLabel: "Receita Líquida Total",
    description: "Receita bruta menos todos os impostos",
    category: "totalizacao",
  },
  {
    columnIndex: 31,
    originalLabel: "VALORTOTALDERENDABRUTAREAL",
    normalizedKey: "valorTotalRendaBrutaReal",
    conversionType: "currency",
    displayLabel: "Valor Total Renda Bruta Real",
    description: "Renda bruta real com ajustes",
    category: "totalizacao",
  },
  {
    columnIndex: 32,
    originalLabel: "VALORTOTALDERENDALIQUIDAREAL",
    normalizedKey: "valorTotalRendaLiquidaReal",
    conversionType: "currency",
    displayLabel: "Valor Total Renda Líquida Real",
    description: "Renda líquida real com ajustes",
    category: "totalizacao",
  },
  {
    columnIndex: 33,
    originalLabel: "VALORTOTALRESULTADOBRUTO",
    normalizedKey: "valorTotalResultadoBruto",
    conversionType: "currency",
    displayLabel: "Valor Total Resultado Bruto",
    description: "Resultado bruto da operação",
    category: "totalizacao",
  },
  {
    columnIndex: 34,
    originalLabel: "RESULTADOBRUTODAPROPOSTA",
    normalizedKey: "resultadoBrutoProposta",
    conversionType: "currency",
    displayLabel: "Resultado Bruto Proposta",
    description: "Resultado bruto específico da proposta",
    category: "totalizacao",
  },

  // MARGENS (2 colunas)
  {
    columnIndex: 35,
    originalLabel: "MARGEMBRUTA",
    normalizedKey: "margemBruta",
    conversionType: "percentage",
    displayLabel: "Margem Bruta",
    description: "Percentual de margem bruta",
    category: "margem",
  },
  {
    columnIndex: 36,
    originalLabel: "MARGEMBRUTAREAL",
    normalizedKey: "margemBrutaReal",
    conversionType: "percentage",
    displayLabel: "Margem Bruta Real",
    description: "Percentual de margem bruta com valores reais",
    category: "margem",
  },
] as const;

/**
 * Array de aliases para novos nomes simplificados sem caracteres especiais
 * Estes apontam para as mesmas normalizedKeys dos nomes antigos
 * Permite compatibilidade com CSVs renomeados manualmente
 * 
 * NOVOS NOMES (sem encoding corrompido, sem acentos):
 * - "HORAS UTEIS" → horasUteis (antigo: "HORAS éTEIS")
 * - "REMUNERACAO1" → remuneracao1 (antigo: "REMUNERA€ÇO")
 * - "REMUNERACAO2" → remuneracao2 (antigo: "REMUNERA€ÇO.1")
 * - "CUSTOHORAUNITARIO" → custoHoraUnitario (antigo: "CUSTO HORA UNITµRIO")
 */
export const DRP_COLUMN_ALIASES: readonly { originalLabel: string; normalizedKey: keyof import("../types/drp").DRPNormalizedRow }[] = [
  {
    originalLabel: "NOME SQUAD / TIME",
    normalizedKey: "nomeSquadTime",
  },
  {
    originalLabel: "HORAS UTEIS",
    normalizedKey: "horasUteis",
  },
  {
    originalLabel: "REMUNERACAO1",
    normalizedKey: "remuneracao1",
  },
  {
    originalLabel: "REMUNERACAO2",
    normalizedKey: "remuneracao2",
  },
  {
    originalLabel: "CUSTOHORAUNITARIO",
    normalizedKey: "custoHoraUnitario",
  },
] as const;

/**
 * Mapa rápido: originalLabel → normalizedKey
 * INCLUI ALIASES de nomes novos simplificados
 * Gerado a partir de DRP_COLUMN_DEFINITIONS + DRP_COLUMN_ALIASES para evitar duplicação
 */
export const DRP_COLUMN_MAPPING = (() => {
  const map = DRP_COLUMN_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.originalLabel] = def.normalizedKey;
      return acc;
    },
    {} as Record<string, keyof import("../types/drp").DRPNormalizedRow>
  );
  
  // Adiciona aliases dos novos nomes simplificados
  DRP_COLUMN_ALIASES.forEach((alias) => {
    map[alias.originalLabel] = alias.normalizedKey;
  });
  
  return map;
})();

/**
 * Gera mapa de nomes normalizados para labels amigáveis a partir de DRP_COLUMN_DEFINITIONS
 * Garante sincronização automática e evita duplicação
 */
export const DRP_FIELD_LABELS: Record<string, string> = (() => {
  const labels: Record<string, string> = {
    _rawValues: "Valores Brutos (backup)",
    _displayValues: "Valores para Exibição (formatados)",
  };
  
  DRP_COLUMN_DEFINITIONS.forEach((def) => {
    labels[def.normalizedKey as string] = def.displayLabel;
  });
  
  return labels;
})();

/**
 * Gera mapa de tipos de campos para formatação na exibição
 * Garante sincronização automática a partir de DRP_COLUMN_DEFINITIONS
 */
export const DRP_FIELD_TYPE: Record<string, "string" | "number" | "currency" | "percentage"> = (() => {
  const types: Record<string, "string" | "number" | "currency" | "percentage"> = {
    _rawValues: "string",
    _displayValues: "string",
  };
  
  DRP_COLUMN_DEFINITIONS.forEach((def) => {
    types[def.normalizedKey as string] = (def.conversionType === "text" ? "string" : def.conversionType) as
      | "string"
      | "number"
      | "currency"
      | "percentage";
  });
  
  return types;
})();

/**
 * Gera mapa de conversão: normalizedKey → conversionType
 * Útil para routing de parsing
 */
export const DRP_CONVERSION_TYPE: Record<string, "text" | "currency" | "percentage" | "decimal"> = (() => {
  const types: Record<string, "text" | "currency" | "percentage" | "decimal"> = {};
  
  DRP_COLUMN_DEFINITIONS.forEach((def) => {
    types[def.normalizedKey as string] = def.conversionType;
  });
  
  return types;
})();

/**
 * Gera mapa de agrupamentos por categoria
 * Útil para organizar UI/relatórios futuros
 */
export const DRP_FIELDS_BY_CATEGORY = DRP_COLUMN_DEFINITIONS.reduce(
  (acc, def) => {
    if (!acc[def.category]) {
      acc[def.category] = [];
    }
    acc[def.category].push(def.normalizedKey);
    return acc;
  },
  {} as Record<
    DRPColumnDefinition["category"],
    (keyof import("../types/drp").DRPNormalizedRow)[]
  >
);

/**
 * ============================================================================
 * UTILITÁRIOS AUXILIARES PARA FUTURAS EVOLUÇÕES
 * ============================================================================
 */

/**
 * Localiza definição de coluna pelo normalizedKey
 * @example getColumnDef("nomeSquadTime") => { originalLabel, displayLabel, ... }
 */
export function getColumnDef(normalizedKey: keyof import("../types/drp").DRPNormalizedRow): DRPColumnDefinition | undefined {
  return DRP_COLUMN_DEFINITIONS.find((def) => def.normalizedKey === normalizedKey);
}

/**
 * Localiza definição de coluna pelo originalLabel (exato, com encoding)
 * @example getColumnDefByOriginal(" NOME SQUAD / TIME") => { ... }
 */
export function getColumnDefByOriginal(originalLabel: string): DRPColumnDefinition | undefined {
  return DRP_COLUMN_DEFINITIONS.find((def) => def.originalLabel === originalLabel);
}

/**
 * Retorna lista de colunas por categoria
 * @example getFieldsByCategory("custos") => ["custoHoraUnitario", "custoHoraTotal", "ratecard"]
 */
export function getFieldsByCategory(category: DRPColumnDefinition["category"]): (keyof import("../types/drp").DRPNormalizedRow)[] {
  return DRP_FIELDS_BY_CATEGORY[category] || [];
}

/**
 * Retorna todas as categorias disponíveis
 */
export function getAllCategories(): DRPColumnDefinition["category"][] {
  return Array.from(new Set(DRP_COLUMN_DEFINITIONS.map((def) => def.category)));
}

/**
 * Verifica se um campo é do tipo moeda
 */
export function isCurrencyField(normalizedKey: keyof import("../types/drp").DRPNormalizedRow): boolean {
  return DRP_FIELD_TYPE[normalizedKey] === "currency";
}

/**
 * Verifica se um campo é do tipo percentual
 */
export function isPercentageField(normalizedKey: keyof import("../types/drp").DRPNormalizedRow): boolean {
  return DRP_FIELD_TYPE[normalizedKey] === "percentage";
}

/**
 * Verifica se um campo é do tipo número
 */
export function isNumberField(normalizedKey: keyof import("../types/drp").DRPNormalizedRow): boolean {
  return DRP_FIELD_TYPE[normalizedKey] === "number";
}

/**
 * Retorna lista de colunas que são campos de filtro (valores únicos que vale a pena)
 * Útil para construir UI de filtros futuros
 */
export function getFilterableFields(): (keyof import("../types/drp").DRPNormalizedRow)[] {
  return ["nomeSquadTime", "as", "innovationStudio", "perfil", "senioridade", "tipoCiclo"] as const;
}

/**
 * Retorna lista de colunas financeiras/numéricas para cards/totalizações
 * Útil para agrupamentos e cálculos futuros
 */
export function getFinancialFields(): (keyof import("../types/drp").DRPNormalizedRow)[] {
  const financially = new Set<keyof import("../types/drp").DRPNormalizedRow>();
  
  DRP_COLUMN_DEFINITIONS.forEach((def) => {
    if (def.conversionType === "currency" || def.conversionType === "decimal") {
      financially.add(def.normalizedKey);
    }
  });
  
  return Array.from(financially);
}

/**
 * Mapa reverso: originalLabel → normalizedKey
 * INCLUI ALIASES
 * Gerado a partir de DRP_COLUMN_DEFINITIONS + DRP_COLUMN_ALIASES para auditoria/debug
 */
export const DRP_ORIGINAL_TO_NORMALIZED = (() => {
  const map = DRP_COLUMN_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.originalLabel] = def.normalizedKey;
      return acc;
    },
    {} as Record<string, keyof import("../types/drp").DRPNormalizedRow>
  );
  
  // Adiciona aliases dos novos nomes simplificados
  DRP_COLUMN_ALIASES.forEach((alias) => {
    map[alias.originalLabel] = alias.normalizedKey;
  });
  
  return map;
})();
