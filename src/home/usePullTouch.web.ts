import { useEffect, type RefObject } from "react";
import type Animated from "react-native-reanimated";

/**
 * Con `touch-action: pan-y` el navegador se queda con todo arrastre vertical y cancela el gesto. Arriba del todo no hay
 * nada que bajar: ahí se le quita el arrastre hacia abajo para que llegue al tirón que refresca. El resto es scroll.
 */
export function usePullTouch(scroll: RefObject<Animated.ScrollView | null>, enabled: boolean) {
  useEffect(() => {
    const node = (scroll.current as unknown as { getScrollableNode?: () => HTMLElement } | null)?.getScrollableNode?.();
    if (!enabled || !node) return;
    let start: { x: number; y: number } | null = null;
    // Se decide en el primer movimiento: después el navegador ya eligió y no se puede cambiar.
    const onStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      start = touch && e.touches.length === 1 && node.scrollTop <= 0 ? { x: touch.clientX, y: touch.clientY } : null;
    };
    const onMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!start || !touch) return;
      const dy = touch.clientY - start.y;
      if (dy > Math.abs(touch.clientX - start.x)) {
        if (e.cancelable) e.preventDefault();
      } else if (dy < 0) start = null;
    };
    node.addEventListener("touchstart", onStart, { passive: true });
    node.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      node.removeEventListener("touchstart", onStart);
      node.removeEventListener("touchmove", onMove);
    };
  }, [enabled, scroll]);
}
