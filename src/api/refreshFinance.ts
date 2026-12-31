import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { PendingMovementPage } from "./types";

/** Lo que cambia al confirmar un pendiente. */
export const PENDING_CONFIRMED_KEYS = ["pending-movements", "transactions", "dashboard", "summary", "accounts", "reports", "payment-occurrences"];

/** Lo que cambia al pagar una cuota: el movimiento que crea también cuenta en el Inicio y los presupuestos. */
export const PAYMENT_RECORDED_KEYS = ["payment-occurrences", "summary", "accounts", "transactions", "dashboard", "reports"];

/** Datos de los tabs: con una pantalla encima no se ven, así que se piden recién al volver. */
const TAB_KEYS = new Set(["transactions", "dashboard", "summary", "accounts", "reports"]);

/** La confirmación y el aviso en tiempo real llegan casi juntos: dentro de este margen cuentan como un solo refresco. */
export const REFRESH_WINDOW_MS = 500;

const queued = new Set<string>();
const deferred = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let tabsVisible = true;

function invalidate(queryClient: QueryClient, keys: Set<string>, refetchType: "active" | "none") {
  if (keys.size === 0) return;
  // Una sola llamada para todas las claves: repetirla cancela la petición en curso y la vuelve a lanzar.
  void queryClient.invalidateQueries({ predicate: (query) => keys.has(String(query.queryKey[0])), refetchType });
}

/** Refresca en segundo plano, juntando los pedidos seguidos para que cada dato se pida una sola vez. */
export function refreshFinance(queryClient: QueryClient, keys: string[]) {
  for (const key of keys) queued.add(key);
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    const now = new Set<string>();
    const later = new Set<string>();
    for (const key of queued) (tabsVisible || !TAB_KEYS.has(key) ? now : later).add(key);
    queued.clear();
    for (const key of later) deferred.add(key);
    invalidate(queryClient, now, "active");
    invalidate(queryClient, later, "none");
  }, REFRESH_WINDOW_MS);
}

/** Lo llama el layout de los tabs: al volver a verse, pide lo que quedó desactualizado mientras estaban tapados. */
export function setTabsVisible(queryClient: QueryClient, visible: boolean) {
  tabsVisible = visible;
  if (!visible) return;
  const keys = new Set(deferred);
  deferred.clear();
  invalidate(queryClient, keys, "active");
}

/** Saca de la lista un pendiente ya resuelto, para que no se pueda volver a tocar mientras llega el refresco. */
export function removePendingFromList(queryClient: QueryClient, id: string) {
  queryClient.setQueryData<InfiniteData<PendingMovementPage>>(["pending-movements", "pages"], (data) =>
    data ? { ...data, pages: data.pages.map((page) => ({ ...page, items: page.items.filter((item) => item.id !== id) })) } : data,
  );
}
