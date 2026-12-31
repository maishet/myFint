import { Pencil, Trash2 } from "@tamagui/lucide-icons-2";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { XStack, YStack } from "tamagui";
import { formatMoney } from "../api/mappers";
import type { Budget } from "../api/types";
import { getCategoryLabel } from "../finance/categoryLabels";
import { getAppLocale } from "../i18n";
import { useSensitiveAmounts } from "../privacy/SensitiveAmountsProvider";
import { space } from "../theme/tokens";
import { fontFace } from "../theme/typography";
import { FText, Monogram } from "../ui";
import { SwipeActions, type SwipeAction } from "../ui/SwipeActions";
import { AmountText } from "./AmountText";
import { BUDGET_TONE, BudgetBar } from "./BudgetBar";
import { budgetA11y, budgetStatusText } from "./logic";

/** La barra con lo que queda (o por cuánto se pasó) a la izquierda y "168.00 de 200.00" a la derecha. */
export function BudgetProgress({ budget }: { budget: Budget }) {
  const { t } = useTranslation();
  const tone = budget.status === "ok" ? "inkMuted" : BUDGET_TONE[budget.status];
  const status = budgetStatusText(budget, t);
  return (
    <YStack gap={6}>
      <BudgetBar percent={budget.percent} status={budget.status} />
      <XStack justify="space-between" columnGap={space[2]} flexWrap="wrap">
        <AmountText
          template={status.template}
          amounts={{ amount: status.amount }}
          currency={budget.currency}
          tone={tone}
          style={{ fontFamily: fontFace.sans[budget.status === "ok" ? 400 : 600], fontSize: 13, lineHeight: 18 }}
        />
        <AmountText
          template={t("budgets.ratio", { spent: "{spent}", limit: "{limit}" })}
          amounts={{ spent: budget.spentAmount, limit: budget.limitAmount }}
          currency={budget.currency}
          showSymbol={false}
          tone="inkFaint"
          style={{ fontFamily: fontFace.sans[400], fontSize: 13, lineHeight: 18 }}
        />
      </XStack>
    </YStack>
  );
}

export function BudgetPercent({ budget }: { budget: Budget }) {
  const { t } = useTranslation();
  return (
    <FText tone={BUDGET_TONE[budget.status]} maxFontSizeMultiplier={1.5} style={{ fontFamily: fontFace.mono[600], fontSize: 15, lineHeight: 20 }}>
      {t("budgets.percent", { percent: budget.percent })}
    </FText>
  );
}

/**
 * Un presupuesto en la lista y en el Inicio: el emoji de su categoría, el nombre, cuánto se usó y su barra. Con
 * `onDelete`, deslizarla ofrece Editar (tinta) y Eliminar, como las demás listas.
 */
export function BudgetRow({ budget, first, onPress, onDelete }: { budget: Budget; first: boolean; onPress: () => void; onDelete?: () => void }) {
  const { t, i18n } = useTranslation();
  const { amountsVisible, isHydrated } = useSensitiveAmounts();
  const locale = getAppLocale(i18n.resolvedLanguage);
  const name = getCategoryLabel(budget.category, t);
  const money = isHydrated && amountsVisible ? (amount: number, currency: string) => formatMoney(amount, currency, locale) : null;
  const actions: SwipeAction[] = onDelete
    ? [
        { key: "edit", label: t("actions.edit"), icon: <Pencil size={18} color="$canvas" />, tone: "ink", run: onPress },
        { key: "delete", label: t("actions.delete"), icon: <Trash2 size={18} color="$onDanger" />, tone: "danger", run: onDelete },
      ]
    : [];
  return (
    <SwipeActions actions={actions}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={budgetA11y(budget, t, money)}
        accessibilityActions={actions.map((a) => ({ name: a.key, label: a.label }))}
        onAccessibilityAction={(e) => actions.find((a) => a.key === e.nativeEvent.actionName)?.run()}
      >
        {({ pressed }) => (
          <XStack gap={space[3]} py={12} bg={pressed ? "$surfaceSunken" : "$canvas"} borderTopWidth={first ? 0 : 1} borderColor="$line">
            <Monogram name={name} emoji={budget.icon} size={44} />
            <YStack flex={1} minW={0} gap={6}>
              <XStack justify="space-between" items="flex-start" gap={space[2]}>
                <FText numberOfLines={2} style={{ flex: 1, fontFamily: fontFace.display[700], fontSize: 16, lineHeight: 21, letterSpacing: -0.15 }}>
                  {name}
                </FText>
                <BudgetPercent budget={budget} />
              </XStack>
              <BudgetProgress budget={budget} />
            </YStack>
          </XStack>
        )}
      </Pressable>
    </SwipeActions>
  );
}
