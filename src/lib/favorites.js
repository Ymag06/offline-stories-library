import { FAVORITES_STORE, runWithLocalDatabase } from './localDatabase.js'
import { notifyLocalDataChanged } from './localProfile.js'

export const FAVORITES_UPDATED_EVENT = 'story-library-favorites-updated'
export const FAVORITES_STORAGE_KEY = 'story-library-favorites'
const FAVORITES_DIRTY_KEY = 'story-library-favorites-dirty'
const FAVORITES_TOMBSTONES_KEY = 'story-library-favorite-tombstones'

function normalizeEntries(items) {
  if (!Array.isArray(items)) return []
  const byId = new Map()
  for (const item of items) {
    if (!item || typeof item.storyId !== 'string' || !item.storyId) continue
    const addedAt = typeof item.addedAt === 'string' && item.addedAt ? item.addedAt : new Date(0).toISOString()
    const existing = byId.get(item.storyId)
    if (!existing || new Date(addedAt) > new Date(existing.addedAt)) {
      byId.set(item.storyId, { storyId: item.storyId, addedAt })
    }
  }
  return Array.from(byId.values()).sort(
    (first, second) => new Date(second.addedAt || 0) - new Date(first.addedAt || 0),
  )
}

export function readCachedFavorites() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) return []
    return normalizeEntries(JSON.parse(raw))
  } catch {
    return []
  }
}

function writeCachedFavorites(entries) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(normalizeEntries(entries)))
  } catch {
    // IndexedDB and in-memory state still work if localStorage is unavailable.
  }
}

export function readFavoriteTombstones() {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(FAVORITES_TOMBSTONES_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeFavoriteTombstones(tombstones) {
  if (typeof window === 'undefined') return
  try {
    if (Object.keys(tombstones).length === 0) {
      window.localStorage.removeItem(FAVORITES_TOMBSTONES_KEY)
    } else {
      window.localStorage.setItem(FAVORITES_TOMBSTONES_KEY, JSON.stringify(tombstones))
    }
  } catch {
    // Ignore storage errors for tombstones.
  }
}

export function clearFavoriteTombstones(storyIds = null) {
  if (storyIds === null) {
    writeFavoriteTombstones({})
    return
  }
  const current = readFavoriteTombstones()
  for (const id of storyIds) {
    delete current[id]
  }
  writeFavoriteTombstones(current)
}

function recordFavoriteTombstone(storyId, deletedAt = new Date().toISOString()) {
  const current = readFavoriteTombstones()
  current[storyId] = deletedAt
  writeFavoriteTombstones(current)
}

function readFavoritesDirty() {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(FAVORITES_DIRTY_KEY) === '1'
  } catch {
    return false
  }
}

function setFavoritesDirty(dirty) {
  if (typeof window === 'undefined') return
  try {
    if (dirty) window.localStorage.setItem(FAVORITES_DIRTY_KEY, '1')
    else window.localStorage.removeItem(FAVORITES_DIRTY_KEY)
  } catch {
    // Ignore storage errors for dirty flag.
  }
}

export function dispatchFavoritesUpdated(detail) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(FAVORITES_UPDATED_EVENT, { detail }))
}

export function removeCachedFavorite(storyId) {
  const current = readCachedFavorites()
  const next = current.filter((entry) => entry.storyId !== storyId)
  if (next.length !== current.length) {
    writeCachedFavorites(next)
    recordFavoriteTombstone(storyId)
  }
  return next
}

function replaceDatabaseFavorites(entries) {
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(FAVORITES_STORE)) {
      return Promise.resolve(entries)
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(FAVORITES_STORE, 'readwrite')
      const store = transaction.objectStore(FAVORITES_STORE)
      store.clear()
      for (const entry of entries) {
        store.put(entry)
      }
      transaction.oncomplete = () => resolve(entries)
      transaction.onerror = () => reject(transaction.error || new Error('Could not sync favorite stories.'))
      transaction.onabort = () => reject(transaction.error || new Error('Syncing favorite stories was interrupted.'))
    })
  })
}

function readDatabaseFavorites() {
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(FAVORITES_STORE)) {
      return Promise.resolve([])
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(FAVORITES_STORE, 'readonly')
      const request = transaction.objectStore(FAVORITES_STORE).getAll()
      request.onsuccess = () => resolve(normalizeEntries(request.result || []))
      request.onerror = () => reject(request.error || new Error('Could not load favorite stories.'))
      transaction.onabort = () => reject(transaction.error || new Error('Loading favorite stories was interrupted.'))
    })
  })
}

export async function replaceAllFavorites(entries) {
  const normalized = normalizeEntries(entries)
  writeCachedFavorites(normalized)
  setFavoritesDirty(false)
  try {
    await replaceDatabaseFavorites(normalized)
  } catch {
    setFavoritesDirty(true)
  }
  dispatchFavoritesUpdated({ entries: normalized })
  return normalized
}

export async function getAllFavorites() {
  const cached = readCachedFavorites()
  const isDirty = readFavoritesDirty()

  try {
    if (isDirty) {
      await replaceDatabaseFavorites(cached)
      setFavoritesDirty(false)
      return cached
    }

    const dbItems = await readDatabaseFavorites()
    if (dbItems.length > 0) {
      writeCachedFavorites(dbItems)
      return dbItems
    }
    if (cached.length > 0) {
      await replaceDatabaseFavorites(cached)
      return cached
    }
    return []
  } catch {
    return cached
  }
}

export async function toggleFavorite(storyId) {
  const current = readCachedFavorites()
  const exists = current.some((entry) => entry.storyId === storyId)
  const favorited = !exists
  const now = new Date().toISOString()
  const nextEntries = favorited
    ? normalizeEntries([{ storyId, addedAt: now }, ...current])
    : current.filter((entry) => entry.storyId !== storyId)

  if (favorited) {
    clearFavoriteTombstones([storyId])
  } else {
    recordFavoriteTombstone(storyId, now)
  }

  // Persist synchronously first so immediate refreshes or blocked DB upgrades never lose favorites.
  writeCachedFavorites(nextEntries)
  setFavoritesDirty(true)

  try {
    await replaceDatabaseFavorites(nextEntries)
    setFavoritesDirty(false)
  } catch {
    // Keep dirty flag set so IndexedDB catches up once any blocking tab closes.
  }

  dispatchFavoritesUpdated({ storyId, favorited, entries: nextEntries })
  notifyLocalDataChanged('favorites')
  return { storyId, favorited, entries: nextEntries }
}
