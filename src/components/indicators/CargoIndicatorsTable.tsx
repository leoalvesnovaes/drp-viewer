import { useMemo, useState } from "react";
import {
  KPI_DEFINITIONS,
  type KpisByCargo,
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

interface CargoIndicatorsTableProps {
  rows: KpisByCargo[];
  onCargoClick?: (cargo: string) => void;
}

export function CargoIndicatorsTable({
  rows,
  onCargoClick,
}: CargoIndicatorsTableProps) {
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
    () => sortIndicatorTableRows(rowsWithMaps, sortState, (row) => row.cargo),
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
                  <span>Cargo</span>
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
              <tr
                key={row.cargo}
                className={`as-table-row ${
                  onCargoClick ? "as-table-row-clickable" : ""
                }`}
                onClick={onCargoClick ? () => onCargoClick(row.cargo) : undefined}
                onKeyDown={
                  onCargoClick
                    ? (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onCargoClick(row.cargo);
                        }
                      }
                    : undefined
                }
                role={onCargoClick ? "button" : undefined}
                tabIndex={onCargoClick ? 0 : undefined}
              >
                <th
                  className="as-table-cell as-table-cell-sticky as-table-as-cell"
                  scope="row"
                >
                  {row.cargo}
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
                      {kpi?.formatted || "â€”"}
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
