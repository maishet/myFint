import type { ReactNode } from "react";

export interface DesktopShellProps {
  /** Con sesión y la cuenta lista: antes (login, bienvenida) no hay menú. */
  enabled: boolean;
  children: ReactNode;
}

/** El menú lateral es solo de la web de escritorio (`DesktopShell.web.tsx`). */
export function DesktopShell({ children }: DesktopShellProps) {
  return children;
}
