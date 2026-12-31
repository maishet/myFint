import { Plus } from "@tamagui/lucide-icons-2";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { YStack } from "tamagui";
import { radius, space } from "../theme/tokens";
import { FintButton, FText, SectionHeader } from "../ui";
import { BudgetRow } from "./BudgetRow";
import { topBudgets } from "./logic";
import { useBudgets } from "./useBudgets";

/**
 * La sección "Presupuestos" del Inicio: los tres más cerca de su límite, de todas las cuentas y monedas, o la
 * invitación a crear el primero. Mientras carga o con error no se dibuja: nunca bloquea el Inicio.
 */
export function HomeBudgetsCard() {
  const { t } = useTranslation();
  const router = useRouter();
  const { available, query } = useBudgets();
  if (!available || !query.data) return null;
  const items = topBudgets(query.data.items);
  if (!items.length) {
    return (
      <YStack px={space[5]}>
        <SectionHeader title={t("budgets.title")} />
        <YStack bg="$surface" rounded={radius.lg} p={space[5]} items="center" gap={space[3]}>
          <FText tone="inkMuted" style={{ textAlign: "center" }}>
            {t("budgets.emptyTitle")}
          </FText>
          <FintButton variant="outlined" size="row" minH={44} icon={<Plus size={16} color="$ink" />} onPress={() => router.push("/budget-form")}>
            {t("budgets.emptyAction")}
          </FintButton>
        </YStack>
      </YStack>
    );
  }
  return (
    <YStack px={space[5]}>
      <SectionHeader title={t("budgets.title")} actionLabel={t("actions.viewAll")} onAction={() => router.push("/budgets")} />
      <YStack mt={-space[2]}>
        {items.map((budget, i) => (
          <BudgetRow key={budget.id} budget={budget} first={i === 0} onPress={() => router.push({ pathname: "/budget-form", params: { budgetId: budget.id } })} />
        ))}
      </YStack>
    </YStack>
  );
}
