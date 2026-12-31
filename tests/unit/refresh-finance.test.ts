import { afterEach, expect, test } from "bun:test";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { PAYMENT_RECORDED_KEYS, PENDING_CONFIRMED_KEYS, REFRESH_WINDOW_MS, refreshFinance, removePendingFromList, setTabsVisible } from "../../src/api/refreshFinance";

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Un dato en pantalla (con observador) que cuenta cuántas veces se pide. */
async function watch(client: QueryClient, queryKey: string[]) {
  const counter = { calls: 0 };
  const observer = new QueryObserver(client, { queryKey, queryFn: async () => ++counter.calls, staleTime: 30_000 });
  cleanups.push(observer.subscribe(() => {}));
  await wait(5);
  counter.calls = 0;
  return counter;
}

function setup() {
  const client = new QueryClient();
  cleanups.push(() => {
    setTabsVisible(client, true);
    client.clear();
  });
  return client;
}

test("la confirmación y los dos avisos en tiempo real piden cada dato una sola vez", async () => {
  const client = setup();
  const overview = await watch(client, ["dashboard", "overview"]);
  const summary = await watch(client, ["pending-movements", "summary"]);
  for (let i = 0; i < 3; i++) refreshFinance(client, PENDING_CONFIRMED_KEYS);
  await wait(REFRESH_WINDOW_MS + 50);
  expect(overview.calls).toBe(1);
  expect(summary.calls).toBe(1);
});

test("con los tabs tapados, sus datos se piden una vez al volver", async () => {
  const client = setup();
  const overview = await watch(client, ["dashboard", "overview"]);
  const pending = await watch(client, ["pending-movements", "summary"]);
  setTabsVisible(client, false);
  for (let i = 0; i < 2; i++) {
    refreshFinance(client, PENDING_CONFIRMED_KEYS);
    await wait(REFRESH_WINDOW_MS + 50);
  }
  expect(pending.calls).toBe(2);
  expect(overview.calls).toBe(0);
  setTabsVisible(client, true);
  await wait(20);
  expect(overview.calls).toBe(1);
});

test("un pendiente confirmado sale de la lista al instante", () => {
  const client = setup();
  const key = ["pending-movements", "pages"];
  client.setQueryData(key, { pageParams: [undefined], pages: [{ items: [{ id: "a" }, { id: "b" }], pageInfo: { nextCursor: null } }] });
  removePendingFromList(client, "a");
  expect(client.getQueryData<{ pages: { items: { id: string }[] }[] }>(key)?.pages[0]?.items.map((item) => item.id)).toEqual(["b"]);
});

test("pagar una cuota refresca los presupuestos del Inicio", async () => {
  const client = setup();
  const budgets = await watch(client, ["dashboard", "budgets"]);
  refreshFinance(client, PAYMENT_RECORDED_KEYS);
  await wait(REFRESH_WINDOW_MS + 50);
  expect(budgets.calls).toBe(1);
});
