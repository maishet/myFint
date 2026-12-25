import { useEffect, useRef } from "react";
import { View, type View as NativeView } from "react-native";
import { useTheme } from "tamagui";
import { useDesktop } from "../ui/useDesktop";
import type { DesktopColumnProps } from "./DesktopColumn";

/** La lista más larga de la columna: es la que se mueve con la rueda desde los márgenes. */
function mainScroller(root: HTMLElement) {
  let best: HTMLElement | null = null;
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("div"))) {
    if (el.scrollHeight <= el.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
    if (!best || el.scrollHeight > best.scrollHeight) best = el;
  }
  return best;
}

/**
 * En escritorio centra una pantalla pensada para el teléfono en una columna. La rueda del mouse sobre los márgenes
 * también desplaza la lista. En el teléfono las dos vistas ocupan todo y no cambian nada; se dibujan siempre para que
 * la pantalla no se vuelva a montar (y pierda lo escrito) al cambiar el tamaño de la ventana.
 */
export function DesktopColumn({ maxWidth, children }: DesktopColumnProps) {
  const { desktop } = useDesktop();
  const theme = useTheme();
  const outer = useRef<NativeView>(null);

  useEffect(() => {
    const el = outer.current as unknown as HTMLElement | null;
    if (!desktop || !el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.target === el) mainScroller(el)?.scrollBy({ top: e.deltaY });
    };
    el.addEventListener("wheel", onWheel, { passive: true });
    return () => el.removeEventListener("wheel", onWheel);
  }, [desktop]);

  return (
    <View ref={outer} style={[{ flex: 1 }, desktop && { backgroundColor: theme.canvas.val, paddingTop: 16 }]}>
      <View style={[{ flex: 1, width: "100%" }, desktop && { maxWidth, alignSelf: "center" }]}>{children}</View>
    </View>
  );
}
