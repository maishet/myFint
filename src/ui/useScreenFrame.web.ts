import { useSyncExternalStore } from "react";

const root = () => document.documentElement;

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/**
 * En web `useSafeAreaFrame` mide una sola vez, al abrir, y `useWindowDimensions` descuenta el teclado (el formulario se
 * encogía detrás de la hoja de nota): aquí va el tamaño completo de la ventana.
 */
export function useScreenFrame(): { width: number; height: number } {
  const width = useSyncExternalStore(subscribe, () => root().clientWidth);
  const height = useSyncExternalStore(subscribe, () => root().clientHeight);
  return { width, height };
}
