import { useEffect, useRef, type RefObject } from "react";
import type { View } from "react-native";
import { OTHER_DIALOG } from "../desktop/formDialog";
import type { AmountKey } from "../forms/amountInput";

function amountKey(e: KeyboardEvent): AmountKey | null {
  if (/^[0-9]$/.test(e.key)) return e.key as AmountKey;
  if (e.key === "." || e.key === ",") return ".";
  return e.key === "Backspace" ? "del" : null;
}

/** El monto no es un campo de texto: con teclado físico, los números se escriben igual mientras el teclado propio se ve. */
export function useKeypadShortcuts(root: RefObject<View | null>, onKey: (key: AmountKey) => void) {
  const latest = useRef(onKey);
  useEffect(() => {
    latest.current = onKey;
  });
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = amountKey(e);
      if (!key || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea, [contenteditable]")) return;
      // Con una hoja o un diálogo encima, los números no son para el monto.
      if (document.querySelector(OTHER_DIALOG)) return;
      if (!(root.current as unknown as HTMLElement | null)?.getClientRects().length) return;
      e.preventDefault();
      latest.current(key);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [root]);
}
