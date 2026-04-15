import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import type { DRPDisplayRow, DRPSummary } from "./types/drp";
import { PageHeader } from "./components/PageHeader";
import { TabNavigation } from "./components/TabNavigation";
import { ImportTab } from "./components/ImportTab";
import { ConsolidatedIndicatorsTab } from "./components/ConsolidatedIndicatorsTab";
import { ASIndicatorsTab } from "./components/ASIndicatorsTab";
import { ASDetailsPage } from "./components/ASDetailsPage";
import { DataDisplay } from "./components/DataDisplay";
import { processCSV, generateSummary } from "./utils/csvProcessor";
import "./App.css";

type TabId = "import" | "consolidated" | "as";

function App() {
  const [activeTab, setActiveTab] = useState<TabId>("import");
  const [data, setData] = useState<DRPDisplayRow[]>([]);
  const [summary, setSummary] = useState<DRPSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Sync activeTab with current route
  useEffect(() => {
    if (location.pathname.startsWith("/indicadores-consolidados")) {
      setActiveTab("consolidated");
    } else if (location.pathname.startsWith("/indicadores")) {
      setActiveTab("as");
    } else {
      setActiveTab("import");
    }
  }, [location.pathname]);

  const handleUpload = (content: string, fileName: string) => {
    setError(null);
    setIsLoading(true);

    try {
      const result = processCSV(content, fileName);

      if (!result.success) {
        setError(result.error || "Erro ao processar arquivo");
        setData([]);
        setSummary(null);
      } else {
        setData(result.data);
        setSummary(generateSummary(result.data, result.fileName, result.totalColumns));
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
      setData([]);
      setSummary(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setData([]);
    setSummary(null);
    setError(null);
  };

  const tabs = [
    { id: "import" as const, label: "Importação", icon: "📥" },
    { id: "consolidated" as const, label: "Indicadores Consolidados", icon: "📊" },
    { id: "as" as const, label: "Indicadores AS", icon: "📈" },
  ];

  const handleTabChange = (tabId: string) => {
    if (tabId === "import") {
      navigate("/import");
    } else if (tabId === "consolidated") {
      navigate("/indicadores-consolidados");
    } else if (tabId === "as") {
      navigate("/indicadores");
    }
  };

  return (
    <div className="app">
      <PageHeader />

      <main className="app-main">
        <div className="app-container">
          {/* Navegação por abas */}
          <TabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />

          {/* Rotas de conteúdo */}
          <div className="tab-content-wrapper">
            <Routes>
              <Route
                path="/import"
                element={
                  <ImportTab
                    isLoading={isLoading}
                    error={error}
                    summary={summary}
                    data={data}
                    onUpload={handleUpload}
                    onClear={handleClear}
                  />
                }
              />
              <Route
                path="/indicadores-consolidados"
                element={<ConsolidatedIndicatorsTab hasData={data.length > 0} data={data} />}
              />
              <Route
                path="/indicadores/*"
                element={<ASIndicatorsTab hasData={data.length > 0} data={data} />}
              />
              <Route
                path="/indicadores/as/:asId"
                element={<ASDetailsPage data={data} />}
              />
              {/* Default route to import */}
              <Route
                path="/"
                element={
                  <ImportTab
                    isLoading={isLoading}
                    error={error}
                    summary={summary}
                    data={data}
                    onUpload={handleUpload}
                    onClear={handleClear}
                  />
                }
              />
            </Routes>
          </div>

          {/* Tabela de dados (mostrada apenas na aba de importação) */}
          {activeTab === "import" && data.length > 0 && summary && (
            <DataDisplay data={data} fileName={summary.fileName} />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>DRP Viewer v1.0 • Sem backend, 100% local • © 2025</p>
      </footer>
    </div>
  );
}

export default App;