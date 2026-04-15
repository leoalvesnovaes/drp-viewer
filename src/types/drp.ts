/**
 * Tipos para dados de DRP (Demonstrativo de Resultado Operacional)
 * Mantém separação entre dados brutos (CSV) e normalizados (internos)
 */

/**
 * Interface para linha bruta do CSV
 * Preserva exatamente os nomes originais das colunas (mesmo com encoding corrompido)
 */
export interface DRPRawRow {
  // Squad/Time
  " NOME SQUAD / TIME": string;
  AS: string;
  "INNOVATION STUDIO": string;

  // Pessoal
  PERFIL: string;
  SENIORIDADE: string;
  PROFISSIONAL: string;

  // Alocação
  FTE: string;
  TIPOCICLO: string;

  // Performance Individual
  "IP INDIV": string;

  // Horas
  "HORAS DESENV": string;
  "HORAS CONCLUD": string;
  "HORAS éTEIS": string;
  "HORAS REAL": string;
  HORAS: string;

  // Remuneração (duplicada no CSV)
  "REMUNERA€ÇO": string;
  "REMUNERA€ÇO.1": string;

  // Custos
  "CUSTO HORA UNITµRIO": string;
  "CUSTO HORA TOTAL": string;
  RATECARD: string;

  // Receita
  "RECEITA BRUTA": string;

  // Impostos (PIS)
  PIS: string;
  VALORPIS: string;

  // Impostos (COFINS)
  COFINS: string;
  VALORCOFINS: string;

  // Impostos (INSS)
  INSS: string;
  VALORINSS: string;

  // Impostos (ISSQN)
  ISSQN: string;
  VALORISSQN: string;

  // Totalizações
  VALORTOTALDEIMPOSTOS: string;
  RECEITALIQUIDATOTAL: string;
  VALORTOTALDERENDABRUTAREAL: string;
  VALORTOTALDERENDALIQUIDAREAL: string;
  VALORTOTALRESULTADOBRUTO: string;
  RESULTADOBRUTODAPROPOSTA: string;

  // Margens
  MARGEMBRUTA: string;
  MARGEMBRUTAREAL: string;
}

/**
 * Interface para linha normalizada
 * Usa nomes internos padronizados e valores já parseados/convertidos
 * Mantém também os valores brutos originais para auditoria
 */
export interface DRPNormalizedRow {
  // ===== Identificadores e Referências Originais =====
  _rawValues: Record<string, string>; // Backup dos valores brutos do CSV

  // ===== Squad/Time =====
  nomeSquadTime: string;
  as: string;
  innovationStudio: string;

  // ===== Pessoal =====
  perfil: string;
  senioridade: string;
  profissional: string;

  // ===== Alocação =====
  fte: number | null;
  tipoCiclo: string;

  // ===== Performance =====
  ipIndiv: number | null;

  // ===== Horas =====
  horasDesenv: number | null;
  horasConclud: number | null;
  horasUteis: number | null;
  horasReal: number | null;
  horas: number | null;

  // ===== Remuneração =====
  remuneracao1: number | null;
  remuneracao2: number | null;

  // ===== Custos =====
  custoHoraUnitario: number | null;
  custoHoraTotal: number | null;
  ratecard: number | null;

  // ===== Receita =====
  receitaBruta: number | null;

  // ===== Impostos (PIS) =====
  pisPercentual: number | null;
  valorPis: number | null;

  // ===== Impostos (COFINS) =====
  cofinsPercentual: number | null;
  valorCofins: number | null;

  // ===== Impostos (INSS) =====
  inssPercentual: number | null;
  valorInss: number | null;

  // ===== Impostos (ISSQN) =====
  issqnPercentual: number | null;
  valorIssqn: number | null;

  // ===== Totalizações =====
  valorTotalImpostos: number | null;
  receitaLiquidaTotal: number | null;
  valorTotalRendaBrutaReal: number | null;
  valorTotalRendaLiquidaReal: number | null;
  valorTotalResultadoBruto: number | null;
  resultadoBrutoProposta: number | null;

  // ===== Margens =====
  margemBruta: number | null;
  margemBrutaReal: number | null;
}

/**
 * Interface para dados processados da tabela
 * Combina valores normalizados com rótulos amigáveis para exibição
 */
export interface DRPDisplayRow extends DRPNormalizedRow {
  _displayValues: Record<string, string>; // Valores formatados para exibição pt-BR
}

/**
 * Interface para resultado de parsing do CSV
 */
export interface DRPParseResult {
  success: boolean;
  fileName: string;
  totalRecords: number;
  totalColumns: number;
  data: DRPDisplayRow[];
  error?: string;
}

/**
 * Interface para resumo dos dados
 */
export interface DRPSummary {
  fileName: string;
  totalRecords: number;
  totalColumns: number;
  uniqueProfessionals: number;
  uniqueSquads: Set<string>;
  uniqueAS: Set<string>;
  uniqueInnovationStudios: Set<string>;
}
