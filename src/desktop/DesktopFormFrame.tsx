import type { ReactNode } from "react";

export interface DesktopFormFrameProps {
  onDismiss?: () => void;
  label?: string;
  children: ReactNode;
}

/** La ventana del formulario de movimiento es solo de la web de escritorio (`DesktopFormFrame.web.tsx`). */
export function DesktopFormFrame({ children }: DesktopFormFrameProps) {
  return children;
}
