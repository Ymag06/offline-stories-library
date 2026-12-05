import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import {
  clearFavoriteTombstones,
  getAllFavorites,
  readFavoriteTombstones,
  replaceAllFavorites,
} from './favorites.js'
import {
  generateUuid,
  readCloudOwnerId,
  readLocalProfileId,
  readProfileAvatar,
  readProfileNickname,
  saveCloudOwnerId,
  saveLocalProfileId,
  saveProfileAvatar,
  saveProfileNickname,
} from './localProfile.js'
import {
  createDefaultGardenState,
  getGardenState,
  isGardenStateCustomized,
  mergeLearningGardenStates,
  normalizeGardenState,
  replaceGardenState,
} from './garden.js'
import { replacePointsLedger } from './points.js'
import { getAllStoryQuizProgress, replaceAllStoryQuizProgress } from './quizProgress.js'
import { getAllReadingProgress, replaceAllReadingProgress } from './readingProgress.js'
import {
  clearStoryTombstones,
  getAllUserStories,
  readStoryTombstones,
  replaceAllUserStories,
} from './userStories.js'

let activeSyncPromise = null
let pendingFollowUpSync = null

function parseTimestamp(value) {
  const parsed = Date.parse(value || '')
  return Number.isFinite(parsed) ? parsed : 0
}

function toIsoOrNow(value) {
  return parseTimestamp(value) > 0 ? new Date(value).toISOString() : new Date().toISOString()
}

export async function getCurrentSession() {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) return null
  return data.session || null
}

export function subscribeAuthChanges(callback) {
  if (!isSupabaseConfigured || !supabase) return () => {}
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(session || null, event)
  })
  return () => data.subscription.unsubscribe()
}

export function classifyAuthError(error) {
  if (!error) return 'generic'
  const code = String(error.code || '').toLowerCase()
  const message = String(error.message || '').toLowerCase()
  if (message === 'offline' || message.includes('failed to fetch') || message.includes('networkerror')) {
    return 'offline'
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'email_not_confirmed'
  }
  if (
    code === 'invalid_credentials' ||
    message.includes('invalid login credentials') ||
    message.includes('invalid email or password')
  ) {
    return 'invalid_credentials'
  }
  if (
    code === 'over_email_send_rate_limit' ||
    code === 'over_request_rate_limit' ||
    error.status === 429 ||
    message.includes('rate limit') ||
    message.includes('too many requests') ||
    message.includes('for security purposes, you can only request this')
  ) {
    return 'rate_limit'
  }
  if (code === 'same_password' || message.includes('different from the old password')) {
    return 'same_password'
  }
  if (code === 'weak_password' || message.includes('password should be')) {
    return 'weak_password'
  }
  if (
    code === 'user_already_exists' ||
    message.includes('already registered') ||
    message.includes('already exists')
  ) {
    return 'already_registered'
  }
  return 'generic'
}

export async function signInWithEmail(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(email || '').trim(),
    password: String(password || ''),
  })
  if (error) throw error
  return data
}

function getAuthRedirectUrl() {
  const configured = String(import.meta.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '')
  if (configured) return configured
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin
  }
  return undefined
}

export async function signUpWithEmail(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const redirectTo = getAuthRedirectUrl()
  const { data, error } = await supabase.auth.signUp({
    email: String(email || '').trim(),
    password: String(password || ''),
    options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
  })
  if (error) throw error
  const alreadyRegistered = Boolean(
    data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0,
  )
  return {
    user: data.user || null,
    session: data.session || null,
    alreadyRegistered,
    needsEmailConfirmation: Boolean(data.user && !data.session && !alreadyRegistered),
  }
}

export async function signInWithGoogle() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const redirectTo = getAuthRedirectUrl()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: redirectTo ? { redirectTo } : undefined,
  })
  if (error) throw error
  return data
}

export async function signOutAccount() {
  if (!isSupabaseConfigured || !supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function requestPasswordReset(email) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const redirectTo = getAuthRedirectUrl()
  const { data, error } = await supabase.auth.resetPasswordForEmail(
    String(email || '').trim(),
    redirectTo ? { redirectTo } : undefined,
  )
  if (error) throw error
  return data
}

export async function updateAccountPassword(newPassword) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const { data, error } = await supabase.auth.updateUser({
    password: String(newPassword || ''),
  })
  if (error) throw error
  return data
}

