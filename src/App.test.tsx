import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

function renderApp(pathname: string): string {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[pathname]}>
      <App />
    </MemoryRouter>
  );
}

describe("App comparison route integration", () => {
  it("renders the comparison empty state without datasets", () => {
    const markup = renderApp("/comparacao");

    expect(markup).toContain("Comparação de DRP");
    expect(markup).toContain("Nenhum arquivo carregado");
  });

  it("keeps the existing import route available without datasets", () => {
    const markup = renderApp("/import");

    expect(markup).toContain("Nenhum arquivo carregado");
    expect(markup).toContain("Importação");
  });
});
