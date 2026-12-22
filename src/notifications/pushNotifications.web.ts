import type { Router } from 'expo-router'

/**
 * Avisos en web: todavía no hay. Sin este archivo, `expo-notifications` pediría permiso al navegador al iniciar sesión
 * y registraría la computadora como si fuera un teléfono Android.
 */
export type PushPermissionState = 'unsupported' | 'granted' | 'denied' | 'undetermined'

export async function getInstallationId(): Promise<string | null> {
  return null
}

export async function getPushPermissionState(): Promise<PushPermissionState> {
  return 'unsupported'
}

export async function refreshPushRegistration(): Promise<PushPermissionState> {
  return 'unsupported'
}

export async function requestAndRegisterPushInstallation(): Promise<PushPermissionState> {
  return 'unsupported'
}

export async function registerPushInstallation(): Promise<string | null> {
  return null
}

export async function unregisterPushInstallation() {}

export function attachNotificationResponseListener(_router: Router) {
  return () => {}
}

export async function configureNotificationChannels() {}

export async function loadNotifications() {
  return null
}
