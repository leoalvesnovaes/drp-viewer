import type { UploadedDataset } from "../types/dataset";
import type {
  ComparisonPairPreview as ComparisonPair,
  ComparisonPreviewState,
} from "../utils/comparisonUtils";

interface ComparisonPairPreviewProps {
  pairs: readonly ComparisonPair[];
  state: ComparisonPreviewState;
  baseCount: number;
  comparedCount: number;
}

function DatasetPreviewCell({ dataset }: { dataset: UploadedDataset | null }) {
  if (!dataset) {
    return (
      <span className="comparison-pair-placeholder">
        Nenhum arquivo nesta posicao.
      </span>
    );
  }

  return (
    <span className="comparison-pair-dataset">
      <strong>{dataset.fileName}</strong>
      <span>{dataset.recordCount} registros</span>
    </span>
  );
}

function getPreviewMessage(
  state: ComparisonPreviewState,
  baseCount: number,
  comparedCount: number
): string {
  switch (state) {
    case "no-datasets":
      return "Volte para Importacao e carregue arquivos para montar a comparacao.";
    case "no-groups":
      return "Selecione pelo menos um arquivo em cada grupo para formar os pares.";
    case "one-group":
      return `Complete o grupo vazio para formar a correspondencia 1:1. Base: ${baseCount}; Comparado: ${comparedCount}.`;
    case "misaligned":
      return `Os grupos estao desalinhados. Base: ${baseCount}; Comparado: ${comparedCount}. Resultados bloqueados.`;
    case "ready":
      return "Correspondencia 1:1 validada. A ordem abaixo sera usada nos resultados.";
  }
}

export function ComparisonPairPreview({
  pairs,
  state,
  baseCount,
  comparedCount,
}: ComparisonPairPreviewProps) {
  const message = getPreviewMessage(state, baseCount, comparedCount);
  const isAlert = state === "misaligned" || state === "one-group";

  return (
    <section
      className="comparison-pair-preview"
      aria-labelledby="comparison-pair-preview-title"
    >
      <div className="comparison-section-heading">
        <div>
          <h3 id="comparison-pair-preview-title">Previa dos pares</h3>
          <p>Os arquivos serao associados somente pela posicao em cada grupo.</p>
        </div>
      </div>

      <p
        className="comparison-preview-status"
        role={isAlert ? "alert" : "status"}
      >
        {message}
      </p>

      {pairs.length > 0 && (
        <table className="comparison-pair-preview-table">
          <caption className="comparison-visually-hidden">
            Pares posicionais da comparacao
          </caption>
          <thead>
            <tr>
              <th scope="col">Par</th>
              <th scope="col">Base</th>
              <th scope="col">Comparado</th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((pair) => (
              <tr key={pair.index}>
                <th scope="row">{pair.index}</th>
                <td>
                  <DatasetPreviewCell dataset={pair.baseDataset} />
                </td>
                <td>
                  <DatasetPreviewCell dataset={pair.comparedDataset} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
