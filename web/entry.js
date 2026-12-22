// Entrada web: reemplaza a `expo-router/entry-classic` (ver `metro.config.js`).
import '@expo/metro-runtime'
import { Asset } from 'expo-asset'
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web'

const uri = (source) => Asset.fromModule(source).uri

const regular = require('../assets/fonts/Figtree-Regular.ttf')
const medium = require('../assets/fonts/Figtree-Medium.ttf')
const semiBold = require('../assets/fonts/Figtree-SemiBold.ttf')
const bold = require('../assets/fonts/Figtree-Bold.ttf')
const plexRegular = require('../assets/fonts/IBMPlexSans-Regular.ttf')
const plexMedium = require('../assets/fonts/IBMPlexSans-Medium.ttf')
const plexSemiBold = require('../assets/fonts/IBMPlexSans-SemiBold.ttf')

// En el teléfono Tamagui elige el archivo por peso (`face` en `tamagui.config.ts`); en CSS se pide por familia y peso.
const families = {
  Figtree: { 400: regular, 500: medium, 600: semiBold, 700: semiBold },
  FigtreeDisplay: { 400: semiBold, 500: semiBold, 600: semiBold, 700: bold },
  IBMPlexSans: { 400: plexRegular, 500: plexMedium, 600: plexSemiBold, 700: plexSemiBold },
}
const style = document.createElement('style')
style.textContent = Object.entries(families)
  .flatMap(([family, faces]) =>
    Object.entries(faces).map(
      ([weight, file]) => `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url("${uri(file)}")}`
    )
  )
  .join('')
document.head.appendChild(style)

// Al enfocar un campo Safari puede desplazar la página para que el teclado no lo tape: al soltarlo vuelve a su lugar.
document.addEventListener('focusout', () => {
  setTimeout(() => {
    if (!document.activeElement?.matches('input, textarea')) window.scrollTo(0, 0)
  }, 50)
})

// Skia tiene que estar listo antes de importar cualquier pantalla: varias lo usan al cargar el módulo.
LoadSkiaWeb({ locateFile: () => uri(require('canvaskit-wasm/bin/full/canvaskit.wasm')) })
  .then(() => {
    const { App } = require('expo-router/build/qualified-entry')
    const { renderRootComponent } = require('expo-router/build/renderRootComponent')
    renderRootComponent(App)
  })
  .catch((error) => {
    console.error(error)
    document.getElementById('boot-error')?.removeAttribute('hidden')
  })
