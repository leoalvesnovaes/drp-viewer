import type { ReactNode } from "react";
import type { UploadedDataset } from "../types/dataset";
import type { ComparisonGroup } from "../utils/comparisonUtils";
import { formatDatasetName } from "../utils/datasetUtils";

interface ComparisonGroupListProps {
  availableDatasets: UploadedDataset[];
  baseDatasets: UploadedDataset[];
  comparedDatasets: UploadedDataset[];
  onAddDatasetToGroup: (
    datasetId: string,
    group: ComparisonGroup
  ) => void;
  onRemoveDatasetFromGroup: (datasetId: string) => void;
  onMoveDataset: (
    datasetId: string,
    group: ComparisonGroup,
    direction: "up" | "down"
  ) => void;
}

interface DatasetListItemProps {
  dataset: UploadedDataset;
  actions: ReactNode;
  position?: number;
}

function DatasetSummary({ dataset }: { dataset: UploadedDataset }) {
  return (
    <div className="comparison-dataset-summary">
      <strong>
        {formatDatasetName(
          dataset.fileName,
          dataset.lot,
          dataset.month,
          dataset.year
        )}
      </strong>
      <span>{dataset.fileName}</span>
      <span>{dataset.recordCount} registros</span>
    </div>
  );
}

function DatasetListItem({
  dataset,
  actions,
  position,
}: DatasetListItemProps) {
  return (
    <li className="comparison-dataset-item">
      {position !== undefined && (
        <span
          className="comparison-dataset-position"
          aria-label={`Posição ${position}`}
        >
          {position}
        </span>
      )}
      <DatasetSummary dataset={dataset} />
      <div className="comparison-dataset-actions">{actions}</div>
    </li>
  );
}

function EmptyGroupMessage({ children }: { children: ReactNode }) {
  return <p className="comparison-group-empty">{children}</p>;
}

function GroupItems({
  datasets,
  group,
  onRemoveDatasetFromGroup,
  onMoveDataset,
}: {
  datasets: UploadedDataset[];
  group: ComparisonGroup;
  onRemoveDatasetFromGroup: (datasetId: string) => void;
  onMoveDataset: (
    datasetId: string,
    group: ComparisonGroup,
    direction: "up" | "down"
  ) => void;
}) {
  const groupLabel = group === "base" ? "Base" : "Comparado";

  if (datasets.length === 0) {
    return (
      <EmptyGroupMessage>
        Nenhum arquivo no Grupo {groupLabel.toLowerCase()}.
      </EmptyGroupMessage>
    );
  }

  return (
    <ul className="comparison-datasets-list" aria-label={`Grupo ${groupLabel}`}>
      {datasets.map((dataset, index) => {
        const isFirst = index === 0;
        const isLast = index === datasets.length - 1;
        const datasetLabel = formatDatasetName(
          dataset.fileName,
          dataset.lot,
          dataset.month,
          dataset.year
        );

        return (
          <DatasetListItem
            key={dataset.id}
            dataset={dataset}
            position={index + 1}
            actions={
              <>
                <button
                  type="button"
                  className="comparison-control-button"
                  onClick={() => onMoveDataset(dataset.id, group, "up")}
                  disabled={isFirst}
                  aria-label={`Mover ${datasetLabel} para cima no Grupo ${groupLabel}`}
                  title="Mover para cima"
                >
                  Subir
                </button>
                <button
                  type="button"
                  className="comparison-control-button"
                  onClick={() => onMoveDataset(dataset.id, group, "down")}
                  disabled={isLast}
                  aria-label={`Mover ${datasetLabel} para baixo no Grupo ${groupLabel}`}
                  title="Mover para baixo"
                >
                  Descer
                </button>
                <button
                  type="button"
                  className="comparison-control-button comparison-control-button-remove"
                  onClick={() => onRemoveDatasetFromGroup(dataset.id)}
                  aria-label={`Remover ${datasetLabel} do Grupo ${groupLabel}`}
                  title="Remover do grupo"
                >
                  Remover
                </button>
              </>
            }
          />
        );
      })}
    </ul>
  );
}

function AvailableItems({
  datasets,
  onAddDatasetToGroup,
}: {
  datasets: UploadedDataset[];
  onAddDatasetToGroup: (
    datasetId: string,
    group: ComparisonGroup
  ) => void;
}) {
  if (datasets.length === 0) {
    return (
      <EmptyGroupMessage>
        Todos os arquivos estao em um grupo.
      </EmptyGroupMessage>
    );
  }

  return (
    <ul className="comparison-datasets-list" aria-label="Arquivos disponiveis">
      {datasets.map((dataset) => {
        const datasetLabel = formatDatasetName(
          dataset.fileName,
          dataset.lot,
          dataset.month,
          dataset.year
        );

        return (
          <DatasetListItem
            key={dataset.id}
            dataset={dataset}
            actions={
              <>
                <button
                  type="button"
                  className="comparison-control-button"
                  onClick={() => onAddDatasetToGroup(dataset.id, "base")}
                  aria-label={`Adicionar ${datasetLabel} ao Grupo Base`}
                  title="Adicionar ao Grupo Base"
                >
                  + Base
                </button>
                <button
                  type="button"
                  className="comparison-control-button"
                  onClick={() => onAddDatasetToGroup(dataset.id, "compared")}
                  aria-label={`Adicionar ${datasetLabel} ao Grupo Comparado`}
                  title="Adicionar ao Grupo Comparado"
                >
                  + Comparado
                </button>
              </>
            }
          />
        );
      })}
    </ul>
  );
}

export function ComparisonGroupList({
  availableDatasets,
  baseDatasets,
  comparedDatasets,
  onAddDatasetToGroup,
  onRemoveDatasetFromGroup,
  onMoveDataset,
}: ComparisonGroupListProps) {
  return (
    <div className="comparison-groups-grid">
      <section
        className="comparison-group-panel comparison-available-panel"
        aria-labelledby="comparison-available-title"
      >
        <div className="comparison-group-heading">
          <div>
            <h3 id="comparison-available-title">Disponiveis</h3>
            <p>{availableDatasets.length} arquivo(s) aguardando selecao.</p>
          </div>
        </div>
        <AvailableItems
          datasets={availableDatasets}
          onAddDatasetToGroup={onAddDatasetToGroup}
        />
      </section>

      <section
        className="comparison-group-panel"
        aria-labelledby="comparison-base-title"
      >
        <div className="comparison-group-heading">
          <div>
            <h3 id="comparison-base-title">Grupo Base</h3>
            <p>{baseDatasets.length} arquivo(s) selecionado(s).</p>
          </div>
        </div>
        <GroupItems
          datasets={baseDatasets}
          group="base"
          onRemoveDatasetFromGroup={onRemoveDatasetFromGroup}
          onMoveDataset={onMoveDataset}
        />
      </section>

      <section
        className="comparison-group-panel"
        aria-labelledby="comparison-compared-title"
      >
        <div className="comparison-group-heading">
          <div>
            <h3 id="comparison-compared-title">Grupo Comparado</h3>
            <p>{comparedDatasets.length} arquivo(s) selecionado(s).</p>
          </div>
        </div>
        <GroupItems
          datasets={comparedDatasets}
          group="compared"
          onRemoveDatasetFromGroup={onRemoveDatasetFromGroup}
          onMoveDataset={onMoveDataset}
        />
      </section>
    </div>
  );
}
