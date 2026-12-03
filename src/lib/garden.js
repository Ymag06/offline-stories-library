import {
  GARDEN_PLOT_COUNT,
  getGardenDecoration,
  getGardenPlant,
  getGardenPlantForStory,
  MAX_GROWTH_STAGE,
  STORYTELLER_SEED_ID,
  WATER_COST_POINTS,
  WELCOME_SEED_ID,
} from '../data/gardenCatalog.js'
import { GARDEN_STORE, openLocalDatabase, POINTS_STORE } from './localDatabase.js'
import { notifyLocalDataChanged } from './localProfile.js'
import { getPointsLedger, readCachedPointsLedger } from './points.js'
import { getAllReadingProgress } from './readingProgress.js'
import { getAllUserStories } from './userStories.js'

export const GARDEN_UPDATED_EVENT = 'story-library-garden-updated'
export const GARDEN_CACHE_KEY = 'story-library-garden-cache-v1'

const GARDEN_RECORD_ID = 'garden'
const WELCOME_AWARD_KEY = 'welcome-seed'
const WRITING_AWARD_KEY = 'writing-seed:first-story'

let gardenOpQueue = Promise.resolve()

function enqueueGardenOp(operation) {
  const next = gardenOpQueue.then(operation, operation)
  gardenOpQueue = next.catch(() => {})
  return next
}

export function createDefaultGardenState() {
  return {
    id: GARDEN_RECORD_ID,
    spentPoints: 0,
    grantedAwards: [WELCOME_AWARD_KEY],
    seedBag: { [WELCOME_SEED_ID]: 1 },
    plots: Array.from({ length: GARDEN_PLOT_COUNT }, (_, plotId) => ({
      plotId,
      plantId: null,
      stage: 0,
      plantedAt: null,
    })),
    unlockedDecorations: [],
    placedDecorations: [],
    updatedAt: '',
  }
}

export function normalizeGardenState(raw) {
  const fallback = createDefaultGardenState()
  if (!raw || typeof raw !== 'object') return fallback

  const spentPoints = Math.max(0, Math.floor(Number(raw.spentPoints) || 0))
  const grantedSet = new Set(
    Array.isArray(raw.grantedAwards)
      ? raw.grantedAwards.filter((item) => typeof item === 'string' && item.trim())
      : [WELCOME_AWARD_KEY],
  )
  grantedSet.add(WELCOME_AWARD_KEY)

  const seedBag = {}
  if (raw.seedBag && typeof raw.seedBag === 'object') {
    for (const [plantId, count] of Object.entries(raw.seedBag)) {
      const numeric = Math.floor(Number(count) || 0)
      if (getGardenPlant(plantId) && numeric > 0) {
        seedBag[plantId] = numeric
      }
    }
  }

  const rawPlots = Array.isArray(raw.plots) ? raw.plots : []
  const plots = Array.from({ length: GARDEN_PLOT_COUNT }, (_, plotId) => {
    const existing = rawPlots.find((item) => Number(item?.plotId) === plotId) || rawPlots[plotId]
    const plantId = existing?.plantId && getGardenPlant(existing.plantId) ? existing.plantId : null
    const stage = plantId
      ? Math.min(MAX_GROWTH_STAGE, Math.max(1, Math.floor(Number(existing?.stage) || 1)))
      : 0
    return {
      plotId,
      plantId,
      stage,
      plantedAt: plantId && typeof existing?.plantedAt === 'string' ? existing.plantedAt : null,
    }
  })

  const unlockedSet = new Set(
    Array.isArray(raw.unlockedDecorations)
      ? raw.unlockedDecorations.filter((id) => Boolean(getGardenDecoration(id)))
      : [],
  )
  const placedSet = new Set(
    Array.isArray(raw.placedDecorations)
      ? raw.placedDecorations.filter((id) => unlockedSet.has(id))
      : [],
  )

  return {
    id: GARDEN_RECORD_ID,
    spentPoints,
    grantedAwards: [...grantedSet],
    seedBag,
    plots,
    unlockedDecorations: [...unlockedSet],
    placedDecorations: [...placedSet],
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  }
}

export function isGardenStateCustomized(state) {
  if (!state) return false
  const normalized = normalizeGardenState(state)
  if (normalized.spentPoints > 0) return true
  if (normalized.unlockedDecorations.length > 0) return true
  if (normalized.plots.some((plot) => Boolean(plot.plantId))) return true
  if (normalized.grantedAwards.some((award) => award !== WELCOME_AWARD_KEY)) return true
  return Boolean(normalized.updatedAt)
}

