import type { ReactNode } from "react";

export interface DesktopColumnProps {
  maxWidth: number;
  children: ReactNode;
}

/** Solo hace algo en la web de escritorio (`DesktopColumn.web.tsx`). */
export function DesktopColumn({ children }: DesktopColumnProps) {
  return children;
}
