import type {
  KpiCalculationDetails as KpiCalculationDetailsData,
  KpiCalculationMetric,
  KpiValueFormat,
} from "../../utils/kpiCalculations";
import "./KpiCalculationDetails.css";

interface KpiCalculationDetailsProps {
  details?: KpiCalculationDetailsData;
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function formatMetricValue(
  value: KpiCalculationMetric["value"] | undefined,
  format: KpiValueFormat | undefined
): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (typeof value === "string") {
    return value;
  }

  if (Number.isNaN(value)) {
    return "-";
  }

  if (format === "currency") {
    return currencyFormatter.format(value);
  }

  if (format === "percentage") {
    return percentFormatter.format(value / 100);
  }

  return numberFormatter.format(value);
}

function getMetricLabels(details: KpiCalculationDetailsData): string[] {
  const labels: string[] = [];
  const addLabel = (label: string) => {
    if (!labels.includes(label)) {
      labels.push(label);
    }
  };

  details.steps.forEach((step) => {
    step.metrics.forEach((metric) => addLabel(metric.label));
  });
  details.totals?.forEach((metric) => addLabel(metric.label));

  if (labels.length === 0) {
    labels.push(details.resultLabel);
  }

  return labels;
}

function getMetric(
  metrics: KpiCalculationMetric[],
  label: string
): KpiCalculationMetric | undefined {
  return metrics.find((metric) => metric.label === label);
}

function getStepDescription(
  fileName: string | undefined,
  recordCount: number | undefined
): string {
  return [
    fileName,
    typeof recordCount === "number" ? `${recordCount} registros` : "",
  ]
    .filter(Boolean)
    .join(" - ");
}

export function KpiCalculationDetails({
  details,
}: KpiCalculationDetailsProps) {
  if (!details) {
    return null;
  }

  const metricLabels = getMetricLabels(details);
  const gridTemplateColumns = `minmax(10rem, 1.25fr) repeat(${metricLabels.length}, minmax(7.5rem, 1fr))`;
  const minWidth = `${12 + metricLabels.length * 8}rem`;
  const rowStyle = { gridTemplateColumns, minWidth };
  const totalMetrics =
    details.totals && details.totals.length > 0
      ? details.totals
      : [
          {
            label: details.resultLabel,
            value: details.result,
            format: details.resultFormat,
          },
        ];

  return (
    <details
      className="kpi-calculation-details"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <summary>Ver calculo</summary>

      <div className="kpi-calculation-body">
        <div className="kpi-calculation-formula">
          <span>Formula</span>
          <strong>{details.formula}</strong>
        </div>

        <div className="kpi-calculation-table">
          <div
            className="kpi-calculation-row kpi-calculation-header"
            style={rowStyle}
          >
            <span>Origem</span>
            {metricLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>

          {details.steps.map((step) => {
            const description = getStepDescription(
              step.fileName,
              step.recordCount
            );

            return (
              <div
                className="kpi-calculation-row"
                key={step.id}
                style={rowStyle}
              >
                <span>
                  <strong>{step.label}</strong>
                  {description && <small>{description}</small>}
                </span>
                {metricLabels.map((label) => {
                  const metric = getMetric(step.metrics, label);

                  return (
                    <span key={label}>
                      {formatMetricValue(metric?.value, metric?.format)}
                    </span>
                  );
                })}
              </div>
            );
          })}

          <div
            className="kpi-calculation-row kpi-calculation-total"
            style={rowStyle}
          >
            <span>Total usado</span>
            {metricLabels.map((label) => {
              const metric = getMetric(totalMetrics, label);

              return (
                <span key={label}>
                  {formatMetricValue(metric?.value, metric?.format)}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </details>
  );
}
