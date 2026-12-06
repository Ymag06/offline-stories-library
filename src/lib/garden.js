import {
  GARDEN_REWARD_PROGRESSION,
  getAnimalCompanion,
  getGardenRewardById,
  getGardenRewardForCount,
} from '../data/gardenCatalog.js'
import { stories as builtInStories } from '../data/stories.js'
import { getStoryChallenge } from '../data/storyChallenges/index.js'
import { GARDEN_STORE, openLocalDatabase, POINTS_STORE } from './localDatabase.js'
import { notifyLocalDataChanged } from './localProfile.js'
import { getQuizCardStatus } from './quizProgress.js'
import { getAllReadingProgress } from './readingProgress.js'
import { getAllUserStories } from './userStories.js'

export const GARDEN_UPDATED_EVENT = 'story-library-garden-updated'
export const GARDEN_CACHE_KEY = 'story-library-garden-cache-v4'
const LEGACY_GARDEN_CACHE_KEY_V3 = 'story-library-garden-cache-v3'
const LEGACY_GARDEN_CACHE_KEY = 'story-library-garden-cache-v2'
export const LEARNING_GARDEN_SCHEMA_VERSION = 4
export const MAX_WRITTEN_STORY_GARDEN_CREDITS = 3

const GARDEN_RECORD_ID = 'garden'

const BUILT_IN_STORY_IDS = new Set(builtInStories.map((story) => story.id))
const QUIZ_ELIGIBLE_STORY_IDS = builtInStories
  .filter((story) => Boolean(getStoryChallenge(story.id)))
  .map((story) => story.id)

let gardenOpQueue = Promise.resolve()

function enqueueGardenOp(operation) {
  const next = gardenOpQueue.then(operation, operation)
  gardenOpQueue = next.catch(() => {})
  return next
}

export function isBuiltInGardenStory(storyId) {
  return Boolean(storyId && BUILT_IN_STORY_IDS.has(storyId))
}

export function isQuizEligibleStory(storyId) {
  return Boolean(storyId && BUILT_IN_STORY_IDS.has(storyId) && getStoryChallenge(storyId))
}

// Retained for callers checking whether a story contributes to Learning Garden progress.
export function isLearningEligibleStory(storyId) {
  return isBuiltInGardenStory(storyId)
}

export function makeStoryActivityId(storyId) {
  return `story:${storyId}`
}

export function makeReadActivityId(storyId) {
  return `read:${storyId}`
}

export function makeQuizActivityId(storyId) {
  return `quiz:${storyId}`
}

export function makeWriteActivityId(storyId) {
  return `write:${storyId}`
}

export function parseActivityToken(token) {
  if (typeof token !== 'string') return null
  if (token.startsWith('story:')) {
    const storyId = token.slice(6)
    return isBuiltInGardenStory(storyId) ? { activityType: 'story', storyId } : null
  }
  if (token.startsWith('read:')) {
    const storyId = token.slice(5)
    return isBuiltInGardenStory(storyId) ? { activityType: 'read', storyId } : null
  }
  if (token.startsWith('quiz:')) {
    const storyId = token.slice(5)
    return isQuizEligibleStory(storyId) ? { activityType: 'quiz', storyId } : null
  }
  if (token.startsWith('write:')) {
    const storyId = token.slice(6).trim()
    return storyId ? { activityType: 'write', storyId } : null
  }
  return null
}

export function createDefaultGardenState() {
  return {
    id: GARDEN_RECORD_ID,
    schemaVersion: LEARNING_GARDEN_SCHEMA_VERSION,
    completedLearningCount: 0,
    completedLearningIds: [],
    completedStoryReads: [],
    completedStoryQuizzes: [],
    completedStoryWrites: [],
    unlockedRewards: [],
    gardenItems: [],
    pendingAnimationRewardId: null,
    updatedAt: '',
  }
}

function uniqueStringArray(list) {
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const result = []
  for (const item of list) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item)
      result.push(item)
    }
  }
  return result
}

