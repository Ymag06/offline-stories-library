import { FAVORITES_STORE, openLocalDatabase, PROGRESS_STORE, USER_STORIES_STORE } from './localDatabase.js'
import { dispatchFavoritesUpdated, removeCachedFavorite } from './favorites.js'
import { notifyLocalDataChanged } from './localProfile.js'

export const USER_STORIES_UPDATED_EVENT = 'story-library-user-stories-updated'
const STORY_TOMBSTONES_KEY = 'story-library-story-tombstones'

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

export async function getAllUserStories() {
  const database = await openLocalDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(USER_STORIES_STORE, 'readonly')
    const request = transaction.objectStore(USER_STORIES_STORE).getAll()
    request.onsuccess = () => {
      const stories = request.result || []
      stories.sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt))
      resolve(stories)
    }
    request.onerror = () => reject(request.error || new Error('Could not load your stories.'))
    transaction.onabort = () => reject(transaction.error || new Error('Loading your stories was interrupted.'))
  })
}

export async function saveUserStory(story) {
  const database = await openLocalDatabase()
  clearStoryTombstones([story.id])

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(USER_STORIES_STORE, 'readwrite')
    transaction.objectStore(USER_STORIES_STORE).put(story)
    transaction.oncomplete = () => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(USER_STORIES_UPDATED_EVENT))
      }
      notifyLocalDataChanged('stories')
      resolve(story)
    }
    transaction.onerror = () => reject(transaction.error || new Error('Could not save your story.'))
    transaction.onabort = () => reject(transaction.error || new Error('Saving your story was interrupted.'))
  })
}

export async function removeUserStory(storyId) {
  const database = await openLocalDatabase()
  const nextFavorites = removeCachedFavorite(storyId)
  recordStoryTombstone(storyId)

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([USER_STORIES_STORE, PROGRESS_STORE, FAVORITES_STORE], 'readwrite')
    transaction.objectStore(USER_STORIES_STORE).delete(storyId)
    transaction.objectStore(PROGRESS_STORE).delete(storyId)
    transaction.objectStore(FAVORITES_STORE).delete(storyId)
    transaction.oncomplete = () => {
      dispatchFavoritesUpdated({ storyId, favorited: false, entries: nextFavorites })
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(USER_STORIES_UPDATED_EVENT))
      }
      notifyLocalDataChanged('stories')
      resolve()
    }
    transaction.onerror = () => reject(transaction.error || new Error('Could not remove your story.'))
    transaction.onabort = () => reject(transaction.error || new Error('Removing your story was interrupted.'))
  })
}

export async function replaceAllUserStories(stories) {
  const database = await openLocalDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(USER_STORIES_STORE, 'readwrite')
    const store = transaction.objectStore(USER_STORIES_STORE)
    store.clear()
    for (const story of stories) {
      if (story && typeof story.id === 'string' && story.id) {
        store.put(story)
      }
    }
    transaction.oncomplete = () => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(USER_STORIES_UPDATED_EVENT))
      }
      resolve(stories)
    }
    transaction.onerror = () => reject(transaction.error || new Error('Could not sync your stories.'))
    transaction.onabort = () => reject(transaction.error || new Error('Syncing your stories was interrupted.'))
  })
}
