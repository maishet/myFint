const path = require('path')
const { getSentryExpoConfig } = require('@sentry/react-native/metro')

const config = getSentryExpoConfig(__dirname)

// Metro no resuelve nada dentro de las carpetas nativas. Sin esto indexa `android/` completo (con la salida de
// gradle: miles de archivos y el APK) y cada build nativo lo deja al 100% de CPU sin responder.
const nativeDirs = /[\\/](android|ios)[\\/].*/
const projectNativeDirs = new RegExp(
  `^${__dirname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${nativeDirs.source}`
)
const blockList = config.resolver.blockList
const projectWorktrees = new RegExp(`^${__dirname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\\\/]\\.worktrees[\\\\/].*`)
config.resolver.blockList = [
  ...(Array.isArray(blockList) ? blockList : blockList ? [blockList] : []),
  projectNativeDirs,
  projectWorktrees,
]

// Versión web (ver `web/README.md`). Todo depende de `platform === 'web'`: Android e iOS resuelven igual que siempre.
const webDir = path.join(__dirname, 'web')
const webFiles = {
  'expo-router/entry-classic': 'entry.js',
  'react/jsx-runtime': 'shims/jsx-runtime.js',
  'react/jsx-dev-runtime': 'shims/jsx-dev-runtime.js',
  'expo-secure-store': 'shims/expo-secure-store.js',
  'react-native-maps': 'shims/react-native-maps.js',
  // CSS generado antes del rediseño: en web Tamagui escribe sus estilos al arrancar.
  '../tamagui.generated.css': 'shims/empty.js',
}
config.resolver.assetExts = [...config.resolver.assetExts, 'wasm']
const resolveRequest = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = resolveRequest ?? context.resolveRequest
  if (platform !== 'web') return resolve(context, moduleName, platform)
  if (webFiles[moduleName] && !context.originModulePath.startsWith(webDir)) {
    return { type: 'sourceFile', filePath: path.join(webDir, webFiles[moduleName]) }
  }
  // Las animaciones de Tamagui con Reanimated no funcionan sobre elementos del navegador: en web van con CSS.
  if (moduleName === '@tamagui/config/v5-reanimated') return resolve(context, '@tamagui/config/v5-css', platform)
  return resolve(context, moduleName, platform)
}

module.exports = config
