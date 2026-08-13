import { useEffect, useMemo, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { ASDetailsPage } from "./components/ASDetailsPage";
import { ASIndicatorsTab } from "./components/ASIndicatorsTab";
import { CargoDetailsPage } from "./components/CargoDetailsPage";
import { CargoIndicatorsTab } from "./components/CargoIndicatorsTab";
import {
  ComparisonTab,
  type ComparisonMoveDirection,
} from "./components/ComparisonTab";
import { ConsolidatedIndicatorsTab } from "./components/ConsolidatedIndicatorsTab";
import { DataDisplay } from "./components/DataDisplay";
import { ImportTab } from "./components/ImportTab";
import { PageHeader } from "./components/PageHeader";
import { TabNavigation } from "./components/TabNavigation";
import type { UploadedDataset } from "./types/dataset";
import {
  moveDataset,
  removeDatasetFromSelection,
  selectDataset,
  type ComparisonGroup,
} from "./utils/comparisonUtils";
import { processCSV, generateSummary } from "./utils/csvProcessor";
import {
  extractLotAndMonthFromFilename,
  generateDatasetId,
} from "./utils/datasetUtils";
import {
  processRawCsv,
  type RawCsvImportLog,
} from "./utils/rawCsvProcessor";
import {
  getPathForTab,
  getTabIdFromPathname,
  isAppTabId,
  type AppTabId,
} from "./utils/appNavigation";
import "./App.css";

type TabId = AppTabId;

interface ComparisonSessionState {
  comparisonBaseDatasetIds: string[];
  comparisonComparedDatasetIds: string[];
}

function buildUploadedDataset(
  fileName: string,
  data: UploadedDataset["data"]
): UploadedDataset {
  const lotAndMonthInfo = extractLotAndMonthFromFilename(fileName);

  return {
    id: generateDatasetId(fileName),
    fileName,
    lot: lotAndMonthInfo.lot,
    month: lotAndMonthInfo.month,
    monthNumber: lotAndMonthInfo.monthNumber,
    year: lotAndMonthInfo.year,
    data,
    uploadedAt: new Date(),
    recordCount: data.length,
    lotAndMonthAutoDetected: lotAndMonthInfo.detected,
  };
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>("import");
  const [datasets, setDatasets] = useState<UploadedDataset[]>([]);
  const [activeDatasetId, setActiveDatasetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRawImporting, setIsRawImporting] = useState(false);
  const [rawImportError, setRawImportError] = useState<string | null>(null);
  const [rawImportLogs, setRawImportLogs] = useState<RawCsvImportLog[]>([]);
  const [comparisonSession, setComparisonSession] =
    useState<ComparisonSessionState>({
      comparisonBaseDatasetIds: [],
      comparisonComparedDatasetIds: [],
    });
  const navigate = useNavigate();
  const location = useLocation();

  const activeDataset = useMemo(() => {
    if (!activeDatasetId) return null;
    return datasets.find((dataset) => dataset.id === activeDatasetId) || null;
  }, [datasets, activeDatasetId]);

  const data = useMemo(() => activeDataset?.data || [], [activeDataset]);

  const summary = useMemo(() => {
    if (!activeDataset) return null;

    return generateSummary(
      activeDataset.data,
      activeDataset.fileName,
      20
    );
  }, [activeDataset]);

  useEffect(() => {
    setActiveTab(getTabIdFromPathname(location.pathname));
  }, [location.pathname]);

  useEffect(() => {
    if (datasets.length > 0 && !activeDatasetId) {
      setActiveDatasetId(datasets[0].id);
    }
  }, [datasets, activeDatasetId]);

  const appendDatasets = (newDatasets: UploadedDataset[]) => {
    if (newDatasets.length === 0) {
      return;
    }

    setDatasets((current) => [...current, ...newDatasets]);
    setActiveDatasetId(newDatasets[0].id);
  };

  const buildDatasetsFromFiles = (
    files: Array<{ content: string; fileName: string }>
  ) => {
    const newDatasets: UploadedDataset[] = [];
    const fileErrors: string[] = [];

    files.forEach(({ content, fileName }) => {
      const result = processCSV(content, fileName);

      if (result.success && result.data) {
        newDatasets.push(buildUploadedDataset(fileName, result.data));
        return;
      }

      const errorMessage = result.error || "Erro desconhecido ao processar arquivo.";
      console.warn(`Erro ao processar ${fileName}: ${errorMessage}`);
      fileErrors.push(`${fileName}: ${errorMessage}`);
    });

    return { newDatasets, fileErrors };
  };

  const handleUpload = (
    files: Array<{ content: string; fileName: string }>
  ) => {
    setError(null);
    setIsLoading(true);

    try {
      const { newDatasets, fileErrors } = buildDatasetsFromFiles(files);

      if (newDatasets.length > 0) {
        appendDatasets(newDatasets);
        setError(null);
      } else {
        setError(fileErrors[0] || "Nenhum arquivo foi processado com sucesso");
      }
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Erro desconhecido"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRawUploadError = (message: string) => {
    setRawImportError(message);
    setRawImportLogs([{ level: "error", message }]);
  };

  const handleRawUpload = (
    files: Array<{ content: string; fileName: string }>
  ) => {
    if (files.length > 1) {
      handleRawUploadError("Envie apenas um CSV bruto por vez.");
      return;
    }

    const rawFile = files[0];

    if (!rawFile) {
      handleRawUploadError("Nenhum arquivo CSV bruto foi selecionado.");
      return;
    }

    setRawImportError(null);
    setRawImportLogs([]);
    setIsRawImporting(true);

    try {
      const rawResult = processRawCsv(rawFile.content, rawFile.fileName);
      setRawImportLogs(rawResult.logs);

      if (!rawResult.success || !rawResult.treatedCsvContent) {
        setRawImportError(
          rawResult.error || "Não foi possível tratar o CSV bruto."
        );
        return;
      }

      const { newDatasets, fileErrors } = buildDatasetsFromFiles([
        {
          content: rawResult.treatedCsvContent,
          fileName: rawFile.fileName,
        },
      ]);

      if (newDatasets.length === 0) {
        const finalImportError =
          fileErrors[0] ||
          "O CSV bruto foi tratado, mas a importação final não conseguiu carregar dados.";

        setRawImportError(finalImportError);
        setRawImportLogs((current) => [
          ...current,
          {
            level: "error",
            message: finalImportError,
          },
        ]);
        return;
      }

      appendDatasets(newDatasets);
      setError(null);
      setRawImportLogs((current) => [
        ...current,
        {
          level: "success",
          message: `Importação concluída com sucesso: ${newDatasets[0].recordCount} registro(s) carregado(s).`,
        },
      ]);
    } catch (rawImportException) {
      const message =
        rawImportException instanceof Error
          ? rawImportException.message
          : "Erro desconhecido ao importar CSV bruto.";

      setRawImportError(message);
      setRawImportLogs((current) => [
        ...current,
        {
          level: "error",
          message,
        },
      ]);
    } finally {
      setIsRawImporting(false);
    }
  };

  const handleClear = () => {
    setDatasets([]);
    setActiveDatasetId(null);
    setComparisonSession({
      comparisonBaseDatasetIds: [],
      comparisonComparedDatasetIds: [],
    });
    setError(null);
    setRawImportError(null);
    setRawImportLogs([]);
  };

  const handleRemoveDataset = (datasetId: string) => {
    const remainingDatasets = datasets.filter((dataset) => dataset.id !== datasetId);
    setDatasets(remainingDatasets);
    setComparisonSession((current) => {
      const next = removeDatasetFromSelection(
        {
          baseIds: current.comparisonBaseDatasetIds,
          comparedIds: current.comparisonComparedDatasetIds,
        },
        datasetId
      );

      return {
        comparisonBaseDatasetIds: next.baseIds,
        comparisonComparedDatasetIds: next.comparedIds,
      };
    });

    if (activeDatasetId === datasetId) {
      setActiveDatasetId(remainingDatasets[0]?.id || null);
    }
  };

  const handleSelectDataset = (datasetId: string) => {
    setActiveDatasetId(datasetId);
  };

  const handleAddDatasetToComparison = (
    datasetId: string,
    group: ComparisonGroup
  ) => {
    setComparisonSession((current) => {
      const next = selectDataset(
        {
          baseIds: current.comparisonBaseDatasetIds,
          comparedIds: current.comparisonComparedDatasetIds,
        },
        datasetId,
        group
      );

      return {
        comparisonBaseDatasetIds: next.baseIds,
        comparisonComparedDatasetIds: next.comparedIds,
      };
    });
  };

  const handleRemoveDatasetFromComparison = (datasetId: string) => {
    setComparisonSession((current) => {
      const next = removeDatasetFromSelection(
        {
          baseIds: current.comparisonBaseDatasetIds,
          comparedIds: current.comparisonComparedDatasetIds,
        },
        datasetId
      );

      return {
        comparisonBaseDatasetIds: next.baseIds,
        comparisonComparedDatasetIds: next.comparedIds,
      };
    });
  };

  const handleMoveDatasetInComparison = (
    datasetId: string,
    group: ComparisonGroup,
    direction: ComparisonMoveDirection
  ) => {
    setComparisonSession((current) => {
      if (group === "base") {
        return {
          comparisonBaseDatasetIds: moveDataset(
            current.comparisonBaseDatasetIds,
            datasetId,
            direction
          ),
          comparisonComparedDatasetIds: current.comparisonComparedDatasetIds,
        };
      }

      return {
        comparisonBaseDatasetIds: current.comparisonBaseDatasetIds,
        comparisonComparedDatasetIds: moveDataset(
          current.comparisonComparedDatasetIds,
          datasetId,
          direction
        ),
      };
    });
  };

  const tabs = [
    { id: "import" as const, label: "Importação", icon: "📥" },
    {
      id: "consolidated" as const,
      label: "Indicadores Consolidados",
      icon: "📊",
    },
    { id: "as" as const, label: "Indicadores AS", icon: "📈" },
    { id: "cargo" as const, label: "Indicadores por Cargo", icon: "👔" },
    { id: "comparison" as const, label: "Comparação de DRP", icon: "⇄" },
  ];

  const handleTabChange = (tabId: string) => {
    if (isAppTabId(tabId)) {
      navigate(getPathForTab(tabId));
    }
  };

  const importTabElement = (
    <ImportTab
      isLoading={isLoading}
      error={error}
      summary={summary}
      datasets={datasets}
      activeDatasetId={activeDatasetId}
      isRawImporting={isRawImporting}
      rawImportError={rawImportError}
      rawImportLogs={rawImportLogs}
      onUpload={handleUpload}
      onRawUpload={handleRawUpload}
      onRawUploadError={handleRawUploadError}
      onClear={handleClear}
      onSelectDataset={handleSelectDataset}
      onRemoveDataset={handleRemoveDataset}
    />
  );

  const comparisonTabElement = (
    <ComparisonTab
      datasets={datasets}
      baseIds={comparisonSession.comparisonBaseDatasetIds}
      comparedIds={comparisonSession.comparisonComparedDatasetIds}
      onAddDatasetToGroup={handleAddDatasetToComparison}
      onRemoveDatasetFromGroup={handleRemoveDatasetFromComparison}
      onMoveDataset={handleMoveDatasetInComparison}
    />
  );

  return (
    <div className="app">
      <PageHeader />

      <main className="app-main">
        <div className="app-container">
          <TabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />

          <div className="tab-content-wrapper">
            <Routes>
              <Route path="/import" element={importTabElement} />
              <Route path="/comparacao" element={comparisonTabElement} />
              <Route
                path="/indicadores-consolidados"
                element={
                  <ConsolidatedIndicatorsTab
                    hasData={data.length > 0}
                    data={data}
                    datasets={datasets}
                  />
                }
              />
              <Route
                path="/indicadores/as"
                element={
                  <ASIndicatorsTab
                    hasData={data.length > 0}
                    data={data}
                    datasets={datasets}
                  />
                }
              />
              <Route
                path="/indicadores/as/:asId"
                element={<ASDetailsPage data={data} datasets={datasets} />}
              />
              <Route
                path="/indicadores/cargo"
                element={
                  <CargoIndicatorsTab
                    hasData={data.length > 0}
                    data={data}
                    datasets={datasets}
                  />
                }
              />
              <Route
                path="/indicadores/cargo/:cargoId"
                element={<CargoDetailsPage data={data} datasets={datasets} />}
              />
              <Route path="/" element={importTabElement} />
            </Routes>
          </div>

          {activeTab === "import" && data.length > 0 && summary && (
            <DataDisplay data={data} fileName={summary.fileName} />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>
          DRP Viewer V1.0 • Sem back-end • 100% local • Carlos Leonardo Alves
          Novaes • 2026
        </p>
      </footer>
    </div>
  );
}

export default App;
