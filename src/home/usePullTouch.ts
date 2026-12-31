import type { RefObject } from "react";
import type Animated from "react-native-reanimated";

/** Solo hace falta en la web (`usePullTouch.web.ts`): en Android e iOS el gesto y el scroll ya se reparten el dedo. */
export function usePullTouch(_scroll: RefObject<Animated.ScrollView | null>, _enabled: boolean) {}
