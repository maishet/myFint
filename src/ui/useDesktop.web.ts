import { useSyncExternalStore } from "react";
import type { DesktopLayout } from "./useDesktop";

export type { DesktopLayout } from "./useDesktop";

const DESKTOP_MIN_WIDTH = 900;
/** Un teléfono acostado también pasa de 900 de ancho, pero mide menos de 500 de alto: sigue con el diseño del teléfono. */
const DESKTOP_MIN_HEIGHT = 500;
const WIDE_MIN_WIDTH = 1180;

const NONE: DesktopLayout = { desktop: false, wide: false };
const DESKTOP: DesktopLayout = { desktop: true, wide: false };
const WIDE: DesktopLayout = { desktop: true, wide: true };

function read(): DesktopLayout {
  const { clientWidth, clientHeight } = document.documentElement;
  if (clientWidth < DESKTOP_MIN_WIDTH || clientHeight < DESKTOP_MIN_HEIGHT) return NONE;
  return clientWidth >= WIDE_MIN_WIDTH ? WIDE : DESKTOP;
}

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

export function useDesktop(): DesktopLayout {
  return useSyncExternalStore(subscribe, read);
}
