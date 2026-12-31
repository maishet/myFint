import type { TFunction } from "i18next";
import type { Budget } from "../api/types";
import { getCategoryLabel } from "../finance/categoryLabels";

const cents = (amount: number) => Math.round(amount * 100);

/** Las monedas con presupuesto: la principal primero, el resto por orden alfabético. */
export function budgetCurrencies(items: readonly Budget[], preferred?: string): string[] {
  const all = [...new Set(items.map((item) => item.currency))].sort();
  return preferred && all.includes(preferred) ? [preferred, ...all.filter((currency) => currency !== preferred)] : all;
}

/** Lo que suman los presupuestos de una moneda. Nunca mezcla monedas. */
export function budgetTotals(items: readonly Budget[], currency: string): { limit: number; spent: number; remaining: number; percent: number } {
  let limit = 0;
  let spent = 0;
  for (const item of items) {
    if (item.currency !== currency) continue;
    limit += cents(item.limitAmount);
    spent += cents(item.spentAmount);
  }
  return { limit: limit / 100, spent: spent / 100, remaining: (limit - spent) / 100, percent: limit ? Math.floor((spent * 100) / limit) : 0 };
}

/** Los más cerca de su límite, de cualquier moneda. */
export function topBudgets(items: readonly Budget[], count = 3): Budget[] {
  return [...items].sort((a, b) => b.spentAmount / b.limitAmount - a.spentAmount / a.limitAmount).slice(0, count);
}

/** Los presupuestos de una categoría: el de esa moneda, o todos si no se indica. */
export function budgetsOfCategory(items: readonly Budget[], categoryId: string | undefined, currency?: string): Budget[] {
  return items.filter((item) => item.categoryId === categoryId && (!currency || item.currency === currency));
}

/** "Llevas {spent} de {limit}" en tramos, para poner cada monto con `Amount` sin fijar el orden de las palabras. */
export function splitTemplate(template: string): Array<{ text: string } | { key: string }> {
  return template
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part) => (/^\{\w+\}$/.test(part) ? { key: part.slice(1, -1) } : { text: part }));
}

/** El texto del estado, con `{amount}` donde va el monto (siempre positivo). */
export function budgetStatusText(budget: Pick<Budget, "remainingAmount">, t: TFunction): { template: string; amount: number } {
  const { remainingAmount } = budget;
  const key = remainingAmount > 0 ? "budgets.left" : remainingAmount < 0 ? "budgets.over" : "budgets.atLimit";
  return { template: t(key, { amount: "{amount}" }), amount: Math.abs(remainingAmount) };
}

/** Lo que el lector dice de un presupuesto. Con los montos ocultos (`money` nulo), solo la categoría y el porcentaje. */
export function budgetA11y(budget: Budget, t: TFunction, money: ((amount: number, currency: string) => string) | null): string {
  const head = `${getCategoryLabel(budget.category, t)}, ${t("budgets.percentUsed", { percent: budget.percent })}`;
  if (!money) return `${head}. ${t("budgets.amountsHidden")}`;
  const status = budgetStatusText(budget, t);
  const spent = money(budget.spentAmount, budget.currency);
  const limit = money(budget.limitAmount, budget.currency);
  return `${head}. ${status.template.replace("{amount}", money(status.amount, budget.currency))}. ${t("budgets.spentOf", { spent, limit })}`;
}

/**
 * El aviso que ya se alcanzó con este límite: al guardar, el servidor lo da por visto y solo avisa los siguientes.
 * Mismo cálculo que el servidor (en céntimos y redondeando hacia abajo).
 */
export function reachedAlert(spent: number, limit: number): { level: 80 | 100; percent: number } | null {
  if (!(limit > 0)) return null;
  const percent = Math.floor((cents(spent) * 100) / cents(limit));
  if (percent < 80) return null;
  return { level: percent >= 100 ? 100 : 80, percent };
}
