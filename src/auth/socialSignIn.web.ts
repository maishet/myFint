import { supabase } from './supabase'

interface AuthResult {
  error: Error | null
}

/**
 * En web, Google abre en la misma pestaña y vuelve a `/auth/callback`, que canjea el código por la sesión. Esa
 * dirección tiene que estar entre las "Redirect URLs" de Supabase.
 */
export async function signInWithGoogle(): Promise<AuthResult> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      // Cerrar sesión no cierra la de Google en el navegador: sin esto entraría con la misma cuenta sin preguntar.
      queryParams: { prompt: 'select_account' },
    },
  })
  return { error }
}

/** El botón de Apple solo se muestra en iOS nativo. */
export async function signInWithApple(): Promise<AuthResult> {
  return { error: new Error('apple_sign_in_unavailable') }
}

export async function signOutFromGoogle() {}
