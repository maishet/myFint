import type { Router } from 'expo-router'
import { financeApi } from '../api/finance'
import i18n, { getAppLocale } from '../i18n'
import { supportsWebPush } from './webPushSupport'

/**
 * Avisos en web: los manda el servidor con Web Push y los muestra `public/sw.js`, aunque la app esté cerrada. La misma
 * API que `pushNotifications.ts`, que es la de Android e iOS.
 */
const installationKey = 'fint-push-installation-id'
const installationRegisteredKey = 'fint-push-installation-registered'
const turnedOffKey = 'fint-push-turned-off'

/** El aviso que abrió la app. Se lee al cargar, antes de que el arranque cambie la dirección. */
let openedWith = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('aviso')

export type PushPermissionState = 'unsupported' | 'granted' | 'denied' | 'undetermined'

export async function getInstallationId(): Promise<string | null> {
  const existing = localStorage.getItem(installationKey)
  if (existing) return existing
  const id = crypto.randomUUID()
  localStorage.setItem(installationKey, id)
  return id
}

export async function getPushPermissionState(): Promise<PushPermissionState> {
  if (!supportsWebPush()) return 'unsupported'
  if (Notification.permission === 'denied') return 'denied'
  return Notification.permission === 'granted' && localStorage.getItem(installationRegisteredKey) === 'true' ? 'granted' : 'undetermined'
}

export async function refreshPushRegistration(): Promise<PushPermissionState> {
  const state = await getPushPermissionState()
  if (state !== 'undetermined' || Notification.permission !== 'granted' || localStorage.getItem(turnedOffKey)) return state
  return (await registerPushInstallation().catch(() => null)) ? 'granted' : 'undetermined'
}

/**
 * El navegador solo deja pedir el permiso mientras se atiende un toque, así que se pide antes que nada. Esto también se
 * llama solo al abrir la app: sin un toque reciente no pregunta, y si la persona los apagó, no los vuelve a encender.
 */
export async function requestAndRegisterPushInstallation(): Promise<PushPermissionState> {
  if (!supportsWebPush()) return 'unsupported'
  const tapped = navigator.userActivation?.isActive ?? false
  if (Notification.permission === 'default') {
    if (!tapped) return 'undetermined'
    await Notification.requestPermission()
  }
  if (Notification.permission !== 'granted') return Notification.permission === 'denied' ? 'denied' : 'undetermined'
  if (tapped) localStorage.removeItem(turnedOffKey)
  else if (localStorage.getItem(turnedOffKey)) return 'undetermined'
  return (await registerPushInstallation()) ? 'granted' : 'unsupported'
}

export async function registerPushInstallation(): Promise<string | null> {
  if (!supportsWebPush() || Notification.permission !== 'granted' || localStorage.getItem(turnedOffKey)) return null
  const installationId = await getInstallationId()
  if (!installationId) return null
  try {
    const { publicKey } = await financeApi.getWebPushKey()
    if (!publicKey) return null
    const { endpoint, keys } = (await subscribe(publicKey)).toJSON()
    if (!endpoint || !keys?.p256dh || !keys.auth) throw new Error('incomplete_subscription')
    await financeApi.upsertPushInstallation(installationId, {
      platform: 'web',
      subscription: { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } },
      locale: getAppLocale(i18n.resolvedLanguage),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Lima',
    })
    localStorage.setItem(installationRegisteredKey, 'true')
  } catch (error) {
    localStorage.removeItem(installationRegisteredKey)
    console.warn('[My Fint Push] registration failed', error instanceof Error ? error.message : String(error))
    throw error
  }
  return installationId
}

/** La suscripción de este navegador, nueva si no hay o si se hizo con otra clave del servidor. */
async function subscribe(publicKey: string): Promise<PushSubscription> {
  await navigator.serviceWorker.register('/sw.js')
  const { pushManager } = await navigator.serviceWorker.ready
  const existing = await pushManager.getSubscription()
  if (existing) {
    if (toBase64Url(existing.options.applicationServerKey) === publicKey) return existing
    await existing.unsubscribe()
  }
  return pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
}

function toBase64Url(key: ArrayBuffer | null): string {
  if (!key) return ''
  return btoa(String.fromCharCode(...new Uint8Array(key))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function unregisterPushInstallation({ turnedOff = false }: { turnedOff?: boolean } = {}) {
  if (!supportsWebPush()) return
  if (turnedOff) localStorage.setItem(turnedOffKey, 'true')
  if (localStorage.getItem(installationRegisteredKey) !== 'true') return
  localStorage.removeItem(installationRegisteredKey)
  // Primero en el navegador: así deja de recibir avisos aunque el servidor no responda.
  const registration = await navigator.serviceWorker.getRegistration()
  await (await registration?.pushManager.getSubscription())?.unsubscribe().catch(() => false)
  const installationId = await getInstallationId()
  if (installationId) await financeApi.deletePushInstallation(installationId)
}

/** Al tocar un aviso con la app abierta, `sw.js` manda la dirección; si estaba cerrada, la abre con `?aviso=`. */
export function attachNotificationResponseListener(router: Router) {
  if (!supportsWebPush()) return () => {}
  const open = (url: unknown) => {
    if (url === '/pending-movements') router.push('/pending-movements')
    else if (typeof url === 'string' && url.startsWith('/debts')) router.push('/(tabs)/debts')
  }
  const handle = (event: MessageEvent) => {
    if (event.data?.type === 'open-notification') open(event.data.url)
  }
  // Se espera a que el arranque deje la portada (`/`): si no, su paso al Inicio taparía la pantalla del aviso.
  const waiting = openedWith
    ? setInterval(() => {
        if (window.location.pathname === '/') return
        clearInterval(waiting)
        const url = openedWith
        openedWith = null
        open(url)
      }, 100)
    : undefined
  navigator.serviceWorker.addEventListener('message', handle)
  return () => {
    clearInterval(waiting)
    navigator.serviceWorker.removeEventListener('message', handle)
  }
}

export async function configureNotificationChannels() {}

/** El recordatorio diario lo programa el propio teléfono: en web no hay cómo. */
export async function loadNotifications() {
  return null
}
