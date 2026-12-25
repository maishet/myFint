import { Modal, Pressable, ScrollView, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { Theme, YStack, useTheme } from "tamagui";
import { useThemeMode } from "../theme/ThemeMode";
import { compactBlockMaxWidth, radius, shadows } from "../theme/tokens";
import type { DesktopSheetProps } from "./DesktopSheet";

const MAX_HEIGHT = 760;
const FULL_WIDTH = 880;

/**
 * En escritorio las hojas inferiores se ven como una ventana centrada de 480. `Modal` de React Native Web pone el foco
 * adentro, lo devuelve al cerrar y cierra con Escape solo la ventana de más arriba.
 */
export function DesktopSheet({ open, onClose, onOpened, title, heightPercent, scrollable, hero, full, header, children }: DesktopSheetProps) {
  const { themeMode } = useThemeMode();
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  return (
    <Modal visible={open} transparent animationType={reduceMotion ? "none" : "fade"} onRequestClose={onClose} onShow={onOpened} aria-label={title}>
      <Theme name={themeMode} forceClassName>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Pressable
            onPress={onClose}
            tabIndex={-1}
            aria-hidden
            style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: theme.scrim.val, cursor: "auto" }}
          />
          <YStack
            width="100%"
            maxW={full ? FULL_WIDTH : compactBlockMaxWidth}
            height={heightPercent ? `${heightPercent}%` : undefined}
            maxH={heightPercent ? MAX_HEIGHT : "100%"}
            overflow="hidden"
            bg="$surfaceOverlay"
            borderWidth={themeMode === "dark" ? 1 : 0}
            borderColor="$line"
            pb={full ? 0 : 20}
            style={{ borderRadius: radius.xl, boxShadow: shadows[themeMode].sheet }}
          >
            {hero}
            {full ? null : <YStack pt={hero ? 0 : 16}>{header}</YStack>}
            {scrollable || !heightPercent ? (
              <ScrollView style={{ flexGrow: heightPercent ? 1 : 0, flexShrink: 1 }}>{children}</ScrollView>
            ) : (
              <YStack flex={1} minH={0}>
                {children}
              </YStack>
            )}
          </YStack>
        </View>
      </Theme>
    </Modal>
  );
}
