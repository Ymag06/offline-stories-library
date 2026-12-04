import { openLocalDatabase, PROGRESS_STORE } from './localDatabase.js'
import { notifyLocalDataChanged } from './localProfile.js'

export const PROGRESS_UPDATED_EVENT = 'story-library-progress-updated'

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

export async function getReadingProgress(storyId) {
  const database = await openLocalDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(PROGRESS_STORE, 'readonly')
    const request = transaction.objectStore(PROGRESS_STORE).get(storyId)
    request.onsuccess = () => resolve(normalizeReadingProgressRecord(request.result))
    request.onerror = () => reject(request.error || new Error('Could not read local progress.'))
    transaction.onabort = () => reject(transaction.error || new Error('Reading progress lookup was interrupted.'))
  })
}

export async function getAllReadingProgress() {
  const database = await openLocalDatabase()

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
}

export async function saveReadingProgress(progress) {
  const normalized = normalizeReadingProgressRecord(progress)
  if (!normalized) {
    throw new Error('Invalid reading progress record.')
  }
  const database = await openLocalDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(PROGRESS_STORE, 'readwrite')
    transaction.objectStore(PROGRESS_STORE).put(normalized)
    transaction.oncomplete = () => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT, { detail: { storyId: normalized.storyId } }))
      }
      notifyLocalDataChanged('progress')
      resolve(normalized)
    }
    transaction.onerror = () => reject(transaction.error || new Error('Could not save local progress.'))
    transaction.onabort = () => reject(transaction.error || new Error('Saving reading progress was interrupted.'))
  })
}

export async function replaceAllReadingProgress(records) {
  const database = await openLocalDatabase()
  const normalizedRecords = (records || [])
    .map(normalizeReadingProgressRecord)
    .filter(Boolean)

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(PROGRESS_STORE, 'readwrite')
    const store = transaction.objectStore(PROGRESS_STORE)
    store.clear()
    for (const record of normalizedRecords) {
      store.put(record)
    }
    transaction.oncomplete = () => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT))
      }
      resolve(normalizedRecords)
    }
    transaction.onerror = () => reject(transaction.error || new Error('Could not sync local progress.'))
    transaction.onabort = () => reject(transaction.error || new Error('Syncing local progress was interrupted.'))
  })
}
