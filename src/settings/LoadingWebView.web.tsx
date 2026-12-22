import { useState } from "react";
import type { WebViewProps } from "react-native-webview";
import { useTheme, YStack } from "tamagui";
import { FintLoadingScreen } from "../ui";

/** La versión web de `LoadingWebView`: la página va en un `<iframe>`, con la misma pantalla de carga encima. */
export function LoadingWebView({ stage, source }: WebViewProps & { stage: string }) {
  const theme = useTheme();
  const [loaded, setLoaded] = useState(false);
  const [veil, setVeil] = useState(true);
  const uri = source && "uri" in source ? source.uri : undefined;

  return (
    <YStack flex={1}>
      <iframe
        src={uri}
        title={stage}
        onLoad={() => setLoaded(true)}
        style={{ flex: 1, width: "100%", border: 0, backgroundColor: theme.canvas.val }}
      />
      {veil ? (
        <YStack position="absolute" t={0} r={0} b={0} l={0}>
          <FintLoadingScreen stage={stage} ready={loaded} onDone={() => setVeil(false)} />
        </YStack>
      ) : null}
    </YStack>
  );
}
