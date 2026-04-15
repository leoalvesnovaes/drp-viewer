/**
 * Componente de tabela de dados
 * Renderiza todos os registros com scroll horizontal
 */

import { useMemo } from "react";
import type { DRPDisplayRow } from "../types/drp";
import { DRP_FIELD_LABELS, DRP_FIELD_TYPE } from "../utils/drpMapping";

interface DataTableProps {
  data: DRPDisplayRow[];
}

export function DataTable({ data }: DataTableProps) {
  // Memoiza as colunas para exibição (excludindo campos internos)
  const displayColumns = useMemo(() => {
    const excludeFields = ["_rawValues", "_displayValues"];
    const cols: Array<[string, string]> = [];

    for (const [fieldName, label] of Object.entries(DRP_FIELD_LABELS)) {
      if (!excludeFields.includes(fieldName) && label) {
        cols.push([fieldName, label]);
      }
    }

    return cols;
  }, []);

  if (data.length === 0) {
    return (
      <div className="data-table-empty">
        <p>Nenhum dado para exibir. Faça upload de um arquivo CSV.</p>
      </div>
    );
  }

  return (
    <div className="data-table-container">
      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              {displayColumns.map(([fieldName, label]) => (
                <th key={fieldName}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {displayColumns.map(([fieldName]) => {
                  const displayValue = row._displayValues?.[fieldName] ?? "—";
                  return (
                    <td key={`${rowIndex}-${fieldName}`} className={`cell-${DRP_FIELD_TYPE[fieldName as keyof typeof DRP_FIELD_TYPE]}`}>
                      {displayValue}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
