import type { DRPDisplayRow } from "../types/drp";
import { DataTable } from "./DataTable";

interface DataDisplayProps {
  data: DRPDisplayRow[];
  fileName?: string;
}

export function DataDisplay({ data, fileName }: DataDisplayProps) {
  if (data.length === 0) {
    return null;
  }

  return (
    <section className="data-display-section">
      <div className="section-header">
        <h2>📋 Dados Importados</h2>
        {fileName && (
          <p className="section-subtitle">
            {data.length} registros do arquivo: <strong className="file-name">{fileName}</strong>
          </p>
        )}
      </div>
      <div className="data-display-container">
        <DataTable data={data} />
      </div>
    </section>
  );
}
