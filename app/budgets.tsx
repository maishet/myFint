import { ChevronLeft, Gauge, Plus } from "@tamagui/lucide-icons-2";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme, View, XStack, YStack } from "tamagui";
import { financeApi } from "../src/api/finance";
import { BudgetBar } from "../src/budgets/BudgetBar";
import { BudgetRow } from "../src/budgets/BudgetRow";
import { budgetCurrencies, budgetTotals } from "../src/budgets/logic";
import { useBudgets } from "../src/budgets/useBudgets";
import { DataStateCard } from "../src/components/DataStateCard";
import { SkeletonBlock, SkeletonGroup } from "../src/components/Skeleton";
import { getAppLocale } from "../src/i18n";
import { COMPACT_FONT_SCALE, space } from "../src/theme/tokens";
import { fontFace } from "../src/theme/typography";
import { useScreenStatusBar } from "../src/theme/useScreenStatusBar";
import { Amount, CurrencySwitch, FintButton, FText, IconButton, SectionHeader, Ticket, TicketBar, TicketFigure } from "../src/ui";

/**
 * Presupuestos del mes en curso: en la boleta, lo que queda de todos los de una moneda; debajo, cada categoría, de la
 * más usada a la menos usada. Tocar una la edita. Cada moneda va por separado, con su selector si hay más de una.
 */
