import type { RefObject } from "react";
import type { View } from "react-native";
import type { AmountKey } from "../forms/amountInput";

/** Escribir el monto con el teclado físico es solo de la web (`useKeypadShortcuts.web.ts`). */
export function useKeypadShortcuts(_root: RefObject<View | null>, _onKey: (key: AmountKey) => void) {}
