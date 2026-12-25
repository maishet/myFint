// Genera la versión web en `dist/`, con las mismas funciones ocultas o en "Pronto" que la app de la tienda.
// No es un script de `package.json` a propósito: ver `web/README.md`.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const { env } = JSON.parse(readFileSync(new URL('../eas.json', import.meta.url), 'utf8')).build.production
const result = spawnSync('bunx', ['expo', 'export', '--platform', 'web', '--clear', '--output-dir', 'dist'], {
  cwd: new URL('..', import.meta.url),
  env: { ...process.env, ...env },
  stdio: 'inherit',
})
process.exit(result.status ?? 1)
