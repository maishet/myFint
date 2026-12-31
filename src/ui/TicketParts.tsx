import { View, XStack, YStack } from "tamagui";
import { COMPACT_FONT_SCALE, ticket } from "../theme/tokens";
import { fontFace } from "../theme/typography";
import { Amount } from "./Amount";
import { FText } from "./FText";
import { PressableScale } from "./PressableScale";
import { TicketBar } from "./Ticket";

/** PEN | USD dentro de la boleta: la elegida en tinta (`slabInk`, igual en los dos temas) con texto amarillo, el resto sobre la ficha al 10 %. */
export function CurrencySwitch({ currencies, value, onChange, label }: { currencies: string[]; value: string; onChange: (c: string) => void; label: string }) {
  return (
    <XStack p={3} rounded={999} style={{ backgroundColor: ticket.control }} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {currencies.map((c) => {
        const active = c === value;
        return (
          <PressableScale
            key={c}
            onPress={() => onChange(c)}
            haptic="select"
            hitSlop={{ top: 8, bottom: 8 }}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={c}
          >
            <View height={28} px={12} rounded={999} items="center" justify="center" bg={active ? "$slabInk" : undefined}>
              <FText
                maxFontSizeMultiplier={COMPACT_FONT_SCALE}
                color={active ? "$slab" : "$slabInk"}
                style={{ fontFamily: fontFace.sans[600], fontSize: 12, lineHeight: 16 }}
              >
                {c}
              </FText>
            </View>
          </PressableScale>
        );
      })}
    </XStack>
  );
}

/** Una cifra de la parte de abajo de la boleta: etiqueta en `slabMuted` y el monto a 18 en `slabInk`. */
export function TicketFigure({ label, value, currency }: { label: string; value: number | null; currency: string }) {
  return (
    <YStack flex={1} minW={140} gap={2}>
      <FText tone="slabMuted" maxFontSizeMultiplier={1.5} style={{ fontFamily: fontFace.sans[600], fontSize: 12, lineHeight: 16 }}>
        {label}
      </FText>
      {value === null ? (
        <TicketBar width={110} height={20} mt={2} />
      ) : (
        <Amount value={value} currency={currency} onSlab style={{ fontFamily: fontFace.mono[600], fontSize: 18, lineHeight: 24 }} />
      )}
    </YStack>
  );
}