export async function resendConfirmationEmail(email) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const redirectTo = getAuthRedirectUrl()
  const { data, error } = await supabase.auth.resend({
    type: 'signup',
    email: String(email || '').trim(),
    options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
  })
  if (error) throw error
  return data
}

export async function fetchChildProfiles(parentId) {
  if (!isSupabaseConfigured || !supabase || !parentId) return []
  const { data, error } = await supabase
    .from('child_profiles')
    .select('id, parent_id, nickname, avatar_id, created_at, updated_at')
    .eq('parent_id', parentId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data || []
}

function isMissingRelationError(error) {
  if (!error) return false
  const code = String(error.code || '')
  const message = String(error.message || '')
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    (/(garden_state|quiz_progress)/i.test(message) && /does not exist|not find the table/i.test(message))
  )
}

function isProfileOwnershipConflict(error) {
  if (!error) return false
  const code = String(error.code || '')
  const message = String(error.message || '')
  return (
    code === '42501' ||
    code === '23505' ||
    /row-level security|violates unique constraint|duplicate key/i.test(message)
  )
}

export async function resetLocalStateToFreshGuest() {
  const freshProfileId = generateUuid()
  saveLocalProfileId(freshProfileId)
  saveCloudOwnerId(null)
  saveProfileNickname('', { silent: true })
  saveProfileAvatar('owl', { silent: true })
  clearFavoriteTombstones(null)
  clearStoryTombstones(null)
  replaceAllStoryQuizProgress({}, { notifySync: false })

  await Promise.all([
    replaceAllReadingProgress([]),
    replaceAllFavorites([]),
    replaceAllUserStories([]),
    replaceGardenState(createDefaultGardenState(), { notifySync: false }),
    replacePointsLedger({}),
  ])

  return {
    profileId: freshProfileId,
    nickname: '',
    avatarId: 'owl',
  }
}

function mergeGardenStates(localState, remoteRow) {
  const remoteRaw = remoteRow?.state && typeof remoteRow.state === 'object' ? remoteRow.state : null
  return mergeLearningGardenStates(localState, remoteRaw, remoteRow?.updated_at || '')
}

function remoteQuizToLocal(row) {
  return {
    activeQuestionIds: Array.isArray(row.active_question_ids) ? row.active_question_ids : [],
    correctQuestionIds: Array.isArray(row.correct_question_ids) ? row.correct_question_ids : [],
    questionIndex: Math.max(0, Number(row.question_index) || 0),
    finished: Boolean(row.finished),
    updatedAt: parseTimestamp(row.updated_at) || Date.now(),
  }
}

function localQuizToRemote(childId, storyId, record) {
  const updatedMs = Number(record.updatedAt)
  const updatedIso = Number.isFinite(updatedMs) && updatedMs > 0
    ? new Date(updatedMs).toISOString()
    : new Date().toISOString()
  return {
    child_id: childId,
    story_id: storyId,
    active_question_ids: Array.isArray(record.activeQuestionIds) ? record.activeQuestionIds : [],
    correct_question_ids: Array.isArray(record.correctQuestionIds) ? record.correctQuestionIds : [],
    question_index: Math.max(0, Number(record.questionIndex) || 0),
    finished: Boolean(record.finished),
    updated_at: updatedIso,
  }
}

async function hasAnyLocalData() {
  const [progress, favorites, stories, garden] = await Promise.all([
    getAllReadingProgress().catch(() => []),
    getAllFavorites().catch(() => []),
    getAllUserStories().catch(() => []),
    getGardenState().catch(() => null),
  ])
  const quizRecords = getAllStoryQuizProgress()
  return (
    progress.length > 0 ||
    favorites.length > 0 ||
    stories.length > 0 ||
    Object.keys(quizRecords || {}).length > 0 ||
    isGardenStateCustomized(garden) ||
    Boolean(readProfileNickname().trim())
  )
}

export async function hasLocalGuestData() {
  return hasAnyLocalData()
}

