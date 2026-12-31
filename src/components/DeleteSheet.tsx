import { Trash2 } from "@tamagui/lucide-icons-2";
import { useTranslation } from "react-i18next";
import { View, YStack } from "tamagui";
import { space } from "../theme/tokens";
import { FintButton, FintSheet, FintSpinner, FText } from "../ui";

/** La hoja que confirma eliminar algo sin monto (una categoría, un presupuesto). Mientras se elimina no se cierra. */
export function DeleteSheet({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  pending,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
}) {
  const { t } = useTranslation();
  return (
    <FintSheet open={open} onClose={() => !pending && onClose()}>
      <YStack items="center" px={space[5]} pt={space[4]}>
        <View width={60} height={60} rounded={20} bg="$dangerWash" items="center" justify="center">
          <Trash2 size={24} color="$dangerHard" strokeWidth={2} />
        </View>
        <FText variant="title" style={{ fontSize: 22, lineHeight: 28, marginTop: 14, textAlign: "center" }}>
          {title}
        </FText>
        <FText tone="inkMuted" style={{ fontSize: 14, lineHeight: 21, marginTop: 6, textAlign: "center" }}>
          {description}
        </FText>
        <YStack self="stretch" gap={10} mt={22}>
          <FintButton variant="danger" haptic="warning" pending={pending} onPress={onConfirm}>
            {pending ? <FintSpinner color="$onDanger" /> : confirmLabel}
          </FintButton>
          <FintButton variant="soft" pending={pending} onPress={onClose}>
            {t("actions.cancel")}
          </FintButton>
        </YStack>
      </YStack>
    </FintSheet>
  );
}
