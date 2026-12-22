import { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } from '@react-native-google-signin/google-signin'
import * as AppleAuthentication from 'expo-apple-authentication'
import { GOOGLE_SIGNIN_BASE_CONFIG } from './googleSignIn'
import { supabase } from './supabase'

GoogleSignin.configure(GOOGLE_SIGNIN_BASE_CONFIG)

interface AuthResult {
  error: Error | null
}

export async function signInWithGoogle(): Promise<AuthResult> {
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true })
    const response = await GoogleSignin.signIn()
    if (!isSuccessResponse(response)) return { error: null }

    const idToken = response.data.idToken
    if (!idToken) return { error: new Error('missing_google_id_token') }

    const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: idToken })
    return { error }
  } catch (error) {
    if (isErrorWithCode(error) && error.code === statusCodes.SIGN_IN_CANCELLED) return { error: null }
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }
}

export async function signInWithApple(): Promise<AuthResult> {
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    })

    const identityToken = credential.identityToken
    if (!identityToken) return { error: new Error('missing_apple_identity_token') }

    const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: identityToken })
    if (error) return { error }

    const displayName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ').trim()
    if (displayName && !data.user?.user_metadata?.display_name) {
      await supabase.auth.updateUser({ data: { display_name: displayName } }).catch(() => undefined)
    }

    return { error: null }
  } catch (error) {
    if (isAppleCancellation(error)) return { error: null }
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }
}

function isAppleCancellation(error: unknown) {
  return typeof error === 'object' && error !== null && (error as { code?: string }).code === 'ERR_REQUEST_CANCELED'
}

export async function signOutFromGoogle() {
  await GoogleSignin.signOut().catch(() => undefined)
}