export async function createChildProfile(parentId, { nickname = '', avatarId = 'owl' } = {}) {
  if (!isSupabaseConfigured || !supabase || !parentId) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const now = new Date().toISOString()
  const profile = {
    id: generateUuid(),
    parent_id: parentId,
    nickname: String(nickname || '').trim().slice(0, 24),
    avatar_id: avatarId || 'owl',
    created_at: now,
    updated_at: now,
  }
  const { data, error } = await supabase
    .from('child_profiles')
    .insert(profile)
    .select('id, parent_id, nickname, avatar_id, created_at, updated_at')
    .single()
  if (error) throw error
  return data
}

export async function deleteChildProfile(childId) {
  if (!isSupabaseConfigured || !supabase || !childId) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const { error } = await supabase.from('child_profiles').delete().eq('id', childId)
  if (error) throw error
}

function isMissingProgressMetadataColumnError(error) {
  if (!error) return false
  const code = String(error.code || '')
  const message = String(error.message || '')
  return (
    code === '42703' ||
    code === 'PGRST204' ||
    (/(total_pages|source_page_index)/i.test(message) && /does not exist|not find the .* column|schema cache/i.test(message))
  )
}

function remoteProgressToLocal(row) {
  const lastPosition = Number.isFinite(Number(row.page_index))
    ? Math.max(0, Math.floor(Number(row.page_index)))
    : 0
  const record = {
    storyId: row.story_id,
    lastPosition,
    completed: Boolean(row.completed),
    lastOpenedAt: toIsoOrNow(row.last_opened_at || row.updated_at),
  }
  if (row.total_pages != null && Number.isFinite(Number(row.total_pages)) && Number(row.total_pages) >= 1) {
    record.totalPages = Math.floor(Number(row.total_pages))
  }
  if (row.source_page_index != null && Number.isFinite(Number(row.source_page_index)) && Number(row.source_page_index) >= 0) {
    record.sourcePageIndex = Math.floor(Number(row.source_page_index))
  }
  if (row.text_offset != null && Number.isFinite(Number(row.text_offset)) && Number(row.text_offset) >= 0) {
    record.lastTextOffset = Math.floor(Number(row.text_offset))
  }
  if (Number.isFinite(Number(row.audio_position)) && Number(row.audio_position) > 0) {
    record.audioPosition = Number(row.audio_position)
  }
  if (row.audio_language) record.audioLanguage = row.audio_language
  return record
}

function localProgressToRemote(childId, record, { includePageMetadata = true } = {}) {
  const lastOpenedAt = toIsoOrNow(record.lastOpenedAt)
  const rawPosition = record.lastPosition ?? record.pageIndex
  const pageIndex = rawPosition != null && Number.isFinite(Number(rawPosition)) && Number(rawPosition) >= 0
    ? Math.floor(Number(rawPosition))
    : 0
  const rawOffset = record.lastTextOffset ?? record.textOffset
  const textOffset = rawOffset != null && Number.isFinite(Number(rawOffset)) && Number(rawOffset) >= 0
    ? Math.floor(Number(rawOffset))
    : null
  const payload = {
    child_id: childId,
    story_id: record.storyId,
    page_index: pageIndex,
    text_offset: textOffset,
    audio_position: Number.isFinite(Number(record.audioPosition)) ? Number(record.audioPosition) : 0,
    audio_language: record.audioLanguage || null,
    completed: Boolean(record.completed),
    last_opened_at: lastOpenedAt,
    updated_at: new Date().toISOString(),
  }
  if (includePageMetadata) {
    payload.total_pages = record.totalPages != null && Number.isFinite(Number(record.totalPages)) && Number(record.totalPages) >= 1
      ? Math.floor(Number(record.totalPages))
      : null
    payload.source_page_index = record.sourcePageIndex != null && Number.isFinite(Number(record.sourcePageIndex)) && Number(record.sourcePageIndex) >= 0
      ? Math.floor(Number(record.sourcePageIndex))
      : null
  }
  return payload
}

function remoteStoryToLocal(row) {
  return {
    id: row.id,
    title: row.title || '',
    description: row.description || '',
    category: row.category || '',
    coverImage: row.cover_image || '',
    language: row.language === 'my' ? 'my' : 'en',
    pages: Array.isArray(row.pages) ? row.pages : [],
    userCreated: true,
    icon: '✍️',
    art: 'written',
    createdAt: toIsoOrNow(row.created_at),
    updatedAt: toIsoOrNow(row.updated_at),
  }
}

