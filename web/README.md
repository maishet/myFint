# Versión web (PWA)

Misma app, abierta desde el navegador e instalable en iPhone con «Añadir a inicio». Lo de esta carpeta solo entra en
el bundle web: `metro.config.js` lo aplica cuando la plataforma es `web`. Android e iOS no lo ven.

- `entry.js`: carga las fuentes y Skia (CanvasKit) antes de abrir la app.
- `shims/`: reemplazos de módulos nativos y del runtime de JSX (convierte estilos de React Native a CSS en los
  componentes de Tamagui, que en el navegador no aceptan listas de estilos).
- En `src/`, los archivos `.web.ts(x)` son la versión web del módulo del mismo nombre.
- `src/config/platformFeatures.ts` dice qué existe en web y con qué condición. El recordatorio diario lo manda el
  servidor (en Android e iOS lo programa el teléfono).
- `shims/react-native-maps.js`: el mapa, con Google Maps para navegadores. Necesita `EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY` en el
  `.env` al generar el sitio; sin ella, la app oculta el mapa. Es una clave pública (viaja en el sitio): en Google Cloud va
  restringida a `https://app.myfint.app/*` y a Maps JavaScript API y Geocoding API.
- `public/sw.js` y `src/notifications/pushNotifications.web.ts`: los avisos (Web Push). El servidor necesita
  `WEB_PUSH_PUBLIC_KEY` y `WEB_PUSH_PRIVATE_KEY`. En iPhone solo llegan a la app agregada a la pantalla de inicio (iOS 16.4+).

Probar: `bunx expo start --web`. Generar: `node scripts/build-web.mjs` (deja el sitio en `dist/`).

Publicar en https://app.myfint.app: `bunx wrangler deploy --config web/wrangler.jsonc` (Cloudflare, Worker `myfint-app`;
antes, `bunx wrangler login`). `public/.assetsignore` dice qué no se sube. El acceso con Google necesita
`https://app.myfint.app/auth/callback` en las Redirect URLs de Supabase.

No agregues scripts a `package.json` ni cambies `app.json`, `eas.json` o `.gitignore` por la web: forman parte de la
huella (`runtimeVersion: fingerprint`) y las actualizaciones directas dejarían de llegar a las apps ya instaladas.
