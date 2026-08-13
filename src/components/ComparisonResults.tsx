import type { UploadedDataset } from "../types/dataset";
import {
  formatComparisonValue,
  maskComparisonRows,
  type ComparisonResultPair,
} from "../utils/comparisonUtils";
import { HIDDEN_FINANCIAL_VALUE } from "../utils/financialKpis";

interface ComparisonResultsProps {
  results: readonly ComparisonResultPair[];
  datasets: readonly UploadedDataset[];
  showFinancialValues: boolean;
  onPairElement?: (index: number, element: HTMLElement | null) => void;
}

function trendLabel(trend: string): string {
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

function displayValue(value: number | string | null, format: string): string {
  if (value === HIDDEN_FINANCIAL_VALUE) {
    return HIDDEN_FINANCIAL_VALUE;
  }

  return formatComparisonValue(value, format as "currency" | "percentage" | "number" | "text");
}

function displayDelta(
  value: number | string | null,
  format: string
): string {
  if (value === HIDDEN_FINANCIAL_VALUE) {
    return HIDDEN_FINANCIAL_VALUE;
  }

  if (format === "percentage" && typeof value === "number") {
    return `${formatComparisonValue(value, "number")} p.p.`;
  }

  return displayValue(value, format);
}

export function ComparisonResults({
  results,
  datasets,
  showFinancialValues,
  onPairElement,
}: ComparisonResultsProps) {
  const datasetsById = new Map(datasets.map((dataset) => [dataset.id, dataset]));

  return (
    <section className="comparison-results" aria-labelledby="comparison-results-heading">
      <div className="comparison-section-heading">
        <div>
          <h3 id="comparison-results-heading">Resultados por par</h3>
          <p>O DRP inteiro de cada arquivo e comparado na ordem confirmada acima.</p>
        </div>
      </div>

      <div className="comparison-results-list">
        {results.map((result) => {
          const baseDataset = datasetsById.get(result.baseDatasetId);
          const comparedDataset = datasetsById.get(result.comparedDatasetId);
          const rows = maskComparisonRows(result.rows, showFinancialValues);

          return (
            <article
              className="comparison-result-pair"
              key={result.index}
              ref={(element) => onPairElement?.(result.index, element)}
              data-comparison-pair={result.index}
            >
              <div className="comparison-result-pair-heading">
                <h4>Par {result.index}</h4>
                <p>
                  <strong>Base:</strong> {baseDataset?.fileName ?? result.baseDatasetId}
                  <span aria-hidden="true"> vs. </span>
                  <strong>Comparado:</strong>{" "}
                  {comparedDataset?.fileName ?? result.comparedDatasetId}
                </p>
              </div>

              <div className="comparison-results-table-wrapper">
                <table className="comparison-results-table">
                  <caption className="comparison-visually-hidden">
                    KPIs comparativos do par {result.index}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">KPI</th>
                      <th scope="col">Base</th>
                      <th scope="col">Comparado</th>
                      <th scope="col">Diferenca</th>
                      <th scope="col">Variacao</th>
                      <th scope="col">Tendencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => {
                      const hidden = row.baseValue === HIDDEN_FINANCIAL_VALUE;
                      return (
                        <tr key={row.id}>
                          <th scope="row">{row.title}</th>
                          <td>{displayValue(row.baseValue, row.format)}</td>
                          <td>{displayValue(row.comparedValue, row.format)}</td>
                          <td>
                            {hidden
                              ? HIDDEN_FINANCIAL_VALUE
                              : displayDelta(row.absoluteDelta, row.format)}
                          </td>
                          <td>{displayValue(row.relativeDelta, "percentage")}</td>
                          <td>{hidden ? HIDDEN_FINANCIAL_VALUE : trendLabel(row.trend)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
