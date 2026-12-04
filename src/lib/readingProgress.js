import { PROGRESS_STORE, runWithLocalDatabase } from './localDatabase.js'
import { notifyLocalDataChanged } from './localProfile.js'

export const PROGRESS_UPDATED_EVENT = 'story-library-progress-updated'
export const PROGRESS_CACHE_KEY = 'story-library-reading-progress-cache-v1'
const PROGRESS_DIRTY_KEY = 'story-library-reading-progress-dirty-v1'

function toNonNegativeInt(value) {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : null
}

function toPositiveInt(value) {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) && num >= 1 ? Math.floor(num) : null
}

export function normalizeReadingProgressRecord(record) {
  if (!record || typeof record !== 'object' || typeof record.storyId !== 'string' || !record.storyId) {
    return null
  }
  const lastPosition = toNonNegativeInt(record.lastPosition) ?? toNonNegativeInt(record.pageIndex) ?? 0
  const lastTextOffset = toNonNegativeInt(record.lastTextOffset) ?? toNonNegativeInt(record.textOffset)
  const sourcePageIndex = toNonNegativeInt(record.sourcePageIndex)
  const totalPages = toPositiveInt(record.totalPages)
  const audioPosition = Number(record.audioPosition)

  const normalized = {
    storyId: record.storyId,
    lastPosition,
    completed: Boolean(record.completed),
    lastOpenedAt: record.lastOpenedAt || new Date().toISOString(),
  }

  if (lastTextOffset !== null) normalized.lastTextOffset = lastTextOffset
  if (sourcePageIndex !== null) normalized.sourcePageIndex = sourcePageIndex
  if (totalPages !== null) normalized.totalPages = totalPages
  if (Number.isFinite(audioPosition) && audioPosition > 0) {
    normalized.audioPosition = audioPosition
  }
  if (typeof record.audioLanguage === 'string' && record.audioLanguage) {
    normalized.audioLanguage = record.audioLanguage
  }

  return normalized
}

function readCachedProgressMap() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(PROGRESS_CACHE_KEY)
    if (raw === null) return null
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeReadingProgressRecord).filter(Boolean)
  } catch {
    return null
  }
}

function writeCachedProgressList(records) {
  if (typeof window === 'undefined') return
  try {
    const normalized = (records || []).map(normalizeReadingProgressRecord).filter(Boolean)
    window.localStorage.setItem(PROGRESS_CACHE_KEY, JSON.stringify(normalized))
  } catch {
    // Ignore localStorage quota/privacy errors.
  }
}

function readProgressDirty() {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(PROGRESS_DIRTY_KEY) === '1'
  } catch {
    return false
  }
}

function setProgressDirty(dirty) {
  if (typeof window === 'undefined') return
  try {
    if (dirty) window.localStorage.setItem(PROGRESS_DIRTY_KEY, '1')
    else window.localStorage.removeItem(PROGRESS_DIRTY_KEY)
  } catch {
    // Ignore storage errors.
  }
}

function dispatchProgressUpdated(detail) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT, { detail }))
}

function readDatabaseProgressAll() {
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(PROGRESS_STORE)) {
      return Promise.resolve([])
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(PROGRESS_STORE, 'readonly')
      const request = transaction.objectStore(PROGRESS_STORE).getAll()
      request.onsuccess = () => {
        const records = (request.result || [])
          .map(normalizeReadingProgressRecord)
          .filter(Boolean)
        resolve(records)
      }
      request.onerror = () => reject(request.error || new Error('Could not read local progress.'))
      transaction.onabort = () => reject(transaction.error || new Error('Reading progress lookup was interrupted.'))
    })
  })
}

function putDatabaseProgress(normalized) {
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(PROGRESS_STORE)) {
      return Promise.resolve(normalized)
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(PROGRESS_STORE, 'readwrite')
      transaction.objectStore(PROGRESS_STORE).put(normalized)
      transaction.oncomplete = () => resolve(normalized)
      transaction.onerror = () => reject(transaction.error || new Error('Could not save local progress.'))
      transaction.onabort = () => reject(transaction.error || new Error('Saving reading progress was interrupted.'))
    })
  })
}

function replaceDatabaseProgressAll(normalizedRecords) {
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(PROGRESS_STORE)) {
      return Promise.resolve(normalizedRecords)
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(PROGRESS_STORE, 'readwrite')
      const store = transaction.objectStore(PROGRESS_STORE)
      store.clear()
      for (const record of normalizedRecords) {
        store.put(record)
      }
      transaction.oncomplete = () => resolve(normalizedRecords)
      transaction.onerror = () => reject(transaction.error || new Error('Could not sync local progress.'))
      transaction.onabort = () => reject(transaction.error || new Error('Syncing local progress was interrupted.'))
    })
  })
}

export async function getAllReadingProgress() {
  const cached = readCachedProgressMap()
  const isDirty = readProgressDirty()

  try {
    if (isDirty && cached !== null) {
      await replaceDatabaseProgressAll(cached)
      setProgressDirty(false)
      return cached
    }

    const dbRecords = await readDatabaseProgressAll()
    if (dbRecords.length > 0) {
      writeCachedProgressList(dbRecords)
      return dbRecords
    }
    if (cached && cached.length > 0) {
      await replaceDatabaseProgressAll(cached).catch(() => {})
      return cached
    }
    return []
  } catch {
    return cached || []
  }
}

export async function getReadingProgress(storyId) {
  if (!storyId) return null
  const all = await getAllReadingProgress()
  return all.find((record) => record.storyId === storyId) || null
}

export async function saveReadingProgress(progress) {
  const normalized = normalizeReadingProgressRecord(progress)
  if (!normalized) {
    throw new Error('Invalid reading progress record.')
  }

  const currentCache = readCachedProgressMap() || []
  const nextCache = [
    ...currentCache.filter((item) => item.storyId !== normalized.storyId),
    normalized,
  ]
  writeCachedProgressList(nextCache)
  setProgressDirty(true)

  try {
    await putDatabaseProgress(normalized)
    setProgressDirty(false)
  } catch {
    // Saved in localStorage cache; IndexedDB will catch up when available.
  }

  dispatchProgressUpdated({ storyId: normalized.storyId })
  notifyLocalDataChanged('progress')
  return normalized
}

export async function replaceAllReadingProgress(records) {
  const normalizedRecords = (records || [])
    .map(normalizeReadingProgressRecord)
    .filter(Boolean)

  writeCachedProgressList(normalizedRecords)
  setProgressDirty(true)

  try {
    await replaceDatabaseProgressAll(normalizedRecords)
    setProgressDirty(false)
  } catch {
    // Keep dirty flag so IndexedDB catches up once any stale handle clears.
  }

  dispatchProgressUpdated()
  return normalizedRecords
}
