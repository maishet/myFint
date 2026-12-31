import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { YStack } from "tamagui";
import { space } from "../theme/tokens";
import { SectionHeader } from "../ui";
import { BudgetRow } from "./BudgetRow";
import { topBudgets } from "./logic";
import { useBudgets } from "./useBudgets";

/**
 * Los tres presupuestos más cerca de su límite, de todas las cuentas y monedas, debajo de Gasto del mes. Mientras
 * carga, sin presupuestos o con error no se dibuja: nunca bloquea el Inicio.
 */
export function HomeBudgetsCard() {
  const { t } = useTranslation();
  const router = useRouter();
  const { available, query } = useBudgets();
  const items = available ? topBudgets(query.data?.items ?? []) : [];
  if (!items.length) return null;
  return (
    <YStack px={space[5]}>
      <SectionHeader title={t("budgets.title")} actionLabel={t("budgets.viewAll")} onAction={() => router.push("/budgets")} />
      <YStack mt={-space[2]}>
        {items.map((budget, i) => (
          <BudgetRow key={budget.id} budget={budget} first={i === 0} onPress={() => router.push({ pathname: "/budget-form", params: { budgetId: budget.id } })} />
        ))}
      </YStack>
    </YStack>
  );
}
