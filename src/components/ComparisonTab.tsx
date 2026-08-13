import { useCallback, useMemo, useRef, useState } from "react";
import type { UploadedDataset } from "../types/dataset";
import {
  buildComparisonPairs,
  calculateComparisonResults,
  deriveAvailableDatasets,
  getComparisonPreviewState,
  isComparisonReady,
  type ComparisonGroup,
} from "../utils/comparisonUtils";
import { buildExecutivePrompt } from "../utils/executivePrompt";
import {
  buildComparisonImagesZip,
  downloadBlob,
} from "../utils/comparisonImageExport";
import { ComparisonGroupList } from "./ComparisonGroupList";
import { ComparisonPairPreview } from "./ComparisonPairPreview";
import { ComparisonResults } from "./ComparisonResults";
import { FinancialVisibilityToggle } from "./FinancialVisibilityToggle";
import { ExecutivePromptDialog } from "./ExecutivePromptDialog";
import "./ComparisonTab.css";

export type ComparisonMoveDirection = "up" | "down";

export interface ComparisonTabProps {
  datasets: UploadedDataset[];
  baseIds: string[];
  comparedIds: string[];
  onAddDatasetToGroup: (
    datasetId: string,
    group: ComparisonGroup
  ) => void;
  onRemoveDatasetFromGroup: (datasetId: string) => void;
  onMoveDataset: (
    datasetId: string,
    group: ComparisonGroup,
    direction: ComparisonMoveDirection
  ) => void;
}

function resolveDatasetsInOrder(
  ids: readonly string[],
  datasetsById: ReadonlyMap<string, UploadedDataset>,
  selectedIds: Set<string>
): UploadedDataset[] {
  return ids.reduce<UploadedDataset[]>((resolved, id) => {
    const dataset = datasetsById.get(id);

    if (dataset && !selectedIds.has(dataset.id)) {
      selectedIds.add(dataset.id);
      resolved.push(dataset);
    }

    return resolved;
  }, []);
}

