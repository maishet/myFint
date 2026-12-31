import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { financeApi } from "../api/finance";
import type { Budget } from "../api/types";
import { DeleteSheet } from "../components/DeleteSheet";
import { getCategoryLabel } from "../finance/categoryLabels";
import { useNotify } from "../ui";

/** Confirma y elimina un presupuesto, desde la lista (al deslizar) y desde el formulario. */
export function DeleteBudgetSheet({ budget, open, onClose, onDeleted }: { budget: Budget; open: boolean; onClose: () => void; onDeleted?: () => void }) {
  const { t } = useTranslation();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => financeApi.deleteBudget(budget.id),
    onSuccess: () => {
      onClose();
      notify.success(t("budgets.deleted"));
      onDeleted?.();
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error) => notify.error(t("budgets.deleteError"), { message: error instanceof Error ? error.message : undefined }),
  });
  return (
    <DeleteSheet
      open={open}
      onClose={onClose}
      title={t("budgets.deleteTitle")}
      description={t("budgets.deleteBody", { category: getCategoryLabel(budget.category, t) })}
      confirmLabel={t("budgets.delete")}
      pending={mutation.isPending}
      onConfirm={() => mutation.mutate()}
    />
  );
}
