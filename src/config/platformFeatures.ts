import { Platform } from "react-native";

/** Lo que la versión web todavía no tiene: el mapa (y elegir una ubicación) y los avisos del sistema. */
export const hasMaps = Platform.OS !== "web";
export const hasSystemNotifications = Platform.OS !== "web";
