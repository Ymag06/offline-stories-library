import { FAVORITES_STORE, PROGRESS_STORE, runWithLocalDatabase, USER_STORIES_STORE } from './localDatabase.js'
import { dispatchFavoritesUpdated, removeCachedFavorite } from './favorites.js'
import { notifyLocalDataChanged } from './localProfile.js'

export const USER_STORIES_UPDATED_EVENT = 'story-library-user-stories-updated'
export const USER_STORIES_CACHE_KEY = 'story-library-user-stories-cache-v1'
const USER_STORIES_DIRTY_KEY = 'story-library-user-stories-dirty-v1'
const STORY_TOMBSTONES_KEY = 'story-library-story-tombstones'

function sortStories(stories) {
  return [...(stories || [])]
    .filter((story) => story && typeof story.id === 'string' && story.id)
    .sort((first, second) => new Date(second.updatedAt || 0) - new Date(first.updatedAt || 0))
}

function readCachedStories() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(USER_STORIES_CACHE_KEY)
    if (raw === null) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? sortStories(parsed) : []
  } catch {
    return null
  }
}

function writeCachedStories(stories) {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(USER_STORIES_CACHE_KEY, JSON.stringify(sortStories(stories)))
    return true
  } catch {
    // Uploaded base64 covers can occasionally exceed localStorage quota; IndexedDB remains primary.
    return false
  }
}

function readStoriesDirty() {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(USER_STORIES_DIRTY_KEY) === '1'
  } catch {
    return false
  }
}

function setStoriesDirty(dirty) {
  if (typeof window === 'undefined') return
  try {
    if (dirty) window.localStorage.setItem(USER_STORIES_DIRTY_KEY, '1')
    else window.localStorage.removeItem(USER_STORIES_DIRTY_KEY)
  } catch {
    // Ignore storage errors.
  }
}

function dispatchStoriesUpdated() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(USER_STORIES_UPDATED_EVENT))
}

export function readStoryTombstones() {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORY_TOMBSTONES_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeStoryTombstones(tombstones) {
  if (typeof window === 'undefined') return
  try {
    if (Object.keys(tombstones).length === 0) {
      window.localStorage.removeItem(STORY_TOMBSTONES_KEY)
    } else {
      window.localStorage.setItem(STORY_TOMBSTONES_KEY, JSON.stringify(tombstones))
    }
  } catch {
    // Ignore storage errors for story tombstones.
  }
}

export function clearStoryTombstones(storyIds = null) {
  if (storyIds === null) {
    writeStoryTombstones({})
    return
  }
  const current = readStoryTombstones()
  for (const id of storyIds) {
    delete current[id]
  }
  writeStoryTombstones(current)
}

function recordStoryTombstone(storyId, deletedAt = new Date().toISOString()) {
  const current = readStoryTombstones()
  current[storyId] = deletedAt
  writeStoryTombstones(current)
}

function readDatabaseStoriesAll() {
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(USER_STORIES_STORE)) {
      return Promise.resolve([])
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(USER_STORIES_STORE, 'readonly')
      const request = transaction.objectStore(USER_STORIES_STORE).getAll()
      request.onsuccess = () => resolve(sortStories(request.result || []))
      request.onerror = () => reject(request.error || new Error('Could not load your stories.'))
      transaction.onabort = () => reject(transaction.error || new Error('Loading your stories was interrupted.'))
    })
  })
}

function putDatabaseStory(story) {
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(USER_STORIES_STORE)) {
      return Promise.resolve(story)
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(USER_STORIES_STORE, 'readwrite')
      transaction.objectStore(USER_STORIES_STORE).put(story)
      transaction.oncomplete = () => resolve(story)
      transaction.onerror = () => reject(transaction.error || new Error('Could not save your story.'))
      transaction.onabort = () => reject(transaction.error || new Error('Saving your story was interrupted.'))
    })
  })
}

function deleteDatabaseStory(storyId) {
  return runWithLocalDatabase((database) => {
    const storeNames = [USER_STORIES_STORE, PROGRESS_STORE, FAVORITES_STORE].filter((name) =>
      database.objectStoreNames.contains(name),
    )
    if (storeNames.length === 0) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeNames, 'readwrite')
      for (const name of storeNames) {
        transaction.objectStore(name).delete(storyId)
      }
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error || new Error('Could not remove your story.'))
      transaction.onabort = () => reject(transaction.error || new Error('Removing your story was interrupted.'))
    })
  })
}

function replaceDatabaseStoriesAll(stories) {
  const validStories = sortStories(stories)
  return runWithLocalDatabase((database) => {
    if (!database.objectStoreNames.contains(USER_STORIES_STORE)) {
      return Promise.resolve(validStories)
    }
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(USER_STORIES_STORE, 'readwrite')
      const store = transaction.objectStore(USER_STORIES_STORE)
      store.clear()
      for (const story of validStories) {
        store.put(story)
      }
      transaction.oncomplete = () => resolve(validStories)
      transaction.onerror = () => reject(transaction.error || new Error('Could not sync your stories.'))
      transaction.onabort = () => reject(transaction.error || new Error('Syncing your stories was interrupted.'))
    })
  })
}

export async function getAllUserStories() {
  const cached = readCachedStories()
  const isDirty = readStoriesDirty()

  try {
    if (isDirty && cached !== null) {
      await replaceDatabaseStoriesAll(cached)
      setStoriesDirty(false)
      return cached
    }

    const dbStories = await readDatabaseStoriesAll()
    if (dbStories.length > 0) {
      writeCachedStories(dbStories)
      return dbStories
    }
    if (cached && cached.length > 0) {
      await replaceDatabaseStoriesAll(cached).catch(() => {})
      return cached
    }
    return []
  } catch {
    return cached || []
  }
}

export async function saveUserStory(story) {
  clearStoryTombstones([story.id])
  const currentCache = readCachedStories() || []
  const nextCache = sortStories([...currentCache.filter((item) => item.id !== story.id), story])
  const cachedOk = writeCachedStories(nextCache)
  setStoriesDirty(true)

  try {
    await putDatabaseStory(story)
    setStoriesDirty(false)
  } catch (error) {
    if (!cachedOk) throw error
  }

  dispatchStoriesUpdated()
  notifyLocalDataChanged('stories')
  return story
}

export async function removeUserStory(storyId) {
  const nextFavorites = removeCachedFavorite(storyId)
  recordStoryTombstone(storyId)
  const currentCache = readCachedStories() || []
  const nextCache = currentCache.filter((item) => item.id !== storyId)
  writeCachedStories(nextCache)
  setStoriesDirty(true)

  try {
    await deleteDatabaseStory(storyId)
    setStoriesDirty(false)
  } catch {
    // Keep dirty flag so IndexedDB catches up once available.
  }

  dispatchFavoritesUpdated({ storyId, favorited: false, entries: nextFavorites })
  dispatchStoriesUpdated()
  notifyLocalDataChanged('stories')
}

export async function replaceAllUserStories(stories) {
  const validStories = sortStories(stories)
  writeCachedStories(validStories)
  setStoriesDirty(true)

  try {
    await replaceDatabaseStoriesAll(validStories)
    setStoriesDirty(false)
  } catch {
    // Keep dirty flag so IndexedDB catches up cleanly later.
  }

  dispatchStoriesUpdated()
  return validStories
}
