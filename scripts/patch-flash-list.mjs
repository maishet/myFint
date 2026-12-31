import { readFile, writeFile } from 'node:fs/promises'

// Parche sobre @shopify/flash-list (2.0.2; la 2.3.3 sigue igual). Lo carga patch-tamagui-sheet.mjs, que ya corre en
// postinstall: cambiar los scripts de package.json cambia el fingerprint y obligaria a publicar un build nuevo.
//
// Sintoma: "index out of bounds, not enough layouts" en Movimientos (web), al acortarse la lista con un filtro.
//
// Causa: la medida de una fila llega despues (ResizeObserver y un setTimeout). Si la lista se acorto en ese rato, la
// fila ya no tiene layout y getLayout lanza.
//
// Arreglo: usar tryGetLayout e ignorar la medida de una fila que ya no existe.

const file = new URL('../node_modules/@shopify/flash-list/dist/recyclerview/RecyclerView.js', import.meta.url)
const find = 'var layout = recyclerViewManager.getLayout(index);\n        var width'
const replace = 'var layout = recyclerViewManager.tryGetLayout(index);\n        if (!layout) return;\n        var width'

const source = await readFile(file, 'utf8').catch(() => null)

if (source !== null && !source.includes(replace)) {
  const occurrences = source.split(find).length - 1
  if (occurrences !== 1) throw new Error(`Unexpected @shopify/flash-list source shape: found ${occurrences} occurrences`)
  await writeFile(file, source.replace(find, replace))
  console.log('Patched @shopify/flash-list late row measurement')
}
