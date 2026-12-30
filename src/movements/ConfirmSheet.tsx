import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View, YStack } from "tamagui";
import { formatMoney } from "../api/mappers";
import { useSensitiveMoney } from "../privacy/useSensitiveMoney";
import { space } from "../theme/tokens";
import { fontFace } from "../theme/typography";
import { FintButton, FintSheet, FText } from "../ui";

export interface ConfirmSheetProps {
  open: boolean;
  onClose: () => void;
  icon: ReactNode;
  title: string;
  /** Qué se va a eliminar o revertir: la categoría, o "BCP → Yape" en una transferencia. */
  name: string;
  amount: number;
  currency: string;
  /** "−" o "+"; una transferencia no lleva. */
  sign?: string;
  /** Muestra el monto aunque estén ocultos: en el detalle ya se ve arriba. */
  alwaysShowAmount?: boolean;
  /** Lo que va a pasar, a continuación del monto. */
  consequence: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
}

/** La hoja que confirma eliminar un movimiento o revertir un pago o una transferencia, en Movimientos y en el detalle. */
export function ConfirmSheet({ open, onClose, icon, title, name, amount, currency, sign = "", alwaysShowAmount = false, consequence, confirmLabel, pending, onConfirm }: ConfirmSheetProps) {
  const { t } = useTranslation();
  const { formatSensitiveAmount } = useSensitiveMoney();
  const money = alwaysShowAmount ? formatMoney(amount, currency) : formatSensitiveAmount(amount, currency);
  return (
    <FintSheet open={open} onClose={onClose}>
      <YStack items="center" px={space[5]} pt={space[4]}>
        <View width={60} height={60} rounded={20} bg="$dangerWash" items="center" justify="center">
          {icon}
        </View>
        <FText variant="title" style={{ fontSize: 22, lineHeight: 28, marginTop: 14, textAlign: "center" }}>
          {title}
        </FText>
        <FText variant="body" tone="inkMuted" style={{ fontSize: 14, lineHeight: 21, marginTop: 6, textAlign: "center" }}>
          {`${name}, `}
          <FText variant="body" style={{ fontSize: 14, fontFamily: fontFace.mono[500] }}>
            {`${sign}${money}`}
          </FText>
          {`, ${consequence}`}
        </FText>
        <YStack self="stretch" gap={10} mt={22}>
          <FintButton variant="danger" haptic="warning" pending={pending} onPress={onConfirm}>
            {confirmLabel}
          </FintButton>
          <FintButton variant="soft" onPress={onClose}>
            {t("actions.cancel")}
          </FintButton>
        </YStack>
      </YStack>
    </FintSheet>
  );
}
