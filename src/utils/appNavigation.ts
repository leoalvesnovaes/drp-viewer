export type AppTabId =
  | "import"
  | "consolidated"
  | "as"
  | "cargo"
  | "comparison";

export function getTabIdFromPathname(pathname: string): AppTabId {
  if (pathname.startsWith("/indicadores-consolidados")) {
    return "consolidated";
  }

  if (pathname.startsWith("/indicadores/cargo")) {
    return "cargo";
  }

  if (pathname.startsWith("/indicadores")) {
    return "as";
  }

  if (pathname.startsWith("/comparacao")) {
    return "comparison";
  }

  return "import";
}

export function getPathForTab(tabId: AppTabId): string {
  switch (tabId) {
    case "import":
      return "/import";
    case "consolidated":
      return "/indicadores-consolidados";
    case "as":
      return "/indicadores/as";
    case "cargo":
      return "/indicadores/cargo";
    case "comparison":
      return "/comparacao";
  }
}

export function isAppTabId(value: string): value is AppTabId {
  return ["import", "consolidated", "as", "cargo", "comparison"].includes(
    value
  );
}
