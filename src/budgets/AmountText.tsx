import { StyleSheet, type StyleProp, type TextStyle } from "react-native";
import { fontFace } from "../theme/typography";
import { Amount, FText, type FTextTone } from "../ui";
import { splitTemplate } from "./logic";

/** Una frase con montos ("Llevas S/ 168.00 de S/ 200.00"): cada `{clave}` es un `Amount`, así respeta "Ocultar montos". */
export function AmountText({
  template,
  amounts,
  currency,
  tone,
  showSymbol,
  style,
}: {
  template: string;
  amounts: Record<string, number>;
  currency: string;
  tone: FTextTone;
  showSymbol?: boolean;
  style: StyleProp<TextStyle>;
}) {
  const { fontSize, lineHeight, fontFamily } = StyleSheet.flatten(style);
  const strong = fontFamily !== fontFace.sans[400];
  return (
    <FText tone={tone} style={style as object}>
      {splitTemplate(template).map((part, i) =>
        "text" in part ? (
          part.text
        ) : (
          <Amount
            key={i}
            value={amounts[part.key] ?? 0}
            currency={currency}
            variant="figure-caption"
            tone={tone}
            showSymbol={showSymbol}
            style={{ fontSize, lineHeight, fontFamily: fontFace.mono[strong ? 600 : 500] }}
          />
        ),
      )}
    </FText>
  );
}
