import { Bell, ChevronDown, List, Lock, Shapes, Trash2, X } from "@tamagui/lucide-icons-2";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAwareScrollView, KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View, XStack, YStack } from "tamagui";
import { z } from "zod";
import { CurrencySheet } from "../src/accounts/CurrencySheet";
import { financeApi } from "../src/api/finance";
import { AmountText } from "../src/budgets/AmountText";
import { BudgetPercent, BudgetProgress } from "../src/budgets/BudgetRow";
import { DeleteBudgetSheet } from "../src/budgets/DeleteBudgetSheet";
import { budgetsOfCategory, reachedAlert } from "../src/budgets/logic";
import { useBudgets, useMonthSpent } from "../src/budgets/useBudgets";
import { DataStateCard } from "../src/components/DataStateCard";
import { ErrorText, LinkRow } from "../src/components/FormRows";
import { SkeletonGroup } from "../src/components/Skeleton";
import { UnsavedChangesDialog } from "../src/components/UnsavedChangesDialog";
import { getCategoryLabel } from "../src/finance/categoryLabels";
import { getValidationMessage, parseDecimalInput, useSubmitValidation } from "../src/forms";
import { useUnsavedChangesGuard } from "../src/hooks/useUnsavedChangesGuard";
import { CategorySheet } from "../src/movement-form/CategorySheet";
import { registerPushInstallation } from "../src/notifications/pushNotifications";
import { amountText } from "../src/payments/form";
import { radius, space } from "../src/theme/tokens";
import { fontFace } from "../src/theme/typography";
import { useScreenStatusBar } from "../src/theme/useScreenStatusBar";
import { FintButton, FintSpinner, FText, IconButton, PressableScale, useNotify } from "../src/ui";
import { AmountSkeleton } from "../src/ui/AmountSkeleton";
import { BigAmountInput } from "../src/ui/BigAmountInput";

type Sheet = "currency" | "category" | "delete" | null;
const SHEET_UNMOUNT_MS = 600;
const KEYBOARD_GAP = 24;
/** El tope de los montos en el servidor. */
const MAX_AMOUNT = 9_999_999_999.99;

/**
 * Crear o editar un presupuesto: el límite de cada mes, la moneda y la categoría. Al editar solo cambia el límite
 * (otra categoría o moneda es otro presupuesto), y se ve cuánto va del mes, sus movimientos y Eliminar.
 */
