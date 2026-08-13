import { useMemo } from "react";
import { isMarginMetric, getMarginStatus } from "../../utils/marginStatus";
import type { KpiCalculationDetails as KpiCalculationDetailsData } from "../../utils/kpiCalculations";
import { KpiCalculationDetails } from "./KpiCalculationDetails";
import "./KpiItem.css";

interface KpiItemProps {
  label: string;
  value: string;
  kpiId?: string;
  rawValue?: number | null;
  calculation?: KpiCalculationDetailsData;
}

export function KpiItem({
  label,
  value,
  kpiId,
  rawValue,
  calculation,
}: KpiItemProps) {
  const marginClass = useMemo(() => {
    if (!kpiId || !isMarginMetric(kpiId)) {
      return "";
    }
    const status = getMarginStatus(rawValue);
    return status.className;
  }, [kpiId, rawValue]);

  const classes = ["kpi-item", marginClass].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      <div className="kpi-item-label">{label}</div>
      <div className="kpi-item-value">{value}</div>
      <KpiCalculationDetails details={calculation} />
    </div>
  );
}