function buildRewardsForLearnings(
  completedLearningIds,
  existingItems = [],
  fallbackTimestamp = '',
  storyTitlesByActivity = null,
) {
  const existingByActivity = new Map()
  const existingByStoryAndType = new Map()
  const existingByReward = new Map()

  if (Array.isArray(existingItems)) {
    for (const item of existingItems) {
      if (!item || typeof item !== 'object') continue
      if (typeof item.activityId === 'string' && item.activityId && !existingByActivity.has(item.activityId)) {
        existingByActivity.set(item.activityId, item)
      }
      if (typeof item.storyId === 'string' && item.storyId) {
        const key = `${item.activityType || 'read'}:${item.storyId}`
        if (!existingByStoryAndType.has(key)) {
          existingByStoryAndType.set(key, item)
        }
        const storyKey = `story:${item.storyId}`
        if (!existingByStoryAndType.has(storyKey)) {
          existingByStoryAndType.set(storyKey, item)
        }
      }
      if (typeof item.rewardId === 'string' && item.rewardId && !existingByReward.has(item.rewardId)) {
        existingByReward.set(item.rewardId, item)
      }
    }
  }

  const unlockedRewards = []
  const gardenItems = []
  const maxConfigured = GARDEN_REWARD_PROGRESSION.length
  const totalCount = completedLearningIds.length

  for (let index = 0; index < totalCount; index += 1) {
    const learningNumber = index + 1
    if (learningNumber > maxConfigured) break
    const activityId = completedLearningIds[index]
    const parsed = parseActivityToken(activityId)
    if (!parsed) continue
    const reward = getGardenRewardForCount(learningNumber)
    if (!reward) continue

    const prev =
      existingByActivity.get(activityId) ||
      existingByStoryAndType.get(activityId) ||
      existingByReward.get(reward.id) ||
      null

    const resolvedTitle =
      (storyTitlesByActivity && typeof storyTitlesByActivity.get(activityId) === 'string'
        ? storyTitlesByActivity.get(activityId).trim()
        : '') ||
      (typeof prev?.storyTitle === 'string' ? prev.storyTitle.trim() : '')

    unlockedRewards.push(reward.id)
    gardenItems.push({
      rewardId: reward.id,
      learningNumber,
      activityId,
      activityType: parsed.activityType,
      storyId: parsed.storyId,
      ...(resolvedTitle ? { storyTitle: resolvedTitle } : {}),
      unlockedAt:
        typeof prev?.unlockedAt === 'string' && prev.unlockedAt
          ? prev.unlockedAt
          : fallbackTimestamp || new Date().toISOString(),
    })
  }

  return { unlockedRewards, gardenItems }
}

