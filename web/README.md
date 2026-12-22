# Versión web (PWA)

Misma app, abierta desde el navegador e instalable en iPhone con «Añadir a inicio». Lo de esta carpeta solo entra en
el bundle web: `metro.config.js` lo aplica cuando la plataforma es `web`. Android e iOS no lo ven.

- `entry.js`: carga las fuentes y Skia (CanvasKit) antes de abrir la app.
- `shims/`: reemplazos de módulos nativos y del runtime de JSX (convierte estilos de React Native a CSS en los
  componentes de Tamagui, que en el navegador no aceptan listas de estilos).
- En `src/`, los archivos `.web.ts(x)` son la versión web del módulo del mismo nombre.
- `src/config/platformFeatures.ts` dice qué no existe en web (mapa y avisos).

Probar: `bunx expo start --web`. Generar: `node scripts/build-web.mjs` (deja el sitio en `dist/`).

Publicar en https://app.myfint.app: `bunx wrangler deploy --config web/wrangler.jsonc` (Cloudflare, Worker `myfint-app`;
antes, `bunx wrangler login`). `public/.assetsignore` dice qué no se sube. El acceso con Google necesita
`https://app.myfint.app/auth/callback` en las Redirect URLs de Supabase.

No agregues scripts a `package.json` ni cambies `app.json`, `eas.json` o `.gitignore` por la web: forman parte de la
huella (`runtimeVersion: fingerprint`) y las actualizaciones directas dejarían de llegar a las apps ya instaladas.
