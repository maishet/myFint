import type { ReactElement } from "react";

type StackScreenLayout = (props: { children: ReactElement; route: { name: string } }) => ReactElement;

// `.tsx` como su versión web: Metro prueba `.ts` antes que `.web.tsx` y elegiría esta también en web.
/** En Android e iOS las pantallas apiladas no llevan marco: ver `stackScreenLayout.web.tsx`. */
export const stackScreenLayout: StackScreenLayout | undefined = undefined;
