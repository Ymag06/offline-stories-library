import { getAllFavorites, replaceAllFavorites } from './favorites.js'
import {
  createDefaultGardenState,
  getGardenState,
  mergeLearningGardenStates,
  replaceGardenState,
} from './garden.js'
import {
  notifyLocalDataChanged,
  readProfileAvatar,
  readProfileNickname,
  saveProfileAvatar,
  saveProfileNickname,
} from './localProfile.js'
import { getAllStoryQuizProgress, replaceAllStoryQuizProgress } from './quizProgress.js'
import {
  getAllReadingProgress,
  normalizeReadingProgressRecord,
  replaceAllReadingProgress,
} from './readingProgress.js'
import { getAllUserStories, replaceAllUserStories } from './userStories.js'

export const BACKUP_FORMAT = 'offline-story-library-backup'
export const BACKUP_VERSION = 1
const LAST_BACKUP_AT_KEY = 'story-library-last-backup-at'
const MAX_BACKUP_BYTES = 25 * 1024 * 1024
const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/i
const SAFE_LOCAL_COVER_PATTERN = /^\/?(covers|stories|home)\/[A-Za-z0-9/_-]+\.(webp|jpg|jpeg|png)$/i

function parseTimestamp(value) {
  const parsed = Date.parse(value || '')
  return Number.isFinite(parsed) ? parsed : 0
}

function toIsoOrNow(value) {
  return parseTimestamp(value) > 0 ? new Date(value).toISOString() : new Date().toISOString()
}

function sanitizeCoverImage(value) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (SAFE_DATA_IMAGE_PATTERN.test(trimmed) || SAFE_LOCAL_COVER_PATTERN.test(trimmed)) {
    return trimmed
  }
  return ''
}

function sanitizeUserStory(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = typeof raw.id === 'string' ? raw.id.trim() : ''
  const title = typeof raw.title === 'string' ? raw.title.trim() : ''
  if (!id || !title) return null

  const language = raw.language === 'my' ? 'my' : 'en'
  const createdAt = toIsoOrNow(raw.createdAt || raw.updatedAt)
  const updatedAt = toIsoOrNow(raw.updatedAt || raw.createdAt)
  const sanitized = {
    id,
    title: title.slice(0, 120),
    language,
    category: typeof raw.category === 'string' ? raw.category.slice(0, 80) : '',
    beginning: typeof raw.beginning === 'string' ? raw.beginning : '',
    middle: typeof raw.middle === 'string' ? raw.middle : '',
    ending: typeof raw.ending === 'string' ? raw.ending : '',
    createdAt,
    updatedAt,
  }

  const coverImage = sanitizeCoverImage(raw.coverImage)
  if (coverImage) {
    sanitized.coverImage = coverImage
  }
  if (typeof raw.coverPresetId === 'string' && raw.coverPresetId.trim()) {
    sanitized.coverPresetId = raw.coverPresetId.trim().slice(0, 64)
  }

  return sanitized
}

function sanitizeFavorite(raw) {
  if (!raw || typeof raw !== 'object') return null
  const storyId = typeof raw.storyId === 'string' ? raw.storyId.trim() : ''
  if (!storyId) return null
  return {
    storyId,
    addedAt: toIsoOrNow(raw.addedAt),
  }
}

function sanitizeQuizRecord(raw) {
  if (!raw || typeof raw !== 'object') return null
  const activeQuestionIds = Array.isArray(raw.activeQuestionIds)
    ? raw.activeQuestionIds.filter((item) => typeof item === 'string' && item.trim())
    : []
  const correctQuestionIds = Array.isArray(raw.correctQuestionIds)
    ? raw.correctQuestionIds.filter((item) => typeof item === 'string' && item.trim())
    : []
  const updatedAtNum = Number(raw.updatedAt)
  return {
    activeQuestionIds: Array.from(new Set(activeQuestionIds)),
    correctQuestionIds: Array.from(new Set(correctQuestionIds)),
    questionIndex: Math.max(0, Math.floor(Number(raw.questionIndex) || 0)),
    finished: Boolean(raw.finished),
    updatedAt: Number.isFinite(updatedAtNum) && updatedAtNum > 0 ? updatedAtNum : Date.now(),
  }
}

