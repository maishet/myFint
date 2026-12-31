export type DesktopSection = "dashboard" | "movements" | "debts" | "reports" | "accounts" | "settings";

export const TAB_PATHS: readonly string[] = ["/dashboard", "/movements", "/debts", "/reports"];

const BY_PATH: Record<string, DesktopSection> = {
  "/dashboard": "dashboard",
  "/notifications": "dashboard",
  "/budgets": "dashboard",
  "/budget-form": "dashboard",
  "/search": "movements",
  "/movements": "movements",
  "/transaction-detail": "movements",
  "/pending-movements": "movements",
  "/pending-review": "movements",
  "/capture-import": "movements",
  "/import-transactions": "movements",
  "/debts": "debts",
  "/debt-form": "debts",
  "/reports": "reports",
  "/accounts": "accounts",
  "/account-form": "accounts",
  "/settings": "settings",
  "/profile": "settings",
  "/categories": "settings",
  "/gmail-settings": "settings",
  "/support": "settings",
  "/improvements": "settings",
  "/web-content": "settings",
};

/** Qué opción del menú lateral se marca en cada ruta. `undefined` en el formulario de movimiento, que va encima de otra pantalla. */
export function sectionOf(pathname: string): DesktopSection | undefined {
  return BY_PATH[pathname];
}
