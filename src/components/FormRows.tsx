import { ChevronRight, Lock } from "@tamagui/lucide-icons-2";
import type { ReactNode } from "react";
import { View, XStack, YStack } from "tamagui";
import { fontFace } from "../theme/typography";
import { FText, Monogram, PressableScale } from "../ui";

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <FText variant="caption" tone="dangerHard" style={{ fontFamily: fontFace.sans[600], marginTop: 6, marginHorizontal: 2 }}>
      {children}
    </FText>
  );
}

/** Cuadro `surface` de 40 con el ícono de la fila (H-08). */
export function RowIcon({ children }: { children: ReactNode }) {
  return (
    <View width={40} height={40} rounded={14} bg="$surface" items="center" justify="center">
      {children}
    </View>
  );
}

/**
 * Fila que abre una hoja (H-08), a todo el ancho: el cuadro de 40 con el ícono (o el emoji de la categoría sobre su
 * color), la etiqueta a 12 arriba y el valor a 15 debajo, y la flecha. Con `locked` lleva el candado y no se toca.
 */
export function LinkRow({
  icon,
  emoji,
  emojiName,
  label,
  detail,
  value,
  muted,
  invalid,
  divider,
  locked,
  onPress,
}: {
  icon: ReactNode;
  emoji?: string | null;
  emojiName?: string;
  label: string;
  detail?: ReactNode;
  value?: string;
  muted?: boolean;
  invalid?: boolean;
  divider?: boolean;
  locked?: boolean;
  onPress?: () => void;
}) {
  const accessibilityLabel = value ? `${label}: ${value}` : label;
  const row = (
    <XStack items="center" gap={12} py={13} borderTopWidth={divider ? 1 : 0} borderColor="$line">
      {emoji ? <Monogram name={emojiName ?? label} emoji={emoji} size={38} /> : <RowIcon>{icon}</RowIcon>}
      <YStack flex={1} minW={0} gap={2}>
        {value || detail ? (
          <FText tone={invalid ? "dangerHard" : "inkFaint"} maxFontSizeMultiplier={1.5} style={{ fontFamily: fontFace.display[700], fontSize: 12, lineHeight: 16 }}>
            {label}
          </FText>
        ) : (
          <FText numberOfLines={2} style={{ fontFamily: fontFace.display[700], fontSize: 15, lineHeight: 20 }}>
            {label}
          </FText>
        )}
        {value ? (
          <FText tone={muted ? "inkFaint" : "ink"} numberOfLines={2} style={{ fontFamily: fontFace.display[700], fontSize: 15, lineHeight: 20 }}>
            {value}
          </FText>
        ) : null}
        {detail}
      </YStack>
      {locked ? <Lock size={15} color="$inkFaint" strokeWidth={2.2} /> : <ChevronRight size={18} color="$inkFaint" strokeWidth={2} />}
    </XStack>
  );
  // Fijo: a opacidad completa, como un dato y no como algo que todavía no se puede tocar.
  if (locked) {
    return (
      <View accessible accessibilityLabel={accessibilityLabel}>
        {row}
      </View>
    );
  }
  return (
    <PressableScale onPress={onPress} scaleTo={0.99} accessibilityRole="button" accessibilityLabel={accessibilityLabel}>
      {row}
    </PressableScale>
  );
}