export function readLastBackupAt() {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(LAST_BACKUP_AT_KEY) || ''
  } catch {
    return ''
  }
}

function saveLastBackupAt(isoString = new Date().toISOString()) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LAST_BACKUP_AT_KEY, isoString)
  } catch {
    // Ignore localStorage quota/privacy errors.
  }
}

export function buildBackupFilename(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `ooyin-backup-${year}-${month}-${day}-${hours}${minutes}.json`
}

export async function createOfflineBackupPayload() {
  const [readingProgress, favorites, userStories, gardenState] = await Promise.all([
    getAllReadingProgress().catch(() => []),
    getAllFavorites().catch(() => []),
    getAllUserStories().catch(() => []),
    getGardenState().catch(() => createDefaultGardenState()),
  ])

  const quizProgress = getAllStoryQuizProgress()
  const exportedAt = new Date().toISOString()

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt,
    profile: {
      nickname: readProfileNickname(),
      avatarId: readProfileAvatar(),
    },
    readingProgress,
    favorites,
    userStories,
    gardenState,
    quizProgress,
  }
}

export function canUseNativeSavePicker() {
  return typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function'
}

function triggerBlobDownload(jsonString, filename) {
  const blob = new Blob([jsonString], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function saveOfflineBackupToDevice() {
  const payload = await createOfflineBackupPayload()
  const jsonString = JSON.stringify(payload, null, 2)
  const filename = buildBackupFilename()

  let method = 'download'
  if (canUseNativeSavePicker()) {
    try {
      const fileHandle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [
          {
            description: 'Offline Story Library Backup (.json)',
            accept: { 'application/json': ['.json'] },
          },
        ],
      })
      const writable = await fileHandle.createWritable()
      await writable.write(jsonString)
      await writable.close()
      method = 'picker'
    } catch (error) {
      if (error?.name === 'AbortError') {
        return { cancelled: true }
      }
      // Fall back to standard browser download if the native picker fails.
      triggerBlobDownload(jsonString, filename)
      method = 'download'
    }
  } else {
    triggerBlobDownload(jsonString, filename)
  }

  saveLastBackupAt(payload.exportedAt)
  return {
    cancelled: false,
    method,
    filename,
    exportedAt: payload.exportedAt,
    counts: {
      stories: payload.userStories.length,
      progress: payload.readingProgress.length,
      favorites: payload.favorites.length,
      learnings: Number(payload.gardenState?.completedLearningCount) || 0,
    },
  }
}

export function parseAndValidateBackupText(rawText) {
  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch {
    throw new Error('INVALID_BACKUP_JSON')
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    parsed.format !== BACKUP_FORMAT ||
    typeof parsed.version !== 'number' ||
    parsed.version < 1 ||
    parsed.version > BACKUP_VERSION
  ) {
    throw new Error('INVALID_BACKUP_FORMAT')
  }

  const readingProgress = Array.isArray(parsed.readingProgress)
    ? parsed.readingProgress.map(normalizeReadingProgressRecord).filter(Boolean)
    : []

  const favorites = Array.isArray(parsed.favorites)
    ? parsed.favorites.map(sanitizeFavorite).filter(Boolean)
    : []

  const userStories = Array.isArray(parsed.userStories)
    ? parsed.userStories.map(sanitizeUserStory).filter(Boolean)
    : []

  const gardenState =
    parsed.gardenState && typeof parsed.gardenState === 'object' ? parsed.gardenState : null

  const quizProgress = {}
  if (parsed.quizProgress && typeof parsed.quizProgress === 'object') {
    for (const [storyId, record] of Object.entries(parsed.quizProgress)) {
      if (typeof storyId !== 'string' || !storyId.trim()) continue
      const clean = sanitizeQuizRecord(record)
      if (clean) quizProgress[storyId.trim()] = clean
    }
  }

  const profile = {
    nickname:
      typeof parsed.profile?.nickname === 'string'
        ? parsed.profile.nickname.trim().slice(0, 24)
        : '',
    avatarId:
      typeof parsed.profile?.avatarId === 'string' ? parsed.profile.avatarId.trim().slice(0, 32) : '',
  }

  return {
    exportedAt: toIsoOrNow(parsed.exportedAt),
    profile,
    readingProgress,
    favorites,
    userStories,
    gardenState,
    quizProgress,
  }
}