function localStoryToRemote(childId, story) {
  return {
    id: story.id,
    child_id: childId,
    title: story.title || '',
    description: story.description || '',
    category: story.category || '',
    cover_image: story.coverImage || '',
    language: story.language === 'my' ? 'my' : 'en',
    pages: Array.isArray(story.pages) ? story.pages : [],
    created_at: toIsoOrNow(story.createdAt),
    updated_at: toIsoOrNow(story.updatedAt),
    deleted_at: null,
  }
}

export async function pullChildProfileIntoLocal(childProfile) {
  if (!isSupabaseConfigured || !supabase || !childProfile?.id) {
    throw new Error('SUPABASE_NOT_CONFIGURED')
  }
  const childId = childProfile.id

  const [progressRes, favoritesRes, storiesRes, gardenRes, quizRes] = await Promise.all([
    supabase.from('reading_progress').select('*').eq('child_id', childId),
    supabase.from('favorite_stories').select('*').eq('child_id', childId).is('deleted_at', null),
    supabase.from('user_stories').select('*').eq('child_id', childId).is('deleted_at', null),
    supabase.from('garden_state').select('*').eq('child_id', childId).maybeSingle(),
    supabase.from('quiz_progress').select('*').eq('child_id', childId),
  ])

  if (progressRes.error) throw progressRes.error
  if (favoritesRes.error) throw favoritesRes.error
  if (storiesRes.error) throw storiesRes.error
  if (gardenRes.error && !isMissingRelationError(gardenRes.error)) throw gardenRes.error
  if (quizRes.error && !isMissingRelationError(quizRes.error)) throw quizRes.error

  saveLocalProfileId(childId)
  if (childProfile.parent_id) {
    saveCloudOwnerId(childProfile.parent_id)
  }
  saveProfileNickname(childProfile.nickname || '', { silent: true })
  saveProfileAvatar(childProfile.avatar_id || 'owl', { silent: true })
  clearFavoriteTombstones(null)
  clearStoryTombstones(null)

  const progressRecords = (progressRes.data || []).map(remoteProgressToLocal)
  const favoriteEntries = (favoritesRes.data || []).map((row) => ({
    storyId: row.story_id,
    addedAt: toIsoOrNow(row.added_at),
  }))
  const userStories = (storiesRes.data || []).map(remoteStoryToLocal)
  const remoteGarden = gardenRes.data?.state
    ? normalizeGardenState({ ...gardenRes.data.state, updatedAt: gardenRes.data.updated_at || gardenRes.data.state.updatedAt })
    : createDefaultGardenState()
  const remoteQuizMap = {}
  for (const row of quizRes.data || []) {
    remoteQuizMap[row.story_id] = remoteQuizToLocal(row)
  }

  replaceAllStoryQuizProgress(remoteQuizMap, { notifySync: false })

  await Promise.all([
    replaceAllReadingProgress(progressRecords),
    replaceAllFavorites(favoriteEntries),
    replaceAllUserStories(userStories),
    replaceGardenState(remoteGarden),
  ])

  return {
    activeProfile: childProfile,
    favoriteEntries,
  }
}

