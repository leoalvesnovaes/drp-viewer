import type { UploadedDataset } from "../types/dataset";
import {
  formatComparisonValue,
  maskComparisonRows,
  type ComparisonResultPair,
  type ComparisonTrend,
} from "./comparisonUtils";
import { HIDDEN_FINANCIAL_VALUE } from "./financialKpis";

function trendLabel(trend: ComparisonTrend | typeof HIDDEN_FINANCIAL_VALUE): string {
  if (trend === HIDDEN_FINANCIAL_VALUE) {
    return HIDDEN_FINANCIAL_VALUE;
  }

  switch (trend) {
    case "increase":
      return "Aumento";
    case "decrease":
      return "Queda";
    case "stable":
      return "Estabilidade";
    default:
      return "Nao aplicavel";
  }
}

function valueLabel(
  value: number | string | null,
  format: "currency" | "percentage" | "number" | "text"
): string {
  if (value === HIDDEN_FINANCIAL_VALUE) {
    return HIDDEN_FINANCIAL_VALUE;
  }

  return value === null
    ? "Nao disponivel"
    : formatComparisonValue(value, format);
}

function deltaLabel(
  value: number | string | null,
  format: "currency" | "percentage" | "number" | "text"
): string {
  if (value === HIDDEN_FINANCIAL_VALUE) {
    return HIDDEN_FINANCIAL_VALUE;
  }

  if (value === null) {
    return "Nao aplicavel";
  }

  return format === "percentage"
    ? `${formatComparisonValue(value, "number")} p.p.`
    : formatComparisonValue(value, format);
}

export function buildExecutivePrompt(
  results: readonly ComparisonResultPair[],
  datasets: readonly UploadedDataset[],
  showFinancialValues: boolean
): string {
  const datasetsById = new Map(datasets.map((dataset) => [dataset.id, dataset]));
  const sections = results.map((result) => {
    const baseDataset = datasetsById.get(result.baseDatasetId);
    const comparedDataset = datasetsById.get(result.comparedDatasetId);
    const rows = maskComparisonRows(result.rows, showFinancialValues);
    const tableRows = rows.map((row) => {
      const baseValue = valueLabel(row.baseValue, row.format);
      const comparedValue = valueLabel(row.comparedValue, row.format);
      const absoluteDelta = deltaLabel(row.absoluteDelta, row.format);
      const relativeDelta = valueLabel(row.relativeDelta, "percentage");

      return `| ${row.title} | ${baseValue} | ${comparedValue} | ${absoluteDelta} | ${relativeDelta} | ${trendLabel(row.trend)} |`;
    });

    return [
      `## Par ${result.index}`,
      `- Base: ${baseDataset?.fileName ?? result.baseDatasetId}`,
      `- Comparado: ${comparedDataset?.fileName ?? result.comparedDatasetId}`,
      "",
      "| KPI | Valor Base | Valor Comparado | Diferenca | Variacao | Tendencia |",
      "| --- | ---: | ---: | ---: | ---: | --- |",
      ...tableRows,
    ].join("\n");
  });

  return [
    "Voce e um analista senior de operacoes responsavel por preparar um resumo executivo para um gerente.",
    "Analise exclusivamente os dados de comparacao de DRP fornecidos abaixo.",
    "",
    "Regras da analise:",
    "- Os arquivos foram selecionados e ordenados manualmente pelo usuario.",
    "- Cada Par representa somente o arquivo Base e o arquivo Comparado na mesma posicao.",
    "- Nao tente inferir mes, ano, lote ou ciclo a partir do nome dos arquivos.",
    "- Nao invente causas, valores ou conclusoes que nao estejam sustentadas pelos dados.",
    "- Diferenca em p.p. representa pontos percentuais; nao a trate como variacao percentual.",
    "- Aumento ou queda nao significa automaticamente resultado bom ou ruim.",
    "- Valores marcados como Oculto devem permanecer sem inferencia ou estimativa.",
    "",
    "Entregue a resposta em Markdown com esta estrutura:",
    "1. Resumo executivo: de 3 a 5 conclusoes mais importantes.",
    "2. Principais variacoes: destaque os maiores aumentos, quedas e estabilidades relevantes.",
    "3. Analise por par: explique objetivamente o que mudou em cada par.",
    "4. Alertas e limitacoes: registre dados ocultos, valores nao aplicaveis e pontos que exigem verificacao.",
    "5. Recomendacoes gerenciais: proponha proximas acoes praticas somente quando houver evidencia nos dados.",
    "",
    `Quantidade total de pares analisados: ${results.length}`,
    "",
    ...sections,
  ].join("\n");
}