export default function BudgetsScreen() {
  const { t, i18n } = useTranslation();
  const locale = getAppLocale(i18n.resolvedLanguage);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  const { available, query, isLoading } = useBudgets();
  const optionsQuery = useQuery({ queryKey: ["finance-options"], queryFn: financeApi.getFinanceOptions });
  const [picked, setPicked] = useState<string | null>(null);
  const [pulling, setPulling] = useState(false);
  useScreenStatusBar();

  const overview = available ? query.data : undefined;
  const all = overview?.items ?? [];
  const currencies = budgetCurrencies(all, optionsQuery.data?.baseCurrency);
  const currency = picked && currencies.includes(picked) ? picked : (currencies[0] ?? "PEN");
  const items = all.filter((item) => item.currency === currency);
  const totals = budgetTotals(all, currency);
  const [year = 0, month = 1] = (overview?.month ?? "").split("-").map(Number);
  const monthLabel = overview ? new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(year, month - 1, 1)) : "";
  const monthName = locale.startsWith("en") ? monthLabel : monthLabel.toLocaleLowerCase(locale);
  const compact = fontScale >= COMPACT_FONT_SCALE;

  const openCreate = () => router.push({ pathname: "/budget-form", params: currencies.length ? { currency } : {} });

  return (
    <YStack flex={1} bg="$canvas" pt={insets.top}>
      <ScrollView
        contentContainerStyle={{ paddingTop: space[2], paddingBottom: insets.bottom + space[8] }}
        refreshControl={
          <RefreshControl
            refreshing={pulling}
            enabled={available}
            onRefresh={() => {
              setPulling(true);
              void query.refetch().finally(() => setPulling(false));
            }}
            tintColor={theme.ink.val}
            colors={[theme.ink.val]}
            progressBackgroundColor={theme.surface.val}
          />
        }
      >
        <XStack items="center" px={space[5]} gap={10}>
          <IconButton label={t("budgets.back")} icon={<ChevronLeft size={20} color="$ink" strokeWidth={2} />} onPress={() => router.back()} />
          <FText
            accessibilityRole="header"
            maxFontSizeMultiplier={COMPACT_FONT_SCALE}
            numberOfLines={2}
            style={{ flex: 1, fontFamily: fontFace.display[700], fontSize: 26, lineHeight: 31, letterSpacing: -0.6 }}
          >
            {t("budgets.title")}
          </FText>
          {all.length ? (
            compact ? (
              <IconButton label={t("budgets.newTitle")} tone="brand" icon={<Plus size={20} color="$onBrand" strokeWidth={2.2} />} onPress={openCreate} />
            ) : (
              <FintButton size="mini" px={14} accessibilityLabel={t("budgets.newTitle")} icon={<Plus size={16} color="$onBrand" strokeWidth={2.4} />} onPress={openCreate}>
                {t("budgets.new")}
              </FintButton>
            )
          ) : null}
        </XStack>

        {isLoading ? (
          <BudgetsSkeleton label={t("states.loading")} />
        ) : !available ? (
          <View mx={space[5]} mt={space[4]}>
            <DataStateCard message={t("budgets.unavailable")} />
          </View>
        ) : !overview ? (
          <View mx={space[5]} mt={space[4]}>
            <DataStateCard message={t("budgets.loadError")} onRetry={() => void query.refetch()} />
          </View>
        ) : all.length === 0 ? (
          <YStack items="center" gap={10} mx={space[6]} mt={56}>
            <View width={72} height={72} rounded={22} bg="$brand" items="center" justify="center">
              <Gauge size={30} color="$onBrand" strokeWidth={2} />
            </View>
            <FText variant="section-title" style={{ textAlign: "center", marginTop: 6 }}>
              {t("budgets.emptyTitle")}
            </FText>
            <FText tone="inkMuted" style={{ textAlign: "center", fontSize: 14, lineHeight: 20, maxWidth: 290 }}>
              {t("budgets.emptyBody")}
            </FText>
            <View width="100%" maxW={300} mt={10}>
              <FintButton onPress={openCreate}>{t("budgets.emptyAction")}</FintButton>
            </View>
          </YStack>
        ) : (
          <>
            <View mx={space[5]} mt={10}>
              <Ticket
                top={
                  <>
                    <XStack items="center" justify="space-between" gap={space[3]} flexWrap="wrap">
                      <FText tone="slabInk" maxFontSizeMultiplier={COMPACT_FONT_SCALE} style={{ fontFamily: fontFace.sans[600], fontSize: 14, lineHeight: 19 }}>
                        {t(totals.remaining < 0 ? "budgets.overInMonth" : "budgets.leftInMonth", { month: monthName })}
                      </FText>
                      {currencies.length > 1 ? <CurrencySwitch currencies={currencies} value={currency} onChange={setPicked} label={t("budgets.currency")} /> : null}
                    </XStack>
                    <Amount
                      value={Math.abs(totals.remaining)}
                      currency={currency}
                      variant="amount-hero"
                      onSlab
                      smallCents
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={{ fontSize: 40, lineHeight: 48, letterSpacing: -1, marginTop: 4 }}
                    />
                    <YStack gap={6} mt={8}>
                      <BudgetBar percent={totals.percent} status="ok" onTicket />
                      <FText tone="slabMuted" style={{ fontFamily: fontFace.sans[600], fontSize: 13, lineHeight: 18 }}>
                        {t("budgets.percentUsed", { percent: totals.percent })}
                      </FText>
                    </YStack>
                  </>
                }
                bottom={
                  <XStack gap={10} flexWrap={compact ? "wrap" : "nowrap"}>
                    <TicketFigure label={t("budgets.spent")} value={totals.spent} currency={currency} />
                    <TicketFigure label={t("budgets.budgeted")} value={totals.limit} currency={currency} />
                  </XStack>
                }
              />
            </View>
            <YStack mx={space[5]} mt={space[6]}>
              <SectionHeader title={t("budgets.categories")} aside={t("budgets.daysLeft", { count: overview.daysLeft })} />
              <YStack mt={-space[2]}>
                {items.map((budget, i) => (
                  <BudgetRow key={budget.id} budget={budget} first={i === 0} onPress={() => router.push({ pathname: "/budget-form", params: { budgetId: budget.id } })} />
                ))}
              </YStack>
            </YStack>
          </>
        )}
      </ScrollView>
    </YStack>
  );
}

/** Carga con la forma real: la boleta amarilla y tres filas. */
function BudgetsSkeleton({ label }: { label: string }) {
  return (
    <SkeletonGroup label={label}>
      <View mx={space[5]} mt={10}>
        <Ticket
          top={
            <>
              <TicketBar width={130} height={14} mt={3} />
              <TicketBar width={200} height={36} rounded={12} mt={12} />
              <TicketBar width="100%" height={8} mt={14} />
            </>
          }
          bottom={
            <XStack gap={10}>
              <TicketBar width={110} height={34} />
              <TicketBar width={110} height={34} />
            </XStack>
          }
        />
      </View>
      <YStack mx={space[5]} mt={space[6]}>
        {[0, 1, 2].map((i) => (
          <XStack key={i} gap={space[3]} py={12} borderTopWidth={i ? 1 : 0} borderColor="$line">
            <SkeletonBlock width={44} height={44} rounded={14} />
            <YStack flex={1} gap={9}>
              <SkeletonBlock width="50%" height={14} rounded={6} />
              <SkeletonBlock width="100%" height={8} rounded={6} />
              <SkeletonBlock width="70%" height={11} rounded={6} />
            </YStack>
          </XStack>
        ))}
      </YStack>
    </SkeletonGroup>
  );
}
