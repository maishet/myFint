/**
 * Si este navegador puede recibir avisos con la app cerrada. En iPhone solo existe en la app agregada a la pantalla de
 * inicio (iOS 16.4 o posterior): en una pestaña de Safari da `false`. Sin imports, para usarlo también en las pruebas.
 */
export function supportsWebPush(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator
}
