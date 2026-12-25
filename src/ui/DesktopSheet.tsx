import type { ReactNode } from "react";

export interface DesktopSheetProps {
  open: boolean;
  onClose: () => void;
  onOpened?: () => void;
  title?: string;
  /** Alto fijo en porcentaje de la ventana. Sin él, el alto del contenido. */
  heightPercent?: number;
  scrollable: boolean;
  hero?: ReactNode;
  /** Ventana grande sin cabecera ni márgenes: el contenido la ocupa entera (el mapa ampliado). */
  full?: boolean;
  header?: ReactNode;
  children: ReactNode;
}

/** La hoja como ventana centrada es solo de la web de escritorio (`DesktopSheet.web.tsx`). */
export function DesktopSheet(_props: DesktopSheetProps) {
  return null;
}
