import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useCapabilities } from "../api/capabilities";
import { financeApi } from "../api/finance";
import { usageByName } from "../categories/logic";

/** Cuelga de "dashboard": lo que ya refresca el Inicio (registrar, editar o borrar un movimiento) refresca esto. */
export const BUDGETS_KEY = ["dashboard", "budgets"] as const;

/** Los presupuestos del mes. `available` es falso con un backend sin presupuestos o con la función apagada. */
export function useBudgets() {
  const { capabilities, isLoading: loadingCapabilities } = useCapabilities();
  const available = capabilities.features.budgets === true;
  const query = useQuery({ queryKey: BUDGETS_KEY, queryFn: ({ signal }) => financeApi.getBudgets(signal), enabled: available });
  return { available, query, isLoading: loadingCapabilities || query.isLoading };
}

/** El máximo que acepta el servidor. */
const ALL_CATEGORIES = 100;

/** Lo gastado este mes en una categoría, en esa moneda y en todas las cuentas; `null` mientras no se sabe. */
export function useMonthSpent(currency: string, enabled: boolean): ((category: string) => number) | null {
  const { capabilities } = useCapabilities();
  const query = useQuery({
    queryKey: ["dashboard", "expense-categories", currency, null, ALL_CATEGORIES],
    queryFn: ({ signal }) => financeApi.getDashboardExpenseCategories({ currency, limit: ALL_CATEGORIES }, signal),
    // Un servidor anterior solo manda las seis más grandes: las demás dirían "sin gastos" sin ser cierto.
    enabled: enabled && capabilities.features.allExpenseCategories === true,
  });
  return useMemo(() => {
    if (!query.data) return null;
    const usage = usageByName(query.data.categories);
    return (category) => usage.get(category.trim().toLowerCase())?.amount ?? 0;
  }, [query.data]);
}
