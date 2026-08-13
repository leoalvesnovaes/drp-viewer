import { describe, expect, it } from "vitest";
import { getComparisonImageFileName } from "./comparisonImageExport";

describe("comparison image export", () => {
  it("creates ordered safe names for each pair", () => {
    expect(
      getComparisonImageFileName({
        index: 2,
        element: {} as HTMLElement,
        baseFileName: "Jan 25 - Base.csv",
        comparedFileName: "Jan 26 / Comparado.csv",
      })
    ).toBe("par-02-Jan-25-Base-vs-Jan-26-Comparado.png");
  });
});
