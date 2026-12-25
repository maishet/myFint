import { useEffect, useRef } from "react";
import { Pressable, View, type ViewStyle } from "react-native";
import { useTheme } from "tamagui";
import { useThemeMode } from "../theme/ThemeMode";
import { radius, shadows } from "../theme/tokens";
import type { DesktopFormFrameProps } from "./DesktopFormFrame";
import { FORM_DIALOG_ID, OTHER_DIALOG } from "./formDialog";

/** `fixed`: el velo cubre también el menú lateral, que está fuera del navegador de pantallas. */
const COVER = { position: "fixed", top: 0, right: 0, bottom: 0, left: 0 } as unknown as ViewStyle;

/** El formulario de movimiento en escritorio: una ventana centrada sobre la pantalla de la que se abrió. */
export function DesktopFormFrame({ onDismiss, label, children }: DesktopFormFrameProps) {
  const { themeMode } = useThemeMode();
  const theme = useTheme();
  const card = useRef<View>(null);
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  });
  useEffect(() => {
    const form = card.current as unknown as HTMLElement;
    form.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      // Con una hoja o un diálogo encima, Escape cierra eso y no el formulario.
      if (e.key === "Escape" && !document.querySelector(OTHER_DIALOG)) dismiss.current?.();
    };
    // El foco no sale del formulario: al cerrarse, la hoja de registrar lo devolvía al botón del menú, que está detrás.
    const onFocusIn = (e: FocusEvent) => {
      if (!form.contains(e.target as Node) && !document.querySelector(OTHER_DIALOG)) form.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return (
    <View style={[COVER, { alignItems: "center", justifyContent: "center", padding: 24 }]}>
      <Pressable onPress={onDismiss} tabIndex={-1} aria-hidden style={[COVER, { backgroundColor: theme.scrim.val, cursor: "auto" }]} />
      <View
        ref={card}
        id={FORM_DIALOG_ID}
        role="dialog"
        aria-modal
        aria-label={label}
        tabIndex={-1}
        style={{
          // El foco va a la ventana entera al abrir: sin el borde azul del navegador.
          outlineStyle: "none" as ViewStyle["outlineStyle"],
          width: "100%",
          maxWidth: 880,
          height: "100%",
          maxHeight: 620,
          overflow: "hidden",
          borderRadius: radius.xl,
          backgroundColor: theme.canvas.val,
          borderWidth: themeMode === "dark" ? 1 : 0,
          borderColor: theme.line.val,
          boxShadow: shadows[themeMode].sheet,
        }}
      >
        {children}
      </View>
    </View>
  );
}
