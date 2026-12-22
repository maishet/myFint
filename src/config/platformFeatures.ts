import { Platform } from "react-native";
import { supportsWebPush } from "../notifications/webPushSupport";

const isWeb = Platform.OS === "web";

/** El mapa y elegir una ubicación. En web necesita la clave de Google Maps (ver `web/README.md`). */
export const hasMaps = !isWeb || Boolean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY);
/** Avisos con la app cerrada. En web depende del navegador: en iPhone, solo en la app agregada a la pantalla de inicio. */
export const hasSystemNotifications = !isWeb || supportsWebPush();
/** El recordatorio diario lo programa el teléfono: en web no existe. */
export const hasDailyReminder = !isWeb;
