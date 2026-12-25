/** `desktop`: menú lateral y ventanas centradas. `wide`: además, dos columnas en las pantallas principales. */
export interface DesktopLayout {
  desktop: boolean;
  wide: boolean;
}

const NONE: DesktopLayout = { desktop: false, wide: false };

/** El diseño de escritorio es solo de la versión web (ver `useDesktop.web.ts`): Android e iOS siguen con el del teléfono. */
export function useDesktop(): DesktopLayout {
  return NONE;
}
