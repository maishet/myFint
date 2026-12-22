import { useSafeAreaFrame } from "react-native-safe-area-context";

/** Ancho y alto de la pantalla para lo que la ocupa completa. En web cambia: ver `useScreenFrame.web.ts`. */
export function useScreenFrame(): { width: number; height: number } {
  return useSafeAreaFrame();
}