export async function restoreOfflineBackupFile(file) {
  if (!file) {
    throw new Error('NO_FILE_SELECTED')
  }
  if (file.size > MAX_BACKUP_BYTES) {
    throw new Error('BACKUP_TOO_LARGE')
  }

  const rawText = await file.text()
  const incoming = parseAndValidateBackupText(rawText)

  const [localProgress, localFavorites, localStories, localGarden] = await Promise.all([
    getAllReadingProgress().catch(() => []),
    getAllFavorites().catch(() => []),
    getAllUserStories().catch(() => []),
    getGardenState().catch(() => createDefaultGardenState()),
  ])
  const localQuizMap = getAllStoryQuizProgress()

  // 1. Smart-merge reading progress (same rules as Cloud Sync)
  const localProgressById = new Map(localProgress.map((item) => [item.storyId, item]))
  const incomingProgressById = new Map(incoming.readingProgress.map((item) => [item.storyId, item]))
  const allProgressIds = new Set([...localProgressById.keys(), ...incomingProgressById.keys()])
  const mergedProgress = []

  for (const storyId of allProgressIds) {
    const local = localProgressById.get(storyId)
    const backup = incomingProgressById.get(storyId)
    if (local && !backup) {
      mergedProgress.push(local)
    } else if (backup && !local) {
      mergedProgress.push(backup)
    } else if (local && backup) {
      const localTime = parseTimestamp(local.lastOpenedAt)
      const backupTime = parseTimestamp(backup.lastOpenedAt)
      const newer = localTime >= backupTime ? local : backup
      const older = localTime >= backupTime ? backup : local
      const completed = Boolean(local.completed || backup.completed)
      const localPos = Number.isFinite(Number(local.lastPosition))
        ? Math.max(0, Math.floor(Number(local.lastPosition)))
        : 0
      const backupPos = Number.isFinite(Number(backup.lastPosition))
        ? Math.max(0, Math.floor(Number(backup.lastPosition)))
        : 0
      const newerPos = localTime >= backupTime ? localPos : backupPos
      const merged = {
        ...newer,
        completed,
        lastPosition: completed ? Math.max(localPos, backupPos) : newerPos,
      }
      const totalPages = newer.totalPages ?? older.totalPages
      const sourcePageIndex = newer.sourcePageIndex ?? older.sourcePageIndex
      const lastTextOffset = newer.lastTextOffset ?? older.lastTextOffset
      if (totalPages != null) merged.totalPages = totalPages
      if (sourcePageIndex != null) merged.sourcePageIndex = sourcePageIndex
      if (lastTextOffset != null) merged.lastTextOffset = lastTextOffset
      mergedProgress.push(merged)
    }
  }

  // 2. Smart-merge favorites (union by storyId, keeping newer timestamp)
  const localFavById = new Map(localFavorites.map((entry) => [entry.storyId, entry]))
  const incomingFavById = new Map(incoming.favorites.map((entry) => [entry.storyId, entry]))
  const allFavIds = new Set([...localFavById.keys(), ...incomingFavById.keys()])
  const mergedFavorites = []

  for (const storyId of allFavIds) {
    const localFav = localFavById.get(storyId)
    const backupFav = incomingFavById.get(storyId)
    if (localFav && !backupFav) {
      mergedFavorites.push(localFav)
    } else if (!localFav && backupFav) {
      mergedFavorites.push(backupFav)
    } else if (localFav && backupFav) {
      const winnerAddedAt =
        parseTimestamp(localFav.addedAt) >= parseTimestamp(backupFav.addedAt)
          ? toIsoOrNow(localFav.addedAt)
          : toIsoOrNow(backupFav.addedAt)
      mergedFavorites.push({ storyId, addedAt: winnerAddedAt })
    }
  }

  // 3. Smart-merge user-written stories (union by id, newer updatedAt wins on conflict)
  const localStoryById = new Map(localStories.map((story) => [story.id, story]))
  const incomingStoryById = new Map(incoming.userStories.map((story) => [story.id, story]))
  const allStoryIds = new Set([...localStoryById.keys(), ...incomingStoryById.keys()])
  const mergedStories = []

  for (const storyId of allStoryIds) {
    const localStory = localStoryById.get(storyId)
    const backupStory = incomingStoryById.get(storyId)
    if (localStory && !backupStory) {
      mergedStories.push(localStory)
    } else if (!localStory && backupStory) {
      mergedStories.push(backupStory)
    } else if (localStory && backupStory) {
      mergedStories.push(
        parseTimestamp(localStory.updatedAt) >= parseTimestamp(backupStory.updatedAt)
          ? localStory
          : backupStory,
      )
    }
  }

  // 4. Smart-merge Learning Garden state (monotonic union; tree never shrinks)
  const { merged: mergedGarden } = mergeLearningGardenStates(
    localGarden,
    incoming.gardenState,
    incoming.exportedAt,
  )

  // 5. Smart-merge Quiz progress (union of solved question IDs + newer attempt)
  const allQuizIds = new Set([
    ...Object.keys(localQuizMap || {}),
    ...Object.keys(incoming.quizProgress || {}),
  ])
  const mergedQuizMap = {}

  for (const storyId of allQuizIds) {
    const localQuiz = localQuizMap?.[storyId]
    const backupQuiz = incoming.quizProgress?.[storyId]
    if (localQuiz && !backupQuiz) {
      mergedQuizMap[storyId] = localQuiz
    } else if (!localQuiz && backupQuiz) {
      mergedQuizMap[storyId] = backupQuiz
    } else if (localQuiz && backupQuiz) {
      const localTime = Number(localQuiz.updatedAt) || 0
      const backupTime = Number(backupQuiz.updatedAt) || 0
      const newer = localTime >= backupTime ? localQuiz : backupQuiz
      const unionCorrect = Array.from(
        new Set([
          ...(Array.isArray(localQuiz.correctQuestionIds) ? localQuiz.correctQuestionIds : []),
          ...(Array.isArray(backupQuiz.correctQuestionIds) ? backupQuiz.correctQuestionIds : []),
        ]),
      )
      mergedQuizMap[storyId] = {
        activeQuestionIds: Array.isArray(newer.activeQuestionIds) ? newer.activeQuestionIds : [],
        correctQuestionIds: unionCorrect,
        questionIndex: Math.max(0, Number(newer.questionIndex) || 0),
        finished: Boolean(newer.finished),
        updatedAt: Math.max(localTime, backupTime) || Date.now(),
      }
    }
  }

  // 6. Fill empty local profile nickname/avatar from backup without overwriting existing name
  const currentNickname = readProfileNickname().trim()
  if (!currentNickname && incoming.profile.nickname) {
    saveProfileNickname(incoming.profile.nickname, { silent: true })
  }
  if (!currentNickname && incoming.profile.avatarId) {
    saveProfileAvatar(incoming.profile.avatarId, { silent: true })
  }

  // Persist merged data back to offline local stores
  replaceAllStoryQuizProgress(mergedQuizMap, { notifySync: false })
  await Promise.all([
    replaceAllReadingProgress(mergedProgress),
    replaceAllFavorites(mergedFavorites),
    replaceAllUserStories(mergedStories),
    replaceGardenState(mergedGarden, { notifySync: false }),
  ])

  notifyLocalDataChanged('backup-restore')

  return {
    restoredAt: new Date().toISOString(),
    exportedAt: incoming.exportedAt,
    counts: {
      stories: mergedStories.length,
      progress: mergedProgress.length,
      favorites: mergedFavorites.length,
      learnings: Number(mergedGarden?.completedLearningCount) || 0,
    },
  }
}