function dispatchGardenUpdate(state) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GARDEN_UPDATED_EVENT, { detail: { state } }))
  }
}

export function readCachedGardenState() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(GARDEN_CACHE_KEY)
    if (!raw) return null
    return normalizeGardenState(JSON.parse(raw))
  } catch {
    return null
  }
}

export function readCachedPointsSummary() {
  const ledger = readCachedPointsLedger()
  const garden = readCachedGardenState()
  const totalPoints = Number(ledger?.totalPoints) || 0
  const spentPoints = Number(garden?.spentPoints) || 0
  const availablePoints = Math.max(0, totalPoints - spentPoints)
  return { totalPoints, spentPoints, availablePoints }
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
  const parsed = Date.parse(record?.updatedAt || '')
  return Number.isFinite(parsed) ? parsed : 0
}

function pickFresherRecord(dbRecord, cachedRecord) {
  if (dbRecord && cachedRecord) {
    return parseUpdatedAt(cachedRecord) > parseUpdatedAt(dbRecord) ? cachedRecord : dbRecord
  }
  return dbRecord || cachedRecord || null
}

async function readRawGardenState() {
  const cached = readCachedGardenState()
  try {
    const database = await openLocalDatabase()
    if (database.objectStoreNames.contains(GARDEN_STORE)) {
      const fromGardenStore = await getStoreFromRecord(database, GARDEN_STORE)
      if (fromGardenStore) return pickFresherRecord(fromGardenStore, cached)
      // Migrate fallback record if it was written to POINTS_STORE while v5 was blocked.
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

async function readGardenStateUnlocked({ syncEarnedRewards = false } = {}) {
  const raw = await readRawGardenState()
  let state = raw ? normalizeGardenState(raw) : createDefaultGardenState()
  let dirty = !raw

  if (syncEarnedRewards) {
    const [ledger, progressList, userStories] = await Promise.all([
      getPointsLedger().catch(() => ({ awards: {} })),
      getAllReadingProgress().catch(() => []),
      getAllUserStories().catch(() => []),
    ])

    const completedStoryIds = new Set()
    for (const awardKey of Object.keys(ledger.awards || {})) {
      if (awardKey.startsWith('story-completion:')) {
        completedStoryIds.add(awardKey.slice('story-completion:'.length))
      }
    }
    for (const record of progressList) {
      if (record?.completed && record?.storyId) {
        completedStoryIds.add(record.storyId)
      }
    }

    const grantedSet = new Set(state.grantedAwards)
    const nextBag = { ...state.seedBag }

    for (const storyId of completedStoryIds) {
      const plant = getGardenPlantForStory(storyId)
      const awardKey = `story-seed:${storyId}`
      if (plant && !grantedSet.has(awardKey)) {
        grantedSet.add(awardKey)
        nextBag[plant.id] = (nextBag[plant.id] || 0) + 1
        dirty = true
      }
    }

    if (
      (userStories.length > 0 || Object.hasOwn(ledger.awards || {}, 'story-writing:first-story')) &&
      !grantedSet.has(WRITING_AWARD_KEY)
    ) {
      grantedSet.add(WRITING_AWARD_KEY)
      nextBag[STORYTELLER_SEED_ID] = (nextBag[STORYTELLER_SEED_ID] || 0) + 1
      dirty = true
    }

    if (dirty) {
      state = {
        ...state,
        grantedAwards: [...grantedSet],
        seedBag: nextBag,
        updatedAt: new Date().toISOString(),
      }
    }
  }

  if (dirty) {
    return writeGardenStateUnlocked(state, { notifySync: Boolean(raw) })
  }

  writeCachedGardenState(state)
  return state
}

async function readPointsSummaryUnlocked(gardenState) {
  const ledger = await getPointsLedger()
  const totalPoints = Number(ledger.totalPoints) || 0
  const spentPoints = Number(gardenState.spentPoints) || 0
  const availablePoints = Math.max(0, totalPoints - spentPoints)
  return { totalPoints, spentPoints, availablePoints }
}

export function getGardenState(options = {}) {
  return enqueueGardenOp(() => readGardenStateUnlocked(options))
}

export function replaceGardenState(nextState) {
  return enqueueGardenOp(() => {
    const normalized = normalizeGardenState(nextState)
    return writeGardenStateUnlocked(normalized, { notifySync: false })
  })
}

export async function getPointsSummary() {
  const [ledger, garden] = await Promise.all([
    getPointsLedger(),
    getGardenState(),
  ])
  const totalPoints = Number(ledger.totalPoints) || 0
  const spentPoints = Number(garden.spentPoints) || 0
  const availablePoints = Math.max(0, totalPoints - spentPoints)
  return { totalPoints, spentPoints, availablePoints }
}

export function grantStorySeed(storyId) {
  const plant = getGardenPlantForStory(storyId)
  if (!plant) {
    return Promise.resolve({ granted: false, seed: null })
  }
  return enqueueGardenOp(async () => {
    const awardKey = `story-seed:${storyId}`
    const state = await readGardenStateUnlocked()
    if (state.grantedAwards.includes(awardKey)) {
      return { granted: false, seed: plant, state }
    }
    const nextState = {
      ...state,
      grantedAwards: [...state.grantedAwards, awardKey],
      seedBag: {
        ...state.seedBag,
        [plant.id]: (state.seedBag[plant.id] || 0) + 1,
      },
      updatedAt: new Date().toISOString(),
    }
    const saved = await writeGardenStateUnlocked(nextState)
    return { granted: true, seed: plant, state: saved }
  })
}

export function grantStorytellerSeed() {
  const plant = getGardenPlant(STORYTELLER_SEED_ID)
  if (!plant) {
    return Promise.resolve({ granted: false, seed: null })
  }
  return enqueueGardenOp(async () => {
    const state = await readGardenStateUnlocked()
    if (state.grantedAwards.includes(WRITING_AWARD_KEY)) {
      return { granted: false, seed: plant, state }
    }
    const nextState = {
      ...state,
      grantedAwards: [...state.grantedAwards, WRITING_AWARD_KEY],
      seedBag: {
        ...state.seedBag,
        [plant.id]: (state.seedBag[plant.id] || 0) + 1,
      },
      updatedAt: new Date().toISOString(),
    }
    const saved = await writeGardenStateUnlocked(nextState)
    return { granted: true, seed: plant, state: saved }
  })
}

export function getDiscoveredPlantIds(gardenState) {
  const discovered = new Set([WELCOME_SEED_ID])
  if (!gardenState) return discovered
  for (const plantId of Object.keys(gardenState.seedBag || {})) {
    if ((gardenState.seedBag[plantId] || 0) > 0) discovered.add(plantId)
  }
  for (const plot of gardenState.plots || []) {
    if (plot?.plantId) discovered.add(plot.plantId)
  }
  for (const awardKey of gardenState.grantedAwards || []) {
    if (awardKey.startsWith('story-seed:')) {
      const storyId = awardKey.slice('story-seed:'.length)
      const plant = getGardenPlantForStory(storyId)
      if (plant) discovered.add(plant.id)
    } else if (awardKey === WRITING_AWARD_KEY) {
      discovered.add(STORYTELLER_SEED_ID)
    }
  }
  return discovered
}

export function plantSeedInPlot(plotId, plantId) {
  const plant = getGardenPlant(plantId)
  if (!plant) return Promise.resolve({ ok: false, reason: 'invalid-plant' })

  return enqueueGardenOp(async () => {
    const state = await readGardenStateUnlocked()
    const plot = state.plots.find((item) => item.plotId === plotId)
    if (!plot || plot.plantId) return { ok: false, reason: 'plot-occupied' }
    const count = state.seedBag[plantId] || 0
    if (count <= 0) return { ok: false, reason: 'no-seeds' }

    const nextBag = { ...state.seedBag }
    if (count <= 1) {
      delete nextBag[plantId]
    } else {
      nextBag[plantId] = count - 1
    }

    const now = new Date().toISOString()
    const nextPlots = state.plots.map((item) =>
      item.plotId === plotId
        ? { plotId, plantId, stage: 1, plantedAt: now }
        : item,
    )

    const saved = await writeGardenStateUnlocked({
      ...state,
      seedBag: nextBag,
      plots: nextPlots,
      updatedAt: now,
    })
    return { ok: true, state: saved, plant }
  })
}

export function waterPlot(plotId) {
  return enqueueGardenOp(async () => {
    const state = await readGardenStateUnlocked()
    const summary = await readPointsSummaryUnlocked(state)
    const plot = state.plots.find((item) => item.plotId === plotId)
    if (!plot || !plot.plantId) return { ok: false, reason: 'empty-plot' }
    if (plot.stage >= MAX_GROWTH_STAGE) return { ok: false, reason: 'max-stage' }
    if (summary.availablePoints < WATER_COST_POINTS) {
      return { ok: false, reason: 'not-enough-points', availablePoints: summary.availablePoints }
    }

    const nextStage = Math.min(MAX_GROWTH_STAGE, plot.stage + 1)
    const nextPlots = state.plots.map((item) =>
      item.plotId === plotId ? { ...item, stage: nextStage } : item,
    )
    const nextSpent = state.spentPoints + WATER_COST_POINTS
    const saved = await writeGardenStateUnlocked({
      ...state,
      spentPoints: nextSpent,
      plots: nextPlots,
      updatedAt: new Date().toISOString(),
    })
    return {
      ok: true,
      state: saved,
      nextStage,
      availablePoints: Math.max(0, summary.totalPoints - nextSpent),
    }
  })
}

export function returnPlotPlantToBag(plotId) {
  return enqueueGardenOp(async () => {
    const state = await readGardenStateUnlocked()
    const plot = state.plots.find((item) => item.plotId === plotId)
    if (!plot || !plot.plantId) return { ok: false, reason: 'empty-plot' }

    const plantId = plot.plantId
    const nextPlots = state.plots.map((item) =>
      item.plotId === plotId
        ? { plotId, plantId: null, stage: 0, plantedAt: null }
        : item,
    )
    const nextBag = {
      ...state.seedBag,
      [plantId]: (state.seedBag[plantId] || 0) + 1,
    }
    const saved = await writeGardenStateUnlocked({
      ...state,
      seedBag: nextBag,
      plots: nextPlots,
      updatedAt: new Date().toISOString(),
    })
    return { ok: true, state: saved }
  })
}

export function buyExtraSeed(plantId) {
  const plant = getGardenPlant(plantId)
  if (!plant) return Promise.resolve({ ok: false, reason: 'invalid-plant' })

  return enqueueGardenOp(async () => {
    const state = await readGardenStateUnlocked()
    const summary = await readPointsSummaryUnlocked(state)
    const discovered = getDiscoveredPlantIds(state)
    if (!discovered.has(plantId)) return { ok: false, reason: 'locked' }
    if (summary.availablePoints < plant.shopCost) {
      return { ok: false, reason: 'not-enough-points', availablePoints: summary.availablePoints }
    }

    const nextSpent = state.spentPoints + plant.shopCost
    const saved = await writeGardenStateUnlocked({
      ...state,
      spentPoints: nextSpent,
      seedBag: {
        ...state.seedBag,
        [plantId]: (state.seedBag[plantId] || 0) + 1,
      },
      updatedAt: new Date().toISOString(),
    })
    return {
      ok: true,
      state: saved,
      plant,
      availablePoints: Math.max(0, summary.totalPoints - nextSpent),
    }
  })
}

export function buyDecoration(decorationId) {
  const decoration = getGardenDecoration(decorationId)
  if (!decoration) return Promise.resolve({ ok: false, reason: 'invalid-decoration' })

  return enqueueGardenOp(async () => {
    const state = await readGardenStateUnlocked()
    const summary = await readPointsSummaryUnlocked(state)
    if (state.unlockedDecorations.includes(decorationId)) {
      return { ok: false, reason: 'already-owned' }
    }
    if (summary.availablePoints < decoration.cost) {
      return { ok: false, reason: 'not-enough-points', availablePoints: summary.availablePoints }
    }

    const nextSpent = state.spentPoints + decoration.cost
    const saved = await writeGardenStateUnlocked({
      ...state,
      spentPoints: nextSpent,
      unlockedDecorations: [...state.unlockedDecorations, decorationId],
      placedDecorations: [...new Set([...state.placedDecorations, decorationId])],
      updatedAt: new Date().toISOString(),
    })
    return {
      ok: true,
      state: saved,
      decoration,
      availablePoints: Math.max(0, summary.totalPoints - nextSpent),
    }
  })
}

export function toggleDecorationPlacement(decorationId) {
  return enqueueGardenOp(async () => {
    const state = await readGardenStateUnlocked()
    if (!state.unlockedDecorations.includes(decorationId)) {
      return { ok: false, reason: 'locked' }
    }
    const isPlaced = state.placedDecorations.includes(decorationId)
    const placedDecorations = isPlaced
      ? state.placedDecorations.filter((id) => id !== decorationId)
      : [...state.placedDecorations, decorationId]

    const saved = await writeGardenStateUnlocked({
      ...state,
      placedDecorations,
      updatedAt: new Date().toISOString(),
    })
    return { ok: true, placed: !isPlaced, state: saved }
  })
}
