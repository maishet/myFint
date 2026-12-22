import type { PersistedClient, Persister } from '@tanstack/react-query-persist-client'

/** La caché de consultas en web: IndexedDB, porque `localStorage` se queda corto (5 MB) y bloquea al escribir. */
const DB_NAME = 'fint-query-cache'
const STORE = 'cache'
const KEY = 'client'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  let db: IDBDatabase | undefined
  try {
    db = await openDb()
    const request = action(db.transaction(STORE, mode).objectStore(STORE))
    return await new Promise<T>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } catch {
    // En navegación privada puede no estar disponible: la app sigue sin caché.
    return undefined
  } finally {
    db?.close()
  }
}

export const fileSystemPersister: Persister = {
  // Como texto: IndexedDB no puede clonar las promesas ni funciones que pueda traer una consulta.
  async persistClient(client: PersistedClient) {
    const text = JSON.stringify(client)
    await run('readwrite', (store) => store.put(text, KEY))
  },
  async restoreClient() {
    const text = await run<string | undefined>('readonly', (store) => store.get(KEY))
    if (!text) return undefined
    try {
      return JSON.parse(text) as PersistedClient
    } catch {
      return undefined
    }
  },
  async removeClient() {
    await run('readwrite', (store) => store.delete(KEY))
  },
}
