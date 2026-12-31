import { useQuery } from "@tanstack/react-query";
import { useCapabilities } from "../api/capabilities";
import { financeApi } from "../api/finance";

/** Cuelga de "dashboard": lo que ya refresca el Inicio (registrar, editar o borrar un movimiento) refresca esto. */
export const BUDGETS_KEY = ["dashboard", "budgets"] as const;

/** Los presupuestos del mes. `available` es falso con un backend sin presupuestos o con la función apagada. */
export function useBudgets() {
  const { capabilities, isLoading: loadingCapabilities } = useCapabilities();
  const available = capabilities.features.budgets === true;
  const query = useQuery({ queryKey: BUDGETS_KEY, queryFn: ({ signal }) => financeApi.getBudgets(signal), enabled: available });
  return { available, query, isLoading: loadingCapabilities || query.isLoading };
}