export function ComparisonTab({
  datasets,
  baseIds,
  comparedIds,
  onAddDatasetToGroup,
  onRemoveDatasetFromGroup,
  onMoveDataset,
}: ComparisonTabProps) {
  const [showFinancialValues, setShowFinancialValues] = useState(true);
  const [executivePrompt, setExecutivePrompt] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const [isExportingImages, setIsExportingImages] = useState(false);
  const [imageExportStatus, setImageExportStatus] = useState("");
  const pairElements = useRef(new Map<number, HTMLElement>());
  const availableDatasets = deriveAvailableDatasets(
    datasets,
    baseIds,
    comparedIds
  );
  const datasetsById = new Map(datasets.map((dataset) => [dataset.id, dataset]));
  const selectedIds = new Set<string>();
  const baseDatasets = resolveDatasetsInOrder(
    baseIds,
    datasetsById,
    selectedIds
  );
  const comparedDatasets = resolveDatasetsInOrder(
    comparedIds,
    datasetsById,
    selectedIds
  );
  const pairs = buildComparisonPairs(baseIds, comparedIds, datasets);
  const comparisonReady = isComparisonReady(baseIds, comparedIds, datasets);
  const comparisonResults = useMemo(
    () =>
      comparisonReady
        ? calculateComparisonResults(baseIds, comparedIds, datasets)
        : [],
    [baseIds, comparedIds, comparisonReady, datasets]
  );
  const previewState = getComparisonPreviewState(
    datasets.length,
    baseDatasets.length,
    comparedDatasets.length,
    comparisonReady
  );

  const handleGeneratePrompt = () => {
    setExecutivePrompt(
      buildExecutivePrompt(comparisonResults, datasets, showFinancialValues)
    );
    setCopyStatus("");
  };

  const handleCopyPrompt = async () => {
    if (!executivePrompt) {
      return;
    }

    try {
      await navigator.clipboard.writeText(executivePrompt);
      setCopyStatus("Prompt copiado.");
    } catch {
      setCopyStatus("Nao foi possivel copiar automaticamente. Selecione o texto e copie manualmente.");
    }
  };

  const registerPairElement = useCallback(
    (index: number, element: HTMLElement | null) => {
      if (element) {
        pairElements.current.set(index, element);
      } else {
        pairElements.current.delete(index);
      }
    },
    []
  );

  const handleDownloadImages = async () => {
    if (!comparisonReady || comparisonResults.length === 0) {
      return;
    }

    const datasetsById = new Map(datasets.map((dataset) => [dataset.id, dataset]));
    const exportItems = comparisonResults.map((result) => {
      const baseDataset = datasetsById.get(result.baseDatasetId);
      const comparedDataset = datasetsById.get(result.comparedDatasetId);
      const element = pairElements.current.get(result.index);

      if (!baseDataset || !comparedDataset || !element) {
        throw new Error(`O quadro do Par ${result.index} ainda nao esta pronto.`);
      }

      return {
        index: result.index,
        element,
        baseFileName: baseDataset.fileName,
        comparedFileName: comparedDataset.fileName,
      };
    });

    setIsExportingImages(true);
    setImageExportStatus(`Gerando ${exportItems.length} imagem${exportItems.length === 1 ? "" : "s"}...`);

    try {
      const zipBlob = await buildComparisonImagesZip(exportItems);
      downloadBlob(zipBlob, "comparacao-drp-imagens.zip");
      setImageExportStatus(`${exportItems.length} imagem${exportItems.length === 1 ? "" : "s"} baixada${exportItems.length === 1 ? "" : "s"}.`);
    } catch (error) {
      setImageExportStatus(
        error instanceof Error
          ? error.message
          : "Nao foi possivel gerar as imagens comparativas."
      );
    } finally {
      setIsExportingImages(false);
    }
  };

  return (
    <div className="tab-content comparison-tab">
      <section className="comparison-tab-header">
        <div>
          <p className="comparison-eyebrow">Análise por arquivos</p>
          <h2>Comparação de DRP</h2>
          <p>
            Organize os arquivos carregados em dois grupos para comparar os
            pares na ordem escolhida.
          </p>
        </div>
        <div
          className="comparison-selection-summary"
          aria-label="Resumo da seleção"
        >
          <span>Base: {baseDatasets.length}</span>
          <span>Comparado: {comparedDatasets.length}</span>
        </div>
      </section>

      {datasets.length === 0 ? (
        <section className="comparison-empty-state" aria-live="polite">
          <strong>Nenhum arquivo carregado</strong>
          <p>Volte para Importação e carregue um ou mais arquivos CSV.</p>
        </section>
      ) : (
        <section
          className="comparison-datasets-section"
          aria-labelledby="comparison-datasets-title"
        >
          <div className="comparison-section-heading">
            <div>
              <h3 id="comparison-datasets-title">Arquivos carregados</h3>
              <p>
                {datasets.length} arquivo{datasets.length === 1 ? "" : "s"} na
                sessão · {availableDatasets.length} disponível
                {availableDatasets.length === 1 ? "" : "is"}
              </p>
            </div>
            <span className="comparison-pair-status">
              {baseDatasets.length === comparedDatasets.length &&
              baseDatasets.length > 0
                ? "Grupos alinhados"
                : "Aguardando grupos"}
            </span>
          </div>

          <ComparisonGroupList
            availableDatasets={availableDatasets}
            baseDatasets={baseDatasets}
            comparedDatasets={comparedDatasets}
            onAddDatasetToGroup={onAddDatasetToGroup}
            onRemoveDatasetFromGroup={onRemoveDatasetFromGroup}
            onMoveDataset={onMoveDataset}
          />

          <ComparisonPairPreview
            pairs={pairs}
            state={previewState}
            baseCount={baseDatasets.length}
            comparedCount={comparedDatasets.length}
          />

          <section
            className="comparison-results-gate"
            aria-labelledby="comparison-results-title"
            aria-live="polite"
            aria-disabled={!comparisonReady}
            data-comparison-ready={comparisonReady}
          >
            <div className="comparison-section-heading">
              <div>
                <h3 id="comparison-results-title">Resultados</h3>
                <p>
                  {comparisonReady
                    ? "Correspondencia validada. Os resultados comparativos estao liberados."
                    : "Resultados indisponiveis ate que os grupos tenham a mesma quantidade de arquivos e pelo menos um par."}
                </p>
              </div>
              {comparisonReady && (
                <div className="comparison-results-actions">
                  <FinancialVisibilityToggle
                    compact
                    showFinancialValues={showFinancialValues}
                    onToggle={() => setShowFinancialValues((visible) => !visible)}
                  />
                  <button
                    type="button"
                    className="comparison-prompt-button"
                    onClick={handleGeneratePrompt}
                  >
                    Gerar prompt
                  </button>
                  <button
                    type="button"
                    className="comparison-prompt-button"
                    onClick={handleDownloadImages}
                    disabled={isExportingImages}
                  >
                    {isExportingImages ? "Gerando..." : "Baixar imagens"}
                  </button>
                </div>
              )}
            </div>
          </section>

          {comparisonReady && (
            <ComparisonResults
              results={comparisonResults}
              datasets={datasets}
              showFinancialValues={showFinancialValues}
              onPairElement={registerPairElement}
            />
          )}
          {imageExportStatus && (
            <p className="comparison-image-export-status" role="status" aria-live="polite">
              {imageExportStatus}
            </p>
          )}
          {executivePrompt && (
            <ExecutivePromptDialog
              prompt={executivePrompt}
              copyStatus={copyStatus}
              onCopy={handleCopyPrompt}
              onClose={() => setExecutivePrompt(null)}
            />
          )}
         </section>
       )}
    </div>
  );
}