export default function BudgetFormScreen() {
  const params = useLocalSearchParams<{ budgetId?: string | string[]; currency?: string | string[] }>();
  const budgetId = Array.isArray(params.budgetId) ? params.budgetId[0] : params.budgetId;
  const startCurrency = Array.isArray(params.currency) ? params.currency[0] : params.currency;
  const isEditing = Boolean(budgetId);
  const { i18n, t } = useTranslation();
  const router = useRouter();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  useScreenStatusBar();

  const budgets = useBudgets();
  const categoriesQuery = useQuery({ queryKey: ["categories", "expense"], queryFn: () => financeApi.listCategories("expense") });
  const optionsQuery = useQuery({ queryKey: ["finance-options"], queryFn: financeApi.getFinanceOptions });
  const items = budgets.query.data?.items ?? [];
  const budget = items.find((item) => item.id === budgetId);
  const categories = categoriesQuery.data ?? [];

  const [amount, setAmount] = useState("");
  const [pickedCurrency, setPickedCurrency] = useState<string | null>(startCurrency ?? null);
  // Por nombre, que es lo que devuelve la hoja: una categoría recién creada todavía no está en la lista.
  const [categoryName, setCategoryName] = useState("");
  const [saved, setSaved] = useState(false);
  const [footerHeight, setFooterHeight] = useState(0);
  const currency = budget?.currency ?? pickedCurrency ?? optionsQuery.data?.baseCurrency ?? "PEN";
  const category = categories.find((item) => item.name === categoryName);
  const spentIn = useMonthSpent(currency, !isEditing && Boolean(budget ?? pickedCurrency ?? optionsQuery.data));
  const spent = categoryName && spentIn ? spentIn(categoryName) : null;
  // La hoja muestra todas: ocultar las que ya tienen presupuesto llevaba a crearlas de nuevo.
  const taken = !isEditing && !saved && budgetsOfCategory(items, category?.id, currency).length > 0;

  // Solo se monta la hoja que se abre, y se desmonta al terminar de cerrarse.
  const [sheet, setSheetState] = useState<Sheet>(null);
  const [mountedSheet, setMountedSheet] = useState<Sheet>(null);
  const setSheet = (next: Sheet) => {
    if (next) setMountedSheet(next);
    setSheetState(next);
  };
  useEffect(() => {
    if (sheet) return;
    const id = setTimeout(() => setMountedSheet(null), SHEET_UNMOUNT_MS);
    return () => clearTimeout(id);
  }, [sheet]);

  // Solo al llegar el presupuesto: un refresco posterior no pisa lo que se está escribiendo.
  useEffect(() => {
    if (budget) setAmount(amountText(budget.limitAmount));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [budget?.id]);

  const isDirty = !saved && (isEditing ? Boolean(budget) && parseDecimalInput(amount) !== budget!.limitAmount : amount !== "" || categoryName !== "");
  const guard = useUnsavedChangesGuard(isDirty);

  // Solo al crear o al cambiar el límite: es cuando guardar da por vistos los niveles ya alcanzados.
  const monthSpent = budget ? budget.spentAmount : spent;
  const reached = monthSpent !== null && (!isEditing || isDirty) ? reachedAlert(monthSpent, parseDecimalInput(amount) ?? 0) : null;

  const validation = useSubmitValidation<"limitAmount" | "categoryId">();
  const amountMessage = getValidationMessage(t, i18n.resolvedLanguage, "amount");
  const limitAmount = z.number({ error: amountMessage }).positive(getValidationMessage(t, i18n.resolvedLanguage, "positiveAmount")).max(MAX_AMOUNT, amountMessage);
  const createSchema = z.object({ limitAmount, categoryId: z.string().uuid(getValidationMessage(t, i18n.resolvedLanguage, "required")) });
  const updateSchema = z.object({ limitAmount });

  /** Vuelve enseguida y refresca detrás; `saved` evita la guardia y que se vea "no encontrado" al eliminar. */
  const leave = () => {
    setSaved(true);
    void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    guard.bypass(() => router.back());
  };

  const saveMutation = useMutation({
    mutationFn: (input: { limitAmount: number; categoryId?: string }) =>
      budgetId
        ? financeApi.updateBudget(budgetId, { limitAmount: input.limitAmount })
        : financeApi.createBudget({ categoryId: input.categoryId!, currency, limitAmount: input.limitAmount }),
    onSuccess: () => {
      if (!isEditing) registerPushInstallation().catch(() => undefined);
      notify.success(t(isEditing ? "budgets.updated" : "budgets.created"));
      leave();
    },
    onError: (error) => notify.error(t("budgets.saveError"), { message: error instanceof Error ? error.message : undefined }),
  });

  const submit = () => {
    const value = parseDecimalInput(amount);
    if (isEditing) {
      const payload = validation.validate(updateSchema, { limitAmount: value });
      if (payload) saveMutation.mutate(payload);
      return;
    }
    const payload = validation.validate(createSchema, { limitAmount: value, categoryId: category?.id ?? "" });
    if (payload && !taken) saveMutation.mutate(payload);
  };

  const isLoading = budgets.isLoading || (!isEditing && (categoriesQuery.isLoading || optionsQuery.isLoading));
  const error = budgets.query.error ?? (isEditing ? null : (categoriesQuery.error ?? optionsQuery.error));
  const failed = !isLoading && budgets.available && !budgets.query.data;
  const unavailable = !isLoading && !budgets.available;
  const notFound = !isLoading && !failed && !unavailable && isEditing && !budget;
  const ready = !isLoading && !failed && !unavailable && (saved || !notFound) && (isEditing || !error);
  const budgetLabel = budget ? getCategoryLabel(budget.category, t) : "";

  return (
    <>
      <UnsavedChangesDialog open={guard.open} onCancel={guard.onCancel} onConfirm={guard.onConfirm} />
      <YStack flex={1} bg="$canvas" pt={insets.top}>
        <XStack items="center" gap={10} px={space[5]} pt={space[2]}>
          <IconButton label={t("budgets.close")} icon={<X size={20} color="$ink" strokeWidth={2} />} onPress={() => router.back()} />
          <FText
            accessibilityRole="header"
            numberOfLines={2}
            maxFontSizeMultiplier={1.3}
            style={{ flex: 1, fontFamily: fontFace.display[700], fontSize: 18, lineHeight: 23, letterSpacing: -0.3 }}
          >
            {t(isEditing ? "budgets.editTitle" : "budgets.newTitle")}
          </FText>
        </XStack>

        <KeyboardAwareScrollView
          style={{ flex: 1 }}
          bottomOffset={footerHeight + KEYBOARD_GAP}
          contentContainerStyle={{ paddingHorizontal: space[5], paddingBottom: space[6] }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isLoading ? <FormSkeleton label={t("states.loading")} /> : null}
          {!isLoading && !ready ? (
            <View mt={space[5]}>
              {unavailable ? (
                <DataStateCard message={t("budgets.unavailable")} />
              ) : notFound ? (
                <DataStateCard message={t("budgets.notFound")} />
              ) : (
                <DataStateCard
                  message={t("states.error")}
                  onRetry={() => void Promise.all([budgets.query.refetch(), categoriesQuery.refetch(), optionsQuery.refetch()])}
                />
              )}
            </View>
          ) : null}

          {ready ? (
            <>
              <YStack mt={18} pb={space[5]} items="center">
                <FText tone="inkFaint" maxFontSizeMultiplier={1.3} style={{ fontFamily: fontFace.display[700], fontSize: 12, lineHeight: 16 }}>
                  {t("budgets.monthlyLimit")}
                </FText>
                <BigAmountInput
                  currency={currency}
                  value={amount}
                  label={t("budgets.monthlyLimit")}
                  onChange={(value) => {
                    setAmount(value);
                    validation.clearError("limitAmount");
                  }}
                />
                <PressableScale
                  onPress={() => setSheet("currency")}
                  disabled={isEditing}
                  hitSlop={{ top: 8, bottom: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel={t("budgets.currencyA11y", { currency })}
                >
                  <XStack height={32} mt={8} pl={12} pr={10} gap={4} items="center" rounded={radius.pill} bg="$surface">
                    <FText maxFontSizeMultiplier={1.3} style={{ fontFamily: fontFace.display[700], fontSize: 13, lineHeight: 18 }}>
                      {currency}
                    </FText>
                    {isEditing ? <Lock size={12} color="$inkFaint" strokeWidth={2.2} /> : <ChevronDown size={13} color="$inkMuted" strokeWidth={2.2} />}
                  </XStack>
                </PressableScale>
                {validation.errors.limitAmount ? <ErrorText>{validation.errors.limitAmount}</ErrorText> : null}
              </YStack>

              {budget ? (
                <>
                  <LinkRow
                    divider
                    locked
                    icon={<Shapes size={20} color="$inkMuted" strokeWidth={2} />}
                    emoji={budget.icon}
                    emojiName={budgetLabel}
                    label={t("budgets.category")}
                    value={budgetLabel}
                  />
                  <LinkRow
                    divider
                    icon={<List size={20} color="$inkMuted" strokeWidth={2} />}
                    label={t("budgets.viewMovements")}
                    // Movimientos busca por el nombre de la categoría, igual que el Inicio y Reportes. `dismissTo` vuelve a las
                    // pestañas que ya están debajo; `navigate` apilaría otra copia de todas.
                    onPress={() => router.dismissTo({ pathname: "/(tabs)/movements", params: { q: budget.category, qt: String(Date.now()) } })}
                  />
                  <YStack py={16} gap={8} borderTopWidth={1} borderColor="$line">
                    <XStack justify="space-between" items="center">
                      <FText style={{ fontFamily: fontFace.display[700], fontSize: 15, lineHeight: 20 }}>{t("budgets.thisMonth")}</FText>
                      <BudgetPercent budget={budget} />
                    </XStack>
                    <BudgetProgress budget={budget} />
                  </YStack>
                </>
              ) : !isEditing ? (
                <>
                  <LinkRow
                    divider
                    icon={<Shapes size={20} color="$inkMuted" strokeWidth={2} />}
                    emoji={category?.icon ?? null}
                    emojiName={categoryName}
                    label={t("budgets.category")}
                    value={categoryName ? getCategoryLabel(categoryName, t) : t("budgets.choose")}
                    muted={!categoryName}
                    invalid={taken || Boolean(validation.errors.categoryId)}
                    onPress={() => setSheet("category")}
                  />
                  {/* Lo que ya lleva, para saber qué límite poner. */}
                  {spent !== null ? (
                    <XStack justify="space-between" items="center" gap={space[3]} py={16} borderTopWidth={1} borderColor="$line">
                      <FText style={{ fontFamily: fontFace.display[700], fontSize: 15, lineHeight: 20 }}>{t("budgets.thisMonth")}</FText>
                      <View shrink={1} accessibilityLiveRegion="polite">
                        <AmountText
                          template={t(spent > 0 ? "budgets.spentSoFar" : "budgets.nothingSpent", { amount: "{amount}" })}
                          amounts={{ amount: spent }}
                          currency={currency}
                          tone={spent > 0 ? "ink" : "inkMuted"}
                          style={{ fontFamily: fontFace.sans[spent > 0 ? 600 : 400], fontSize: 14, lineHeight: 20 }}
                        />
                      </View>
                    </XStack>
                  ) : null}
                  {taken ? (
                    <View accessibilityLiveRegion="polite">
                      <ErrorText>{t("budgets.categoryTaken", { category: getCategoryLabel(categoryName, t), currency })}</ErrorText>
                    </View>
                  ) : null}
                  {validation.errors.categoryId ? <ErrorText>{validation.errors.categoryId}</ErrorText> : null}
                </>
              ) : null}

              <XStack items="center" gap={10} mt={10} px={14} py={12} rounded={16} bg="$surface">
                <Bell size={16} color="$ink" strokeWidth={2} />
                <FText variant="caption" tone="inkMuted" style={{ flex: 1, fontSize: 13, lineHeight: 18 }}>
                  {reached ? t(reached.level === 100 ? "budgets.hintReached" : "budgets.hintNear", { percent: reached.percent }) : t("budgets.hint")}
                </FText>
              </XStack>

              {budget ? (
                <View mt={26}>
                  <FintButton variant="destructive" size="row" icon={<Trash2 size={16} color="$dangerHard" strokeWidth={2} />} onPress={() => setSheet("delete")}>
                    {t("budgets.delete")}
                  </FintButton>
                </View>
              ) : null}
            </>
          ) : null}
        </KeyboardAwareScrollView>

        {ready ? (
          <KeyboardStickyView offset={{ opened: Math.max(insets.bottom, 16) - 2 }}>
            <View px={space[5]} pt={space[3]} pb={Math.max(insets.bottom, 16) + 10} bg="$canvas" onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}>
              <FintButton pending={saveMutation.isPending || saved} icon={saveMutation.isPending ? <FintSpinner color="$onBrand" /> : undefined} onPress={submit}>
                {t(saveMutation.isPending ? "budgets.saving" : isEditing ? "budgets.save" : "budgets.create")}
              </FintButton>
            </View>
          </KeyboardStickyView>
        ) : null}
      </YStack>

      {mountedSheet === "currency" ? (
        <CurrencySheet open={sheet === "currency"} onClose={() => setSheet(null)} title={t("budgets.currency")} value={currency} onSelect={setPickedCurrency} />
      ) : null}
      {mountedSheet === "category" ? (
        <CategorySheet
          open={sheet === "category"}
          onClose={() => setSheet(null)}
          type="expense"
          categories={categories}
          frequent={[]}
          value={categoryName}
          spent={spentIn ? { of: spentIn, currency } : undefined}
          onSelect={(name) => {
            setCategoryName(name);
            validation.clearError("categoryId");
          }}
        />
      ) : null}
      {mountedSheet === "delete" && budget ? (
        <DeleteBudgetSheet budget={budget} open={sheet === "delete"} onClose={() => setSheet(null)} onDeleted={leave} />
      ) : null}
    </>
  );
}

function FormSkeleton({ label }: { label: string }) {
  return (
    <SkeletonGroup label={label}>
      <YStack items="center" gap={10} mt={18}>
        <AmountSkeleton width={110} height={10} />
        <AmountSkeleton width={170} height={44} />
      </YStack>
      <XStack items="center" gap={12} mt={space[8]}>
        <View width={40} height={40} rounded={14} bg="$surface" />
        <YStack gap={6}>
          <AmountSkeleton width={80} height={10} />
          <AmountSkeleton width={140} height={13} />
        </YStack>
      </XStack>
    </SkeletonGroup>
  );
}
