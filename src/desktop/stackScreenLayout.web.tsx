import type { ReactElement } from "react";
import { DesktopColumn } from "./DesktopColumn";

/** Pantallas que ocupan todo: resuelven su propio ancho. */
const FULL_WIDTH = new Set(["index", "login", "auth/callback", "onboarding", "(tabs)", "transaction-form"]);

/** Listas con montos a la derecha: un poco más anchas que un formulario o Ajustes. */
const LIST_SCREENS = new Set(["budgets", "accounts", "categories", "notifications", "search", "pending-movements"]);

/** Las pantallas apiladas (Ajustes, Cuentas, un detalle, un formulario) van en una columna centrada en escritorio. */
export const stackScreenLayout = ({ children, route }: { children: ReactElement; route: { name: string } }): ReactElement =>
  FULL_WIDTH.has(route.name) ? children : <DesktopColumn maxWidth={LIST_SCREENS.has(route.name) ? 760 : 620}>{children}</DesktopColumn>;