async function runSync(user, { adoptExistingIfLocalEmpty = true } = {}) {
  if (!isSupabaseConfigured || !supabase || !user?.id) return null
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('OFFLINE')
  }

  const parentId = user.id
  const savedOwnerId = readCloudOwnerId()
  let switchedAccount = false
  if (savedOwnerId && savedOwnerId !== parentId) {
    await resetLocalStateToFreshGuest()
    switchedAccount = true
  }

  let childProfiles = await fetchChildProfiles(parentId)
  let localId = readLocalProfileId()
  let activeProfile = childProfiles.find((profile) => profile.id === localId) || null

  // If this device's local UUID is not already one of this parent's cloud profiles
  // (e.g. after signing out to Guest mode or signing in on a fresh/shared device) and
  // the account already has a cloud profile, always restore their existing cloud profile
  // instead of minting a duplicate empty child profile.
  if (!activeProfile && childProfiles.length > 0 && (adoptExistingIfLocalEmpty || switchedAccount)) {
    activeProfile = childProfiles[0]
    await pullChildProfileIntoLocal(activeProfile)
    saveCloudOwnerId(parentId)
    return {
      syncedAt: new Date().toISOString(),
      childProfiles,
      activeProfile,
      switchedLocalData: true,
    }
  }

  const localNickname = readProfileNickname()
  const localAvatar = readProfileAvatar()
  const now = new Date().toISOString()

  // Ensure the active child profile exists & reflects latest local nickname/avatar
  const buildProfileUpsert = (profileId) => ({
    id: profileId,
    parent_id: parentId,
    nickname: localNickname || activeProfile?.nickname || '',
    avatar_id: localAvatar || activeProfile?.avatar_id || 'owl',
    updated_at: now,
  })

  let targetProfileId = activeProfile ? activeProfile.id : localId
  let { data: upsertedProfile, error: profileError } = await supabase
    .from('child_profiles')
    .upsert(buildProfileUpsert(targetProfileId), { onConflict: 'id' })
    .select('id, parent_id, nickname, avatar_id, created_at, updated_at')
    .single()

  // If localId already belongs to another parent in Supabase (e.g. legacy pre-isolation browser state),
  // wipe that other account's local copy cleanly before pulling or creating this parent's profile.
  if (profileError && !activeProfile && isProfileOwnershipConflict(profileError)) {
    const freshGuest = await resetLocalStateToFreshGuest()
    switchedAccount = true
    if (childProfiles.length > 0) {
      activeProfile = childProfiles[0]
      await pullChildProfileIntoLocal(activeProfile)
      saveCloudOwnerId(parentId)
      return {
        syncedAt: new Date().toISOString(),
        childProfiles,
        activeProfile,
        switchedLocalData: true,
      }
    }
    targetProfileId = freshGuest.profileId
    const retryRes = await supabase
      .from('child_profiles')
      .upsert(
        {
          id: targetProfileId,
          parent_id: parentId,
          nickname: '',
          avatar_id: 'owl',
          updated_at: now,
        },
        { onConflict: 'id' },
      )
      .select('id, parent_id, nickname, avatar_id, created_at, updated_at')
      .single()
    upsertedProfile = retryRes.data
    profileError = retryRes.error
  }
  if (profileError) throw profileError

  activeProfile = upsertedProfile
  saveLocalProfileId(activeProfile.id)
  saveCloudOwnerId(parentId)
  if (!localNickname && activeProfile.nickname) {
    saveProfileNickname(activeProfile.nickname, { silent: true })
  }

  const childId = activeProfile.id

  // Fetch remote and local datasets in parallel
  const [
    remoteProgressRes,
    remoteFavoritesRes,
    remoteStoriesRes,
    remoteGardenRes,
    remoteQuizRes,
    localProgress,
    localFavorites,
    localStories,
    localGarden,
  ] = await Promise.all([
    supabase.from('reading_progress').select('*').eq('child_id', childId),
    supabase.from('favorite_stories').select('*').eq('child_id', childId),
    supabase.from('user_stories').select('*').eq('child_id', childId),
    supabase.from('garden_state').select('*').eq('child_id', childId).maybeSingle(),
    supabase.from('quiz_progress').select('*').eq('child_id', childId),
    getAllReadingProgress().catch(() => []),
    getAllFavorites().catch(() => []),
    getAllUserStories().catch(() => []),
    getGardenState().catch(() => createDefaultGardenState()),
  ])

  if (remoteProgressRes.error) throw remoteProgressRes.error
  if (remoteFavoritesRes.error) throw remoteFavoritesRes.error
  if (remoteStoriesRes.error) throw remoteStoriesRes.error
  const gardenTableAvailable = !isMissingRelationError(remoteGardenRes.error)
  if (remoteGardenRes.error && gardenTableAvailable) throw remoteGardenRes.error
  const quizTableAvailable = !isMissingRelationError(remoteQuizRes.error)
  if (remoteQuizRes.error && quizTableAvailable) throw remoteQuizRes.error

  // 1. Merge reading progress
  const remoteProgressById = new Map((remoteProgressRes.data || []).map((row) => [row.story_id, remoteProgressToLocal(row)]))
  const localProgressById = new Map(localProgress.map((item) => [item.storyId, item]))
  const allProgressStoryIds = new Set([...remoteProgressById.keys(), ...localProgressById.keys()])
  const mergedProgress = []
  const progressUpserts = []

  for (const storyId of allProgressStoryIds) {
    const local = localProgressById.get(storyId)
    const remote = remoteProgressById.get(storyId)
    if (local && !remote) {
      mergedProgress.push(local)
      progressUpserts.push(localProgressToRemote(childId, local))
    } else if (remote && !local) {
      mergedProgress.push(remote)
    } else if (local && remote) {
      const localTime = parseTimestamp(local.lastOpenedAt)
      const remoteTime = parseTimestamp(remote.lastOpenedAt)
      const newer = localTime >= remoteTime ? local : remote
      const older = localTime >= remoteTime ? remote : local
      const completed = Boolean(local.completed || remote.completed)
      const localPos = Number.isFinite(Number(local.lastPosition)) ? Math.max(0, Math.floor(Number(local.lastPosition))) : 0
      const remotePos = Number.isFinite(Number(remote.lastPosition)) ? Math.max(0, Math.floor(Number(remote.lastPosition))) : 0
      const newerPos = localTime >= remoteTime ? localPos : remotePos
      const totalPages = newer.totalPages ?? older.totalPages
      const sourcePageIndex = newer.sourcePageIndex ?? older.sourcePageIndex
      const lastTextOffset = newer.lastTextOffset ?? older.lastTextOffset
      const merged = {
        ...newer,
        completed,
        lastPosition: completed ? Math.max(localPos, remotePos) : newerPos,
      }
      if (totalPages != null) merged.totalPages = totalPages
      if (sourcePageIndex != null) merged.sourcePageIndex = sourcePageIndex
      if (lastTextOffset != null) merged.lastTextOffset = lastTextOffset
      mergedProgress.push(merged)
      if (
        localTime > remoteTime ||
        merged.completed !== remote.completed ||
        merged.lastPosition !== remote.lastPosition ||
        (merged.totalPages ?? null) !== (remote.totalPages ?? null) ||
        (merged.sourcePageIndex ?? null) !== (remote.sourcePageIndex ?? null) ||
        (merged.lastTextOffset ?? null) !== (remote.lastTextOffset ?? null)
      ) {
        progressUpserts.push(localProgressToRemote(childId, merged))
      }
    }
  }

  // 2. Merge favorites (using timestamps & soft-delete tombstones)
  const localFavoriteTombstones = readFavoriteTombstones()
  const localFavById = new Map(localFavorites.map((entry) => [entry.storyId, entry]))
  const remoteFavById = new Map((remoteFavoritesRes.data || []).map((row) => [row.story_id, row]))
  const allFavIds = new Set([
    ...localFavById.keys(),
    ...remoteFavById.keys(),
    ...Object.keys(localFavoriteTombstones),
  ])
  const mergedFavorites = []
  const favoriteUpserts = []
  const clearedFavTombstones = []

  for (const storyId of allFavIds) {
    const localFav = localFavById.get(storyId)
    const localDel = localFavoriteTombstones[storyId]
    const remoteFav = remoteFavById.get(storyId)
    const localAddTime = parseTimestamp(localFav?.addedAt)
    const localDelTime = parseTimestamp(localDel)
    const remoteUpdateTime = parseTimestamp(remoteFav?.updated_at || remoteFav?.deleted_at || remoteFav?.added_at)
    const remoteDeleted = Boolean(remoteFav?.deleted_at)

    if (localDelTime > 0 && localDelTime >= localAddTime) {
      if (!remoteFav || !remoteDeleted || localDelTime > remoteUpdateTime) {
        favoriteUpserts.push({
          child_id: childId,
          story_id: storyId,
          added_at: remoteFav?.added_at || localDel,
          deleted_at: localDel,
          updated_at: localDel,
        })
      }
      clearedFavTombstones.push(storyId)
      continue
    }

    if (localFav && !remoteFav) {
      mergedFavorites.push(localFav)
      favoriteUpserts.push({
        child_id: childId,
        story_id: storyId,
        added_at: toIsoOrNow(localFav.addedAt),
        deleted_at: null,
        updated_at: toIsoOrNow(localFav.addedAt),
      })
    } else if (!localFav && remoteFav) {
      if (!remoteDeleted) {
        mergedFavorites.push({
          storyId,
          addedAt: toIsoOrNow(remoteFav.added_at),
        })
      }
    } else if (localFav && remoteFav) {
      if (remoteDeleted && remoteUpdateTime > localAddTime) {
        continue
      }
      const winnerAddedAt = localAddTime >= remoteUpdateTime
        ? toIsoOrNow(localFav.addedAt)
        : toIsoOrNow(remoteFav.added_at)
      mergedFavorites.push({ storyId, addedAt: winnerAddedAt })
      if (remoteDeleted || localAddTime > remoteUpdateTime) {
        favoriteUpserts.push({
          child_id: childId,
          story_id: storyId,
          added_at: winnerAddedAt,
          deleted_at: null,
          updated_at: winnerAddedAt,
        })
      }
    }
  }

  // 4. Merge user-written stories (last-write-wins + delete tombstones)
  const localStoryTombstones = readStoryTombstones()
  const localStoryById = new Map(localStories.map((story) => [story.id, story]))
  const remoteStoryById = new Map((remoteStoriesRes.data || []).map((row) => [row.id, row]))
  const allStoryIds = new Set([
    ...localStoryById.keys(),
    ...remoteStoryById.keys(),
    ...Object.keys(localStoryTombstones),
  ])
  const mergedStories = []
  const storyUpserts = []
  const clearedStoryTombstones = []

  for (const storyId of allStoryIds) {
    const localStory = localStoryById.get(storyId)
    const localDel = localStoryTombstones[storyId]
    const remoteRow = remoteStoryById.get(storyId)
    const localUpdTime = parseTimestamp(localStory?.updatedAt)
    const localDelTime = parseTimestamp(localDel)
    const remoteUpdTime = parseTimestamp(remoteRow?.updated_at || remoteRow?.deleted_at)
    const remoteDeleted = Boolean(remoteRow?.deleted_at)

    if (localDelTime > 0 && localDelTime >= localUpdTime) {
      if (remoteRow && (!remoteDeleted || localDelTime > remoteUpdTime)) {
        storyUpserts.push({
          ...remoteRow,
          child_id: childId,
          deleted_at: localDel,
          updated_at: localDel,
        })
      }
      clearedStoryTombstones.push(storyId)
      continue
    }

    if (localStory && !remoteRow) {
      mergedStories.push(localStory)
      storyUpserts.push(localStoryToRemote(childId, localStory))
    } else if (!localStory && remoteRow) {
      if (!remoteDeleted) {
        mergedStories.push(remoteStoryToLocal(remoteRow))
      }
    } else if (localStory && remoteRow) {
      if (remoteDeleted && remoteUpdTime > localUpdTime) {
        continue
      }
      if (localUpdTime >= remoteUpdTime) {
        mergedStories.push(localStory)
        if (remoteDeleted || localUpdTime > remoteUpdTime) {
          storyUpserts.push(localStoryToRemote(childId, localStory))
        }
      } else {
        mergedStories.push(remoteStoryToLocal(remoteRow))
      }
    }
  }

  // 5. Merge Story Garden state
  const { merged: mergedGarden, shouldPush: shouldPushGarden } = mergeGardenStates(
    localGarden,
    gardenTableAvailable ? remoteGardenRes.data : null,
  )

  // 6. Merge Quiz progress (union of solved question IDs + newer active attempt state)
  const localQuizMap = getAllStoryQuizProgress()
  const remoteQuizById = new Map(
    (quizTableAvailable ? remoteQuizRes.data || [] : []).map((row) => [row.story_id, remoteQuizToLocal(row)]),
  )
  const allQuizStoryIds = new Set([...Object.keys(localQuizMap), ...remoteQuizById.keys()])
  const mergedQuizMap = {}
  const quizUpserts = []

  for (const storyId of allQuizStoryIds) {
    const localQuiz = localQuizMap[storyId]
    const remoteQuiz = remoteQuizById.get(storyId)
    if (localQuiz && !remoteQuiz) {
      mergedQuizMap[storyId] = localQuiz
      quizUpserts.push(localQuizToRemote(childId, storyId, localQuiz))
    } else if (!localQuiz && remoteQuiz) {
      mergedQuizMap[storyId] = remoteQuiz
    } else if (localQuiz && remoteQuiz) {
      const localTime = Number(localQuiz.updatedAt) || 0
      const remoteTime = Number(remoteQuiz.updatedAt) || 0
      const newer = localTime >= remoteTime ? localQuiz : remoteQuiz
      const unionCorrect = Array.from(
        new Set([
          ...(Array.isArray(localQuiz.correctQuestionIds) ? localQuiz.correctQuestionIds : []),
          ...(Array.isArray(remoteQuiz.correctQuestionIds) ? remoteQuiz.correctQuestionIds : []),
        ]),
      )
      const merged = {
        activeQuestionIds: Array.isArray(newer.activeQuestionIds) ? newer.activeQuestionIds : [],
        correctQuestionIds: unionCorrect,
        questionIndex: Math.max(0, Number(newer.questionIndex) || 0),
        finished: Boolean(newer.finished),
        updatedAt: Math.max(localTime, remoteTime) || Date.now(),
      }
      mergedQuizMap[storyId] = merged
      const remoteCorrectCount = Array.isArray(remoteQuiz.correctQuestionIds) ? remoteQuiz.correctQuestionIds.length : 0
      if (localTime > remoteTime || unionCorrect.length > remoteCorrectCount) {
        quizUpserts.push(localQuizToRemote(childId, storyId, merged))
      }
    }
  }

  // Push remote upserts in parallel
  const pushPromises = []
  if (progressUpserts.length > 0) {
    pushPromises.push(
      supabase
        .from('reading_progress')
        .upsert(progressUpserts, { onConflict: 'child_id,story_id' })
        .then((res) => {
          if (res.error && isMissingProgressMetadataColumnError(res.error)) {
            const legacyUpserts = progressUpserts.map(({ total_pages, source_page_index, ...rest }) => rest)
            return supabase
              .from('reading_progress')
              .upsert(legacyUpserts, { onConflict: 'child_id,story_id' })
          }
          return res
        }),
    )
  }
  if (favoriteUpserts.length > 0) {
    pushPromises.push(
      supabase.from('favorite_stories').upsert(favoriteUpserts, { onConflict: 'child_id,story_id' }),
    )
  }
  if (storyUpserts.length > 0) {
    pushPromises.push(
      supabase.from('user_stories').upsert(storyUpserts, { onConflict: 'child_id,id' }),
    )
  }
  if (gardenTableAvailable && shouldPushGarden) {
    pushPromises.push(
      supabase.from('garden_state').upsert(
        {
          child_id: childId,
          state: mergedGarden,
          updated_at: toIsoOrNow(mergedGarden.updatedAt),
        },
        { onConflict: 'child_id' },
      ),
    )
  }
  if (quizTableAvailable && quizUpserts.length > 0) {
    pushPromises.push(
      supabase.from('quiz_progress').upsert(quizUpserts, { onConflict: 'child_id,story_id' }),
    )
  }

  const pushResults = await Promise.all(pushPromises)
  for (const res of pushResults) {
    if (res.error && !isMissingRelationError(res.error)) throw res.error
  }

  // Write merged results back to local offline storage
  replaceAllStoryQuizProgress(mergedQuizMap, { notifySync: false })
  await Promise.all([
    replaceAllReadingProgress(mergedProgress),
    replaceAllFavorites(mergedFavorites),
    replaceAllUserStories(mergedStories),
    replaceGardenState(mergedGarden),
  ])

  if (clearedFavTombstones.length > 0) clearFavoriteTombstones(clearedFavTombstones)
  if (clearedStoryTombstones.length > 0) clearStoryTombstones(clearedStoryTombstones)

  childProfiles = await fetchChildProfiles(parentId)
  return {
    syncedAt: new Date().toISOString(),
    childProfiles,
    activeProfile,
    switchedLocalData: switchedAccount,
  }
}

export function syncActiveProfileWithCloud(user, options) {
  if (activeSyncPromise) {
    if (user?.id) {
      pendingFollowUpSync = { user, options }
    }
    return activeSyncPromise
  }
  activeSyncPromise = runSync(user, options).finally(() => {
    activeSyncPromise = null
    const next = pendingFollowUpSync
    pendingFollowUpSync = null
    if (next?.user?.id) {
      syncActiveProfileWithCloud(next.user, next.options).catch(() => {})
    }
  })
  return activeSyncPromise
}