export function normalizeGardenState(raw) {
  const fallback = createDefaultGardenState()
  if (!raw || typeof raw !== 'object') return fallback

  // Older v1 seed-bag/shop states do not carry learning-garden arrays; start fresh cleanly.
  const hasLearningFields =
    Number(raw.schemaVersion) >= 2 ||
    Array.isArray(raw.completedLearningIds) ||
    Array.isArray(raw.gardenItems) ||
    Array.isArray(raw.completedStoryReads) ||
    Array.isArray(raw.completedStoryQuizzes) ||
    Array.isArray(raw.completedStoryWrites) ||
    typeof raw.completedLearningCount === 'number'

  if (!hasLearningFields) {
    return fallback
  }

  const readSet = new Set(
    uniqueStringArray(raw.completedStoryReads).filter((id) => isBuiltInGardenStory(id)),
  )
  const quizSet = new Set(
    uniqueStringArray(raw.completedStoryQuizzes).filter((id) => isQuizEligibleStory(id)),
  )
  const writeSet = new Set()

  // Extract any completed reads/quizzes implied by legacy or current tokens.
  const rawTokens = uniqueStringArray(raw.completedLearningIds)
  for (const rawEntry of rawTokens) {
    if (rawEntry.startsWith('story:')) {
      const storyId = rawEntry.slice(6)
      if (isBuiltInGardenStory(storyId)) readSet.add(storyId)
      if (isQuizEligibleStory(storyId)) quizSet.add(storyId)
    } else if (rawEntry.startsWith('read:')) {
      const storyId = rawEntry.slice(5)
      if (isBuiltInGardenStory(storyId)) readSet.add(storyId)
    } else if (rawEntry.startsWith('quiz:')) {
      const storyId = rawEntry.slice(5)
      if (isQuizEligibleStory(storyId)) quizSet.add(storyId)
    } else if (!rawEntry.startsWith('write:')) {
      if (isBuiltInGardenStory(rawEntry)) readSet.add(rawEntry)
      if (isQuizEligibleStory(rawEntry)) quizSet.add(rawEntry)
    }
  }

  const orderedActivityIds = []
  const activitySet = new Set()

  const addQualifiedActivity = (token) => {
    const parsed = parseActivityToken(token)
    if (!parsed) return
    if (parsed.activityType === 'write') {
      if (!writeSet.has(parsed.storyId) && writeSet.size >= MAX_WRITTEN_STORY_GARDEN_CREDITS) {
        return
      }
      writeSet.add(parsed.storyId)
      const writeToken = makeWriteActivityId(parsed.storyId)
      if (!activitySet.has(writeToken)) {
        activitySet.add(writeToken)
        orderedActivityIds.push(writeToken)
      }
      return
    }

    const storyId = parsed.storyId
    if (isQuizEligibleStory(storyId)) {
      // Stories with a quiz only unlock a garden reward once BOTH the story and its quiz are completed.
      if (!readSet.has(storyId) || !quizSet.has(storyId)) return
      const storyToken = makeStoryActivityId(storyId)
      if (!activitySet.has(storyToken)) {
        activitySet.add(storyToken)
        orderedActivityIds.push(storyToken)
      }
      return
    }

    if (isBuiltInGardenStory(storyId) && readSet.has(storyId)) {
      const readToken = makeReadActivityId(storyId)
      if (!activitySet.has(readToken)) {
        activitySet.add(readToken)
        orderedActivityIds.push(readToken)
      }
    }
  }

  // Preserve previously recorded order wherever both requirements are met.
  for (const rawEntry of rawTokens) {
    if (
      rawEntry.startsWith('story:') ||
      rawEntry.startsWith('read:') ||
      rawEntry.startsWith('quiz:') ||
      rawEntry.startsWith('write:')
    ) {
      addQualifiedActivity(rawEntry)
    } else if (isBuiltInGardenStory(rawEntry)) {
      addQualifiedActivity(makeStoryActivityId(rawEntry))
    }
  }

  // Ensure every fully completed story (read + quiz when quiz exists), non-quiz read, and written story (up to cap) is included.
  for (const storyId of readSet) {
    if (isQuizEligibleStory(storyId)) {
      if (quizSet.has(storyId)) {
        addQualifiedActivity(makeStoryActivityId(storyId))
      }
    } else {
      addQualifiedActivity(makeReadActivityId(storyId))
    }
  }
  for (const storyId of uniqueStringArray(raw.completedStoryWrites)) {
    addQualifiedActivity(makeWriteActivityId(storyId))
  }

  const { unlockedRewards, gardenItems } = buildRewardsForLearnings(
    orderedActivityIds,
    raw.gardenItems,
    typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  )

  const pendingAnimationRewardId =
    typeof raw.pendingAnimationRewardId === 'string' &&
    unlockedRewards.includes(raw.pendingAnimationRewardId) &&
    getGardenRewardById(raw.pendingAnimationRewardId)
      ? raw.pendingAnimationRewardId
      : null

  return {
    id: GARDEN_RECORD_ID,
    schemaVersion: LEARNING_GARDEN_SCHEMA_VERSION,
    completedLearningCount: orderedActivityIds.length,
    completedLearningIds: orderedActivityIds,
    completedStoryReads: [...readSet],
    completedStoryQuizzes: [...quizSet],
    completedStoryWrites: [...writeSet],
    unlockedRewards,
    gardenItems,
    pendingAnimationRewardId,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  }
}

export function isGardenStateCustomized(state) {
  if (!state) return false
  const normalized = normalizeGardenState(state)
  return (
    normalized.completedLearningCount > 0 ||
    normalized.completedStoryReads.length > 0 ||
    normalized.completedStoryQuizzes.length > 0 ||
    normalized.completedStoryWrites.length > 0 ||
    Boolean(normalized.updatedAt)
  )
}

function dispatchGardenUpdate(state) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GARDEN_UPDATED_EVENT, { detail: { state } }))
  }
}

export function readCachedGardenState() {
  if (typeof window === 'undefined') return null
  try {
    const raw =
      window.localStorage.getItem(GARDEN_CACHE_KEY) ||
      window.localStorage.getItem(LEGACY_GARDEN_CACHE_KEY_V3) ||
      window.localStorage.getItem(LEGACY_GARDEN_CACHE_KEY)
    if (!raw) return null
    return normalizeGardenState(JSON.parse(raw))
  } catch {
    return null
  }
}

function writeCachedGardenState(state) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(GARDEN_CACHE_KEY, JSON.stringify(normalizeGardenState(state)))
  } catch {
    // Ignore localStorage quota/privacy errors.
  }
}

