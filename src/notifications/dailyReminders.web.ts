import { financeApi } from '../api/finance'
import { getInstallationId } from './pushNotifications'
import { isPushAllowed } from './webPushSupport'

/**
 * En web el recordatorio lo manda el servidor: aquí solo se le dice la hora. La misma API que `dailyReminders.ts`, que
 * en Android e iOS lo programa en el teléfono.
 */
export const REMINDER_HOUR = 20
export const REMINDER_MINUTE = 0

/** Si falla un cambio, en el servidor sigue lo anterior. */
export const KEEPS_PREVIOUS_ON_FAILURE = true

async function save(time: string | null) {
  const installationId = await getInstallationId()
  if (!installationId) throw new Error('missing_installation')
  await financeApi.setDailyReminder(installationId, time)
}

export async function scheduleDailyReminder(hour: number = REMINDER_HOUR, minute: number = REMINDER_MINUTE) {
  if (!isPushAllowed()) return false
  await save(`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`)
  return true
}

export async function cancelDailyReminder() {
  await save(null)
}

/** Al abrir la app. No espera al servidor: sin conexión, el recordatorio sigue encendido allá. */
export async function restoreDailyReminder(hour: number, minute: number) {
  const allowed = isPushAllowed()
  void (allowed ? scheduleDailyReminder(hour, minute) : cancelDailyReminder()).catch(() => undefined)
  return allowed
}
