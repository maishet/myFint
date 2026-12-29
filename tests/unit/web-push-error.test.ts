import { afterEach, describe, expect, test } from 'bun:test'
import { pushServiceErrorKey } from '../../src/notifications/webPushSupport'

const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
const setNavigator = (value: unknown) => Object.defineProperty(globalThis, 'navigator', { value, configurable: true })
const pushServiceError = Object.assign(new Error('Registration failed - push service error'), { name: 'AbortError' })

afterEach(() => {
  if (original) Object.defineProperty(globalThis, 'navigator', original)
})

describe('el navegador no logra registrarse en su servicio de avisos', () => {
  test('en Brave se explica qué ajuste encender', () => {
    setNavigator({ brave: {} })
    expect(pushServiceErrorKey(pushServiceError)).toBe('settingsScreen.notifSheet.bravePushOff')
  })

  test('en otro navegador, el mensaje general y no el texto técnico', () => {
    setNavigator({})
    expect(pushServiceErrorKey(pushServiceError)).toBe('settings.notificationsError')
  })

  test('los demás errores conservan su mensaje', () => {
    setNavigator({ brave: {} })
    expect(pushServiceErrorKey(new Error('Sin conexión'))).toBeNull()
  })
})