function getStoreFromRecord(database, storeName) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const request = transaction.objectStore(storeName).get(GARDEN_RECORD_ID)
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error || new Error('Could not read garden state.'))
  })
}

function putStoreRecord(database, storeName, record) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).put(record)
    transaction.oncomplete = () => resolve(record)
    transaction.onerror = () => reject(transaction.error || new Error('Could not save garden state.'))
    transaction.onabort = () => reject(transaction.error || new Error('Saving garden state was interrupted.'))
  })
}

function parseUpdatedAt(record) {
  const value = typeof record === 'string' ? record : record?.updatedAt || ''
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function pickFresherRecord(dbRecord, cachedRecord) {
  const normDb = dbRecord ? normalizeGardenState(dbRecord) : null
  const normCached = cachedRecord ? normalizeGardenState(cachedRecord) : null

  if (normDb && normCached) {
    if (normCached.completedLearningCount > normDb.completedLearningCount) return normCached
    if (normDb.completedLearningCount > normCached.completedLearningCount) return normDb
    return parseUpdatedAt(normCached) > parseUpdatedAt(normDb) ? normCached : normDb
  }
  return normDb || normCached || null
}

async function readRawGardenState() {
  const cached = readCachedGardenState()
  try {
    const database = await openLocalDatabase()
    if (database.objectStoreNames.contains(GARDEN_STORE)) {
      const fromGardenStore = await getStoreFromRecord(database, GARDEN_STORE)
      if (fromGardenStore) return pickFresherRecord(fromGardenStore, cached)
      if (database.objectStoreNames.contains(POINTS_STORE)) {
        const legacyFallback = await getStoreFromRecord(database, POINTS_STORE)
        if (legacyFallback) return pickFresherRecord(legacyFallback, cached)
      }
      return cached
    }
    if (database.objectStoreNames.contains(POINTS_STORE)) {
      const fromFallback = await getStoreFromRecord(database, POINTS_STORE)
      return pickFresherRecord(fromFallback, cached)
    }
    return cached
  } catch {
    return cached
  }
}

async function writeGardenStateUnlocked(state, { notifySync = true } = {}) {
  const normalized = normalizeGardenState(state)
  writeCachedGardenState(normalized)

  try {
    const database = await openLocalDatabase()
    if (database.objectStoreNames.contains(GARDEN_STORE)) {
      await putStoreRecord(database, GARDEN_STORE, normalized)
    } else if (database.objectStoreNames.contains(POINTS_STORE)) {
      await putStoreRecord(database, POINTS_STORE, normalized)
    }
  } catch {
    // Saved safely in localStorage fallback so the garden never breaks offline.
  }

  dispatchGardenUpdate(normalized)
  if (notifySync) notifyLocalDataChanged('garden')
  return normalized
}

async function reconcileWithLocalProgress(state) {
  const [progressList, userStories] = await Promise.all([
    getAllReadingProgress().catch(() => []),
    getAllUserStories().catch(() => []),
  ])
  const nextReads = new Set(state.completedStoryReads)
  const nextQuizzes = new Set(state.completedStoryQuizzes)
  const nextWrites = new Set(state.completedStoryWrites)
  const nextLearningIds = [...state.completedLearningIds]
  const learningSet = new Set(nextLearningIds)
  const storyTitlesByActivity = new Map()
  let changed = false

  for (const record of progressList) {
    if (record?.completed && isBuiltInGardenStory(record?.storyId)) {
      if (!nextReads.has(record.storyId)) {
        nextReads.add(record.storyId)
        changed = true
      }
    }
  }

  // Check quiz progress across ALL quiz-eligible built-in stories regardless of reading order.
  for (const storyId of QUIZ_ELIGIBLE_STORY_IDS) {
    const challenge = getStoryChallenge(storyId)
    if (!challenge) continue
    const cardStatus = getQuizCardStatus(storyId, challenge)
    if (cardStatus.status === 'completed') {
      if (!nextQuizzes.has(storyId)) {
        nextQuizzes.add(storyId)
        changed = true
      }
    }
  }

  // Unlock a story's garden stage only after both the story and its related quiz (when one exists) are finished.
  for (const storyId of nextReads) {
    if (isQuizEligibleStory(storyId)) {
      if (!nextQuizzes.has(storyId)) continue
      const token = makeStoryActivityId(storyId)
      if (!learningSet.has(token)) {
        learningSet.add(token)
        nextLearningIds.push(token)
        changed = true
      }
    } else {
      const token = makeReadActivityId(storyId)
      if (!learningSet.has(token)) {
        learningSet.add(token)
        nextLearningIds.push(token)
        changed = true
      }
    }
  }

  // Backfill up to MAX_WRITTEN_STORY_GARDEN_CREDITS saved user stories (oldest first) without shrinking on delete.
  const chronologicalUserStories = [...userStories].sort(
    (a, b) => Date.parse(a?.createdAt || a?.updatedAt || '') - Date.parse(b?.createdAt || b?.updatedAt || ''),
  )
  for (const story of chronologicalUserStories) {
    if (!story?.id) continue
    const token = makeWriteActivityId(story.id)
    if (typeof story.title === 'string' && story.title.trim()) {
      storyTitlesByActivity.set(token, story.title.trim())
    }
    if (nextWrites.has(story.id)) {
      if (!learningSet.has(token)) {
        learningSet.add(token)
        nextLearningIds.push(token)
        changed = true
      }
      continue
    }
    if (nextWrites.size >= MAX_WRITTEN_STORY_GARDEN_CREDITS) continue
    nextWrites.add(story.id)
    if (!learningSet.has(token)) {
      learningSet.add(token)
      nextLearningIds.push(token)
    }
    changed = true
  }

  if (!changed) return { state, changed: false }

  const now = new Date().toISOString()
  const { unlockedRewards, gardenItems } = buildRewardsForLearnings(
    nextLearningIds,
    state.gardenItems,
    now,
    storyTitlesByActivity,
  )

  return {
    changed: true,
    state: normalizeGardenState({
      ...state,
      completedStoryReads: [...nextReads],
      completedStoryQuizzes: [...nextQuizzes],
      completedStoryWrites: [...nextWrites],
      completedLearningIds: nextLearningIds,
      completedLearningCount: nextLearningIds.length,
      unlockedRewards,
      gardenItems,
      updatedAt: now,
    }),
  }
}

async function readGardenStateUnlocked({ syncFromLocalHistory = false } = {}) {
  const raw = await readRawGardenState()
  const needsMigrationWrite = Boolean(raw && Number(raw.schemaVersion) < LEARNING_GARDEN_SCHEMA_VERSION)
  let state = raw ? normalizeGardenState(raw) : createDefaultGardenState()
  let dirty = !raw || needsMigrationWrite

  if (syncFromLocalHistory) {
    const reconciled = await reconcileWithLocalProgress(state)
    if (reconciled.changed) {
      state = reconciled.state
      dirty = true
    }
  }

  if (dirty) {
    return writeGardenStateUnlocked(state, { notifySync: Boolean(raw) })
  }

  writeCachedGardenState(state)
  return state
}

export function getGardenState({ syncFromLocalHistory = false } = {}) {
  return enqueueGardenOp(() => readGardenStateUnlocked({ syncFromLocalHistory }))
}

export function replaceGardenState(nextState, { notifySync = false } = {}) {
  return enqueueGardenOp(() => writeGardenStateUnlocked(nextState, { notifySync }))
}

function recordActivityCompletion(state, storyId, activityType, storyTitle = '') {
  const isRead = activityType === 'read'
  const isQuiz = activityType === 'quiz'
  const isWrite = activityType === 'write'
  const eligible = isRead
    ? isBuiltInGardenStory(storyId)
    : isQuiz
      ? isQuizEligibleStory(storyId)
      : isWrite && Boolean(typeof storyId === 'string' && storyId.trim())
  const hasQuiz = isQuizEligibleStory(storyId)

  if (!eligible) {
    return {
      changed: false,
      nextState: state,
      eligible: false,
      activityType,
      learningCompleted: false,
      newlyUnlocked: false,
      alreadyCompletedActivity: false,
      alreadyCompletedLearning: false,
      needsQuiz: false,
      needsStoryRead: false,
      writeCapReached: false,
      maxStageReached: false,
      hasQuiz,
      storyReadCompleted: state.completedStoryReads.includes(storyId),
      quizCompleted: state.completedStoryQuizzes.includes(storyId),
      completedWritesCount: state.completedStoryWrites.length,
      completedLearningCount: state.completedLearningCount,
      unlockedStageCount: state.unlockedRewards.length,
      reward: null,
      companion: null,
    }
  }

  const token = isWrite
    ? makeWriteActivityId(storyId)
    : hasQuiz
      ? makeStoryActivityId(storyId)
      : makeReadActivityId(storyId)
  const alreadyCompletedLearning = state.completedLearningIds.includes(token)
  const hadRead = state.completedStoryReads.includes(storyId)
  const hadQuiz = state.completedStoryQuizzes.includes(storyId)
  const alreadyCompletedActivity = isWrite
    ? alreadyCompletedLearning
    : isRead
      ? hadRead
      : hadQuiz

  if (alreadyCompletedLearning) {
    return {
      changed: false,
      nextState: state,
      eligible: true,
      activityType,
      learningCompleted: true,
      newlyUnlocked: false,
      alreadyCompletedActivity: true,
      alreadyCompletedLearning: true,
      needsQuiz: false,
      needsStoryRead: false,
      writeCapReached: isWrite && state.completedStoryWrites.length >= MAX_WRITTEN_STORY_GARDEN_CREDITS,
      maxStageReached: state.unlockedRewards.length >= GARDEN_REWARD_PROGRESSION.length,
      hasQuiz,
      storyReadCompleted: hadRead,
      quizCompleted: hadQuiz,
      completedWritesCount: state.completedStoryWrites.length,
      completedLearningCount: state.completedLearningCount,
      unlockedStageCount: state.unlockedRewards.length,
      reward: null,
      companion: null,
    }
  }

  if (isWrite && state.completedStoryWrites.length >= MAX_WRITTEN_STORY_GARDEN_CREDITS) {
    return {
      changed: false,
      nextState: state,
      eligible: true,
      activityType,
      learningCompleted: false,
      newlyUnlocked: false,
      alreadyCompletedActivity: false,
      alreadyCompletedLearning: false,
      needsQuiz: false,
      needsStoryRead: false,
      writeCapReached: true,
      maxStageReached: state.unlockedRewards.length >= GARDEN_REWARD_PROGRESSION.length,
      hasQuiz: false,
      storyReadCompleted: false,
      quizCompleted: false,
      completedWritesCount: state.completedStoryWrites.length,
      completedLearningCount: state.completedLearningCount,
      unlockedStageCount: state.unlockedRewards.length,
      reward: null,
      companion: null,
    }
  }

  const now = new Date().toISOString()
  const readSet = new Set(state.completedStoryReads)
  const quizSet = new Set(state.completedStoryQuizzes)
  const writeSet = new Set(state.completedStoryWrites)
  if (isRead) readSet.add(storyId)
  else if (isQuiz) quizSet.add(storyId)
  else if (isWrite) writeSet.add(storyId)

  // Stories with a quiz require BOTH reading the story and finishing its quiz before unlocking a garden stage.
  if (!isWrite && hasQuiz && (!readSet.has(storyId) || !quizSet.has(storyId))) {
    const didChange = !alreadyCompletedActivity
    const partialState = didChange
      ? normalizeGardenState({
          ...state,
          completedStoryReads: [...readSet],
          completedStoryQuizzes: [...quizSet],
          completedStoryWrites: [...writeSet],
          updatedAt: now,
        })
      : state

    return {
      changed: didChange,
      nextState: partialState,
      eligible: true,
      activityType,
      learningCompleted: false,
      newlyUnlocked: false,
      alreadyCompletedActivity,
      alreadyCompletedLearning: false,
      needsQuiz: readSet.has(storyId) && !quizSet.has(storyId),
      needsStoryRead: quizSet.has(storyId) && !readSet.has(storyId),
      writeCapReached: false,
      maxStageReached: partialState.unlockedRewards.length >= GARDEN_REWARD_PROGRESSION.length,
      hasQuiz,
      storyReadCompleted: readSet.has(storyId),
      quizCompleted: quizSet.has(storyId),
      completedWritesCount: writeSet.size,
      completedLearningCount: partialState.completedLearningCount,
      unlockedStageCount: partialState.unlockedRewards.length,
      reward: null,
      companion: null,
    }
  }

  const nextLearningIds = [...state.completedLearningIds, token]
  const nextLearningNumber = nextLearningIds.length
  const reward = getGardenRewardForCount(nextLearningNumber)
  const companion = reward ? getAnimalCompanion(reward.companionId) : null
  const storyTitlesByActivity =
    typeof storyTitle === 'string' && storyTitle.trim()
      ? new Map([[token, storyTitle.trim()]])
      : null
  const { unlockedRewards, gardenItems } = buildRewardsForLearnings(
    nextLearningIds,
    state.gardenItems,
    now,
    storyTitlesByActivity,
  )

  const nextState = normalizeGardenState({
    ...state,
    completedStoryReads: [...readSet],
    completedStoryQuizzes: [...quizSet],
    completedStoryWrites: [...writeSet],
    completedLearningIds: nextLearningIds,
    completedLearningCount: nextLearningIds.length,
    unlockedRewards,
    gardenItems,
    pendingAnimationRewardId: reward?.id || state.pendingAnimationRewardId,
    updatedAt: now,
  })

  return {
    changed: true,
    nextState,
    eligible: true,
    activityType: isWrite ? 'write' : hasQuiz ? 'story' : 'read',
    learningCompleted: true,
    newlyUnlocked: Boolean(reward),
    alreadyCompletedActivity: false,
    alreadyCompletedLearning: false,
    needsQuiz: false,
    needsStoryRead: false,
    writeCapReached: isWrite && writeSet.size >= MAX_WRITTEN_STORY_GARDEN_CREDITS,
    maxStageReached: !reward,
    hasQuiz,
    storyReadCompleted: readSet.has(storyId),
    quizCompleted: quizSet.has(storyId),
    completedWritesCount: writeSet.size,
    completedLearningCount: nextState.completedLearningCount,
    unlockedStageCount: nextState.unlockedRewards.length,
    reward,
    companion,
  }
}

export function recordStoryReadCompleted(storyId) {
  if (!isBuiltInGardenStory(storyId)) {
    return Promise.resolve({
      eligible: false,
      activityType: 'read',
      learningCompleted: false,
      newlyUnlocked: false,
      alreadyCompletedActivity: false,
      alreadyCompletedLearning: false,
      maxStageReached: false,
      hasQuiz: false,
      storyReadCompleted: false,
      quizCompleted: false,
      completedLearningCount: 0,
      unlockedStageCount: 0,
      reward: null,
      companion: null,
      state: createDefaultGardenState(),
    })
  }

  return enqueueGardenOp(async () => {
    const current = await readGardenStateUnlocked({ syncFromLocalHistory: false })
    const outcome = recordActivityCompletion(current, storyId, 'read')
    const savedState = outcome.changed
      ? await writeGardenStateUnlocked(outcome.nextState)
      : current
    return { ...outcome, state: savedState }
  })
}

export function recordStoryQuizCompleted(storyId) {
  if (!isQuizEligibleStory(storyId)) {
    return Promise.resolve({
      eligible: false,
      activityType: 'quiz',
      learningCompleted: false,
      newlyUnlocked: false,
      alreadyCompletedActivity: false,
      alreadyCompletedLearning: false,
      writeCapReached: false,
      maxStageReached: false,
      hasQuiz: false,
      storyReadCompleted: false,
      quizCompleted: false,
      completedWritesCount: 0,
      completedLearningCount: 0,
      unlockedStageCount: 0,
      reward: null,
      companion: null,
      state: createDefaultGardenState(),
    })
  }

  return enqueueGardenOp(async () => {
    const current = await readGardenStateUnlocked({ syncFromLocalHistory: false })
    const outcome = recordActivityCompletion(current, storyId, 'quiz')
    const savedState = outcome.changed
      ? await writeGardenStateUnlocked(outcome.nextState)
      : current
    return { ...outcome, state: savedState }
  })
}

export function recordUserStoryWritten(storyId, storyTitle = '') {
  if (typeof storyId !== 'string' || !storyId.trim()) {
    return Promise.resolve({
      eligible: false,
      activityType: 'write',
      learningCompleted: false,
      newlyUnlocked: false,
      alreadyCompletedActivity: false,
      alreadyCompletedLearning: false,
      writeCapReached: false,
      maxStageReached: false,
      hasQuiz: false,
      storyReadCompleted: false,
      quizCompleted: false,
      completedWritesCount: 0,
      completedLearningCount: 0,
      unlockedStageCount: 0,
      reward: null,
      companion: null,
      state: createDefaultGardenState(),
    })
  }

  return enqueueGardenOp(async () => {
    const current = await readGardenStateUnlocked({ syncFromLocalHistory: false })
    const outcome = recordActivityCompletion(current, storyId.trim(), 'write', storyTitle)
    const savedState = outcome.changed
      ? await writeGardenStateUnlocked(outcome.nextState)
      : current
    return { ...outcome, state: savedState }
  })
}

export function clearPendingRewardAnimation() {
  return enqueueGardenOp(async () => {
    const current = await readGardenStateUnlocked({ syncFromLocalHistory: false })
    if (!current.pendingAnimationRewardId) return current
    return writeGardenStateUnlocked(
      { ...current, pendingAnimationRewardId: null },
      { notifySync: false },
    )
  })
}

export function mergeLearningGardenStates(localState, remoteState, remoteUpdatedAt = '') {
  const localNorm = normalizeGardenState(localState)
  const localHasData = isGardenStateCustomized(localNorm)
  const remoteNorm = remoteState
    ? normalizeGardenState({ ...remoteState, updatedAt: remoteUpdatedAt || remoteState.updatedAt })
    : null
  const remoteHasData = Boolean(remoteNorm && isGardenStateCustomized(remoteNorm))

  if (!remoteHasData) {
    return { merged: localNorm, shouldPush: localHasData }
  }
  if (!localHasData) {
    return { merged: remoteNorm, shouldPush: false }
  }

  const localTime = parseUpdatedAt(localNorm.updatedAt)
  const remoteTime = parseUpdatedAt(remoteUpdatedAt || remoteNorm.updatedAt)
  const primary = localTime >= remoteTime ? localNorm : remoteNorm
  const secondary = localTime >= remoteTime ? remoteNorm : localNorm

  const mergedReads = uniqueStringArray([
    ...primary.completedStoryReads,
    ...secondary.completedStoryReads,
  ]).filter((id) => isBuiltInGardenStory(id))
  const mergedQuizzes = uniqueStringArray([
    ...primary.completedStoryQuizzes,
    ...secondary.completedStoryQuizzes,
  ]).filter((id) => isQuizEligibleStory(id))
  const mergedWrites = uniqueStringArray([
    ...primary.completedStoryWrites,
    ...secondary.completedStoryWrites,
  ]).slice(0, MAX_WRITTEN_STORY_GARDEN_CREDITS)
  const mergedLearningIds = uniqueStringArray([
    ...primary.completedLearningIds,
    ...secondary.completedLearningIds,
  ])

  const learningSet = new Set(mergedLearningIds)
  const mergedQuizSet = new Set(mergedQuizzes)
  for (const storyId of mergedReads) {
    if (isQuizEligibleStory(storyId)) {
      if (!mergedQuizSet.has(storyId)) continue
      const token = makeStoryActivityId(storyId)
      if (!learningSet.has(token)) {
        learningSet.add(token)
        mergedLearningIds.push(token)
      }
    } else {
      const token = makeReadActivityId(storyId)
      if (!learningSet.has(token)) {
        learningSet.add(token)
        mergedLearningIds.push(token)
      }
    }
  }
  for (const storyId of mergedWrites) {
    const token = makeWriteActivityId(storyId)
    if (!learningSet.has(token)) {
      learningSet.add(token)
      mergedLearningIds.push(token)
    }
  }

  const combinedItems = [...primary.gardenItems, ...secondary.gardenItems]
  const newestIso = localTime >= remoteTime ? localNorm.updatedAt : (remoteUpdatedAt || remoteNorm.updatedAt)
  const { unlockedRewards, gardenItems } = buildRewardsForLearnings(
    mergedLearningIds,
    combinedItems,
    newestIso || new Date().toISOString(),
  )

  const merged = normalizeGardenState({
    id: GARDEN_RECORD_ID,
    schemaVersion: LEARNING_GARDEN_SCHEMA_VERSION,
    completedLearningCount: mergedLearningIds.length,
    completedLearningIds: mergedLearningIds,
    completedStoryReads: mergedReads,
    completedStoryQuizzes: mergedQuizzes,
    completedStoryWrites: mergedWrites,
    unlockedRewards,
    gardenItems,
    pendingAnimationRewardId: localNorm.pendingAnimationRewardId,
    updatedAt: newestIso || new Date().toISOString(),
  })

  const shouldPush =
    localTime > remoteTime ||
    merged.completedLearningCount > remoteNorm.completedLearningCount ||
    merged.completedStoryReads.length > remoteNorm.completedStoryReads.length ||
    merged.completedStoryQuizzes.length > remoteNorm.completedStoryQuizzes.length ||
    merged.completedStoryWrites.length > remoteNorm.completedStoryWrites.length

  return { merged, shouldPush }
}
