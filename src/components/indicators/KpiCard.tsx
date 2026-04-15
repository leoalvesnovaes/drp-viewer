import { useMemo } from "react";
import type { KpiValue } from "../../utils/kpiCalculations";
import { isMarginMetric, getMarginStatus } from "../../utils/marginStatus";
import "./KpiCard.css";

interface KpiCardProps {
  kpi: KpiValue;
}

export function KpiCard({ kpi }: KpiCardProps) {
  const marginClass = useMemo(() => {
    if (!isMarginMetric(kpi.id)) {
      return "";
    }
    const status = getMarginStatus(kpi.value as number | null);
    return status.className;
  }, [kpi.id, kpi.value]);

  const classes = ["kpi-card", marginClass].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      <div className="kpi-card-label">{kpi.title}</div>
      <div className="kpi-card-value">{kpi.formatted}</div>
    </div>
  );
}
