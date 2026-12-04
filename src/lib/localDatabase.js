const DATABASE_NAME = 'offline-story-library'
const DATABASE_VERSION = 5
const BLOCKED_TIMEOUT_MS = 1200
const GLOBAL_DB_KEY = '__storyLibraryOpenDatabase'
const UPGRADE_CHANNEL_NAME = 'story-library-db-upgrade'

export const PROGRESS_STORE = 'reading-progress'
export const USER_STORIES_STORE = 'user-stories'
export const POINTS_STORE = 'points-ledger'
export const FAVORITES_STORE = 'favorite-stories'
export const GARDEN_STORE = 'garden-state'

let databasePromise
let upgradeChannel = null

function closeHandle(db) {
  if (!db) return
  try {
    db.close()
  } catch {
    // Ignore close errors on stale handles.
  }
}

export function resetLocalDatabaseHandle() {
  closeHandle(globalThis[GLOBAL_DB_KEY])
  globalThis[GLOBAL_DB_KEY] = undefined
  databasePromise = undefined
}

function attachDatabaseLifecycle(database) {
  globalThis[GLOBAL_DB_KEY] = database
  const release = () => {
    closeHandle(database)
    if (globalThis[GLOBAL_DB_KEY] === database) {
      globalThis[GLOBAL_DB_KEY] = undefined
    }
    databasePromise = undefined
  }
  database.onversionchange = release
  database.onclose = release
}

function closePreviousHandle() {
  const existing = globalThis[GLOBAL_DB_KEY]
  if (existing && existing.version !== DATABASE_VERSION) {
    closeHandle(existing)
    globalThis[GLOBAL_DB_KEY] = undefined
  }
}

function initUpgradeChannel() {
  if (upgradeChannel || typeof globalThis.BroadcastChannel !== 'function') return
  try {
    upgradeChannel = new globalThis.BroadcastChannel(UPGRADE_CHANNEL_NAME)
    upgradeChannel.onmessage = (event) => {
      const requestedVersion = Number(event.data?.requestedVersion) || 0
      const existing = globalThis[GLOBAL_DB_KEY]
      if (existing && requestedVersion > existing.version) {
        resetLocalDatabaseHandle()
      }
    }
  } catch {
    upgradeChannel = null
  }
}

function notifyOtherTabsToRelease(version) {
  initUpgradeChannel()
  try {
    upgradeChannel?.postMessage({ requestedVersion: version })
  } catch {
    // Ignore BroadcastChannel errors.
  }
}

initUpgradeChannel()

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    resetLocalDatabaseHandle()
    try {
      upgradeChannel?.close()
    } catch {
      // Ignore close errors.
    }
    upgradeChannel = null
  })
}

function openCurrentVersionFallback() {
  return new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(DATABASE_NAME)
    request.onsuccess = () => {
      const database = request.result
      attachDatabaseLifecycle(database)
      resolve(database)
    }
    request.onerror = () => reject(request.error || new Error('Could not open local story storage.'))
    request.onblocked = () => reject(new Error('Local storage is temporarily busy in another tab.'))
  })
}

export function openLocalDatabase() {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error('IndexedDB is not available in this browser.'))
  }

  if (!databasePromise) {
    closePreviousHandle()
    notifyOtherTabsToRelease(DATABASE_VERSION)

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
        if (!database.objectStoreNames.contains(GARDEN_STORE)) {
          database.createObjectStore(GARDEN_STORE, { keyPath: 'id' })
        }
      }

      request.onsuccess = () => {
        clearBlockedTimer()
        const database = request.result
        if (settled) {
          closeHandle(database)
          return
        }
        settled = true
        attachDatabaseLifecycle(database)
        resolve(database)
      }

      request.onerror = () => {
        clearBlockedTimer()
        if (settled) return
        settled = true
        reject(request.error || new Error('Could not open local story storage.'))
      }

      request.onblocked = () => {
        notifyOtherTabsToRelease(DATABASE_VERSION)
        if (settled || blockedTimer !== null) return
        blockedTimer = globalThis.setTimeout(() => {
          if (settled) return
          settled = true
          // If an older tab holds an earlier DB version open, gracefully open the
          // current DB version so reading, points, and garden keep working offline.
          openCurrentVersionFallback().then(resolve, reject)
        }, BLOCKED_TIMEOUT_MS)
      }
    }).catch((error) => {
      databasePromise = undefined
      throw error
    })
  }

  return databasePromise
}

function isStaleHandleError(error) {
  if (!error) return false
  const name = String(error.name || '')
  const message = String(error.message || '')
  return (
    name === 'InvalidStateError' ||
    /connection is closing|database connection is closing|has been closed/i.test(message)
  )
}

export async function runWithLocalDatabase(operation) {
  try {
    const database = await openLocalDatabase()
    return await operation(database)
  } catch (error) {
    if (!isStaleHandleError(error)) throw error
    resetLocalDatabaseHandle()
    const freshDatabase = await openLocalDatabase()
    return operation(freshDatabase)
  }
}
