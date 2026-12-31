import { View, type ColorTokens } from "tamagui";
import type { Budget } from "../api/types";
import type { FTextTone } from "../ui";
import { ticket } from "../theme/tokens";

/** El color de cada estado: tinta, ámbar desde 80 % y terracota desde 100 %. El rojo queda para errores y borrar. */
export const BUDGET_TONE = { ok: "ink", near: "signal", reached: "flowOut" } as const satisfies Record<Budget["status"], FTextTone>;

/** Cuánto del límite se usó. Es decorativa: el porcentaje siempre va escrito al lado. */
export function BudgetBar({ percent, status, onTicket = false }: { percent: number; status: Budget["status"]; onTicket?: boolean }) {
  return (
    <View
      height={8}
      rounded={999}
      overflow="hidden"
      bg={onTicket ? undefined : "$chartTrack"}
      style={onTicket ? { backgroundColor: ticket.control } : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View height={8} rounded={999} width={`${Math.min(100, Math.max(0, percent))}%`} bg={(onTicket ? "$slabInk" : `$${BUDGET_TONE[status]}`) as ColorTokens} />
    </View>
  );
}
