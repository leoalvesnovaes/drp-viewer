import { describe, expect, it } from "vitest";
import {
  getPathForTab,
  getTabIdFromPathname,
  isAppTabId,
} from "./appNavigation";

describe("app navigation", () => {
  it("recognizes the comparison route without changing existing route mappings", () => {
    expect(getTabIdFromPathname("/comparacao")).toBe("comparison");
    expect(getTabIdFromPathname("/indicadores-consolidados")).toBe(
      "consolidated"
    );
    expect(getTabIdFromPathname("/indicadores/as")).toBe("as");
    expect(getTabIdFromPathname("/indicadores/cargo")).toBe("cargo");
    expect(getTabIdFromPathname("/import")).toBe("import");
  });

  it("maps every tab to its existing or new destination", () => {
    expect(getPathForTab("import")).toBe("/import");
    expect(getPathForTab("consolidated")).toBe("/indicadores-consolidados");
    expect(getPathForTab("as")).toBe("/indicadores/as");
    expect(getPathForTab("cargo")).toBe("/indicadores/cargo");
    expect(getPathForTab("comparison")).toBe("/comparacao");
  });

  it("accepts only known tab IDs from the generic navigation callback", () => {
    expect(isAppTabId("comparison")).toBe(true);
    expect(isAppTabId("unknown")).toBe(false);
  });
});
