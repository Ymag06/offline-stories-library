const DATABASE_NAME = 'offline-story-library'
const DATABASE_VERSION = 4
const BLOCKED_TIMEOUT_MS = 1500
const GLOBAL_DB_KEY = '__storyLibraryOpenDatabase'

export const PROGRESS_STORE = 'reading-progress'
export const USER_STORIES_STORE = 'user-stories'
export const POINTS_STORE = 'points-ledger'
export const FAVORITES_STORE = 'favorite-stories'

let databasePromise

function closePreviousHandle() {
  const existing = globalThis[GLOBAL_DB_KEY]
  if (existing && existing.version !== DATABASE_VERSION) {
    try {
      existing.close()
    } catch {
      // Ignore close errors on stale handles.
    }
    globalThis[GLOBAL_DB_KEY] = undefined
  }
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    const existing = globalThis[GLOBAL_DB_KEY]
    if (existing) {
      try {
        existing.close()
      } catch {
        // Ignore close errors during hot reload.
      }
      globalThis[GLOBAL_DB_KEY] = undefined
    }
    databasePromise = undefined
  })
}

export function openLocalDatabase() {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error('IndexedDB is not available in this browser.'))
  }

  if (!databasePromise) {
    closePreviousHandle()
    databasePromise = new Promise((resolve, reject) => {
      const request = globalThis.indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
      let blockedTimer = null
      let settled = false

      const clearBlockedTimer = () => {
        if (blockedTimer !== null) {
          globalThis.clearTimeout(blockedTimer)
          blockedTimer = null
        }
      }

      request.onupgradeneeded = () => {
        clearBlockedTimer()
        const database = request.result
        if (!database.objectStoreNames.contains(PROGRESS_STORE)) {
          database.createObjectStore(PROGRESS_STORE, { keyPath: 'storyId' })
        }
        if (!database.objectStoreNames.contains(USER_STORIES_STORE)) {
          database.createObjectStore(USER_STORIES_STORE, { keyPath: 'id' })
        }
        if (!database.objectStoreNames.contains(POINTS_STORE)) {
          database.createObjectStore(POINTS_STORE, { keyPath: 'id' })
        }
        if (!database.objectStoreNames.contains(FAVORITES_STORE)) {
          database.createObjectStore(FAVORITES_STORE, { keyPath: 'storyId' })
        }
      }

      request.onsuccess = () => {
        clearBlockedTimer()
        const database = request.result
        if (settled) {
          database.close()
          return
        }
        settled = true
        globalThis[GLOBAL_DB_KEY] = database
        database.onversionchange = () => {
          database.close()
          if (globalThis[GLOBAL_DB_KEY] === database) {
            globalThis[GLOBAL_DB_KEY] = undefined
          }
          databasePromise = undefined
        }
        resolve(database)
      }

      request.onerror = () => {
        clearBlockedTimer()
        if (settled) return
        settled = true
        reject(request.error || new Error('Could not open local story storage.'))
      }

      request.onblocked = () => {
        if (settled || blockedTimer !== null) return
        blockedTimer = globalThis.setTimeout(() => {
          if (settled) return
          settled = true
          reject(new Error('Close other open Story Library tabs to update local storage.'))
        }, BLOCKED_TIMEOUT_MS)
      }
    }).catch((error) => {
      databasePromise = undefined
      throw error
    })
  }

  return databasePromise
}
