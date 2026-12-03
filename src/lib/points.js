import { openLocalDatabase, POINTS_STORE } from './localDatabase.js'
import { notifyLocalDataChanged } from './localProfile.js'

export const STORY_COMPLETION_POINTS = 10
export const CHALLENGE_QUESTION_POINTS = 2
export const USER_STORY_WRITING_POINTS = 10
export const POINTS_UPDATED_EVENT = 'story-library-points-updated'
export const POINTS_CACHE_KEY = 'story-library-points-cache-v1'

const LEDGER_ID = 'points'

let pointsOpQueue = Promise.resolve()

function enqueuePointsOp(operation) {
  const next = pointsOpQueue.then(operation, operation)
  pointsOpQueue = next.catch(() => {})
  return next
}

function normalizeLedger(raw) {
  const cleanAwards = {}
  let totalPoints = 0
  if (raw?.awards && typeof raw.awards === 'object') {
    for (const [awardId, pointsValue] of Object.entries(raw.awards)) {
      const numeric = Number(pointsValue) || 0
      if (awardId && numeric > 0) {
        cleanAwards[awardId] = numeric
        totalPoints += numeric
      }
    }
  }
  return { id: LEDGER_ID, totalPoints, awards: cleanAwards }
}

function readCachedLedger() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(POINTS_CACHE_KEY)
    if (!raw) return null
    return normalizeLedger(JSON.parse(raw))
  } catch {
    return null
  }
}

function writeCachedLedger(ledger) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(POINTS_CACHE_KEY, JSON.stringify(normalizeLedger(ledger)))
  } catch {
    // Ignore localStorage quota/privacy errors.
  }
}

function mergeLedgers(first, second) {
  const mergedAwards = { ...(first?.awards || {}) }
  for (const [awardId, pointsValue] of Object.entries(second?.awards || {})) {
    mergedAwards[awardId] = Math.max(Number(mergedAwards[awardId]) || 0, Number(pointsValue) || 0)
  }
  return normalizeLedger({ awards: mergedAwards })
}

async function readDatabaseLedger() {
  const database = await openLocalDatabase()
  if (!database.objectStoreNames.contains(POINTS_STORE)) {
    return null
  }
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(POINTS_STORE, 'readonly')
    const request = transaction.objectStore(POINTS_STORE).get(LEDGER_ID)
    request.onsuccess = () => resolve(request.result ? normalizeLedger(request.result) : null)
    request.onerror = () => reject(request.error || new Error('Could not read points.'))
  })
}

async function writeDatabaseLedger(ledger) {
  const normalized = normalizeLedger(ledger)
  const database = await openLocalDatabase()
  if (!database.objectStoreNames.contains(POINTS_STORE)) {
    return normalized
  }
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(POINTS_STORE, 'readwrite')
    transaction.objectStore(POINTS_STORE).put(normalized)
    transaction.oncomplete = () => resolve(normalized)
    transaction.onerror = () => reject(transaction.error || new Error('Could not save points.'))
    transaction.onabort = () => reject(transaction.error || new Error('Saving points was interrupted.'))
  })
}

export function readCachedPointsLedger() {
  return readCachedLedger() || { id: LEDGER_ID, totalPoints: 0, awards: {} }
}

async function readLedgerUnlocked() {
  const cached = readCachedLedger()
  try {
    const dbLedger = await readDatabaseLedger()
    if (dbLedger && cached) {
      const merged = mergeLedgers(dbLedger, cached)
      if (merged.totalPoints !== dbLedger.totalPoints) {
        writeDatabaseLedger(merged).catch(() => {})
      }
      writeCachedLedger(merged)
      return merged
    }
    if (dbLedger) {
      writeCachedLedger(dbLedger)
      return dbLedger
    }
    if (cached) {
      writeDatabaseLedger(cached).catch(() => {})
      return cached
    }
    return { id: LEDGER_ID, totalPoints: 0, awards: {} }
  } catch {
    return cached || { id: LEDGER_ID, totalPoints: 0, awards: {} }
  }
}

export function getPointsLedger() {
  return enqueuePointsOp(() => readLedgerUnlocked())
}

export async function getTotalPoints() {
  const ledger = await getPointsLedger()
  return ledger.totalPoints
}

export function replacePointsLedger(awardsMap = {}) {
  return enqueuePointsOp(async () => {
    const ledger = normalizeLedger({ awards: awardsMap })
    writeCachedLedger(ledger)
    try {
      await writeDatabaseLedger(ledger)
    } catch {
      // Cached in localStorage so IndexedDB can catch up cleanly later.
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT, {
        detail: { totalPoints: ledger.totalPoints, ledger },
      }))
    }
    return ledger
  })
}

function awardPoints(awardId, points) {
  return enqueuePointsOp(async () => {
    const current = await readLedgerUnlocked()
    if (Object.hasOwn(current.awards, awardId)) {
      return { awarded: false, pointsAwarded: 0, totalPoints: current.totalPoints }
    }

    const nextLedger = normalizeLedger({
      awards: {
        ...current.awards,
        [awardId]: points,
      },
    })
    writeCachedLedger(nextLedger)

    try {
      await writeDatabaseLedger(nextLedger)
    } catch {
      // Keep cached points even if IndexedDB is temporarily busy.
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT, {
        detail: { totalPoints: nextLedger.totalPoints, ledger: nextLedger },
      }))
      notifyLocalDataChanged('points')
    }

    return { awarded: true, pointsAwarded: points, totalPoints: nextLedger.totalPoints }
  })
}

export function isStoryCompletionAwardedInLedger(ledger, storyId) {
  return Boolean(
    storyId &&
    ledger?.awards &&
    Object.hasOwn(ledger.awards, `story-completion:${storyId}`),
  )
}

export async function hasStoryCompletionAward(storyId) {
  if (!storyId) return false
  const ledger = await getPointsLedger()
  return isStoryCompletionAwardedInLedger(ledger, storyId)
}

export function awardStoryCompletionPoints(storyId) {
  return awardPoints(`story-completion:${storyId}`, STORY_COMPLETION_POINTS)
}

export function awardChallengeQuestionPoints(storyId, questionId) {
  return awardPoints(`challenge-question:${storyId}:${questionId}`, CHALLENGE_QUESTION_POINTS)
}

export function awardUserStoryWritingPoints() {
  return awardPoints('story-writing:first-story', USER_STORY_WRITING_POINTS)
}
