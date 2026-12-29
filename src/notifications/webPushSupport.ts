/**
 * Si este navegador puede recibir avisos con la app cerrada. En iPhone solo existe en la app agregada a la pantalla de
 * inicio (iOS 16.4 o posterior): en una pestaña de Safari da `false`. Sin imports, para usarlo también en las pruebas.
 */
export function supportsWebPush(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator
}

export const turnedOffKey = 'fint-push-turned-off'

/** El navegador deja avisar y la persona no los apagó en la app. */
export function isPushAllowed(): boolean {
  return supportsWebPush() && Notification.permission === 'granted' && !localStorage.getItem(turnedOffKey)
}

/**
 * El texto para cuando el navegador no logra registrarse en su servicio de avisos (`AbortError`), o `null` si el error
 * es otro. En Brave es lo normal: trae apagados los servicios de Google que usa para recibirlos.
 */
export function pushServiceErrorKey(error: unknown): 'settingsScreen.notifSheet.bravePushOff' | 'settings.notificationsError' | null {
  if (!(error instanceof Error) || error.name !== 'AbortError') return null
  return typeof navigator !== 'undefined' && 'brave' in navigator ? 'settingsScreen.notifSheet.bravePushOff' : 'settings.notificationsError'
}
