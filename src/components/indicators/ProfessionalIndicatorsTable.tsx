import { useMemo, useState } from "react";
import {
  KPI_DEFINITIONS,
  type KpisByProfessional,
} from "../../utils/kpiCalculations";
import {
  getIndicatorTableAriaSort,
  getIndicatorTableSortIcon,
  getNextIndicatorTableSortState,
  LABEL_COLUMN_ID,
  sortIndicatorTableRows,
  type IndicatorTableSortState,
} from "../../utils/indicatorTableSorting";
import { getMarginStatus, isMarginMetric } from "../../utils/marginStatus";
import "./ASIndicatorsTable.css";

interface ProfessionalIndicatorsTableProps {
  rows: KpisByProfessional[];
}

export function ProfessionalIndicatorsTable({
  rows,
}: ProfessionalIndicatorsTableProps) {
  const [sortState, setSortState] = useState<IndicatorTableSortState | null>(
    null
  );

  const rowsWithMaps = useMemo(
    () =>
      rows.map((row) => ({
        ...row,
        kpiMap: new Map(row.kpis.map((kpi) => [kpi.id, kpi])),
      })),
    [rows]
  );

  const sortedRows = useMemo(
    () =>
      sortIndicatorTableRows(rowsWithMaps, sortState, (row) => row.profissional),
    [rowsWithMaps, sortState]
  );

  if (rowsWithMaps.length === 0) {
    return null;
  }

  return (
    <section className="as-indicators-table-section">
      <div className="as-indicators-table-wrapper">
        <table className="as-indicators-table">
          <thead>
            <tr>
              <th
                className="as-table-header-cell as-table-header-sticky"
                scope="col"
                aria-sort={getIndicatorTableAriaSort(sortState, LABEL_COLUMN_ID)}
              >
                <button
                  type="button"
                  className={`as-table-sort-button ${
                    sortState?.columnId === LABEL_COLUMN_ID
                      ? "as-table-sort-button-active"
                      : ""
                  }`}
                  onClick={() =>
                    setSortState((current) =>
                      getNextIndicatorTableSortState(current, LABEL_COLUMN_ID)
                    )
                  }
                >
                  <span>Profissional</span>
                  <span className="as-table-sort-icon" aria-hidden="true">
                    {getIndicatorTableSortIcon(sortState, LABEL_COLUMN_ID)}
                  </span>
                </button>
              </th>
              {KPI_DEFINITIONS.map((definition) => (
                <th
                  key={definition.id}
                  className="as-table-header-cell"
                  scope="col"
                  aria-sort={getIndicatorTableAriaSort(sortState, definition.id)}
                >
                  <button
                    type="button"
                    className={`as-table-sort-button ${
                      sortState?.columnId === definition.id
                        ? "as-table-sort-button-active"
                        : ""
                    }`}
                    onClick={() =>
                      setSortState((current) =>
                        getNextIndicatorTableSortState(current, definition.id)
                      )
                    }
                  >
                    <span>{definition.title}</span>
                    <span className="as-table-sort-icon" aria-hidden="true">
                      {getIndicatorTableSortIcon(sortState, definition.id)}
                    </span>
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row) => (
              <tr key={row.profissional} className="as-table-row">
                <th
                  className="as-table-cell as-table-cell-sticky as-table-as-cell"
                  scope="row"
                >
                  {row.profissional}
                </th>
                {KPI_DEFINITIONS.map((definition) => {
                  const kpi = row.kpiMap.get(definition.id);
                  const marginClass = isMarginMetric(definition.id)
                    ? getMarginStatus(
                        typeof kpi?.value === "number" ? kpi.value : null
                      ).className
                    : "";

                  const alignmentClass =
                    definition.format === "text"
                      ? "as-table-cell-text"
                      : "as-table-cell-number";

                  return (
                    <td
                      key={definition.id}
                      className={`as-table-cell ${alignmentClass} ${marginClass}`.trim()}
                    >
                      {kpi?.formatted || "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
