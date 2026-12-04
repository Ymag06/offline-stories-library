import { DEFAULT_AVATAR_ID, normalizeAvatarId } from '../components/AnimalAvatars.jsx'

const PROFILE_ID_KEY = 'story-library-profile-id'
const CLOUD_OWNER_ID_KEY = 'story-library-cloud-owner-id'
const NICKNAME_KEY = 'story-library-profile-nickname'
const AVATAR_KEY = 'story-library-profile-avatar'
const ACCOUNT_PROMPT_DISMISSED_KEY = 'story-library-account-prompt-dismissed'
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export const LOCAL_DATA_CHANGED_EVENT = 'story-library-local-data-changed'

export function notifyLocalDataChanged(source = 'local') {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(LOCAL_DATA_CHANGED_EVENT, { detail: { source } }))
}

export function generateUuid() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < 16; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function readLocalProfileId() {
  try {
    const saved = window.localStorage.getItem(PROFILE_ID_KEY)
    if (saved && UUID_PATTERN.test(saved)) return saved
    const created = generateUuid()
    window.localStorage.setItem(PROFILE_ID_KEY, created)
    return created
  } catch {
    return generateUuid()
  }
}

export function saveLocalProfileId(profileId) {
  if (!profileId || !UUID_PATTERN.test(profileId)) return false
  try {
    window.localStorage.setItem(PROFILE_ID_KEY, profileId)
    return true
  } catch {
    return false
  }
}

export function readCloudOwnerId() {
  try {
    const saved = window.localStorage.getItem(CLOUD_OWNER_ID_KEY)
    return saved && UUID_PATTERN.test(saved) ? saved : ''
  } catch {
    return ''
  }
}

export function saveCloudOwnerId(parentId) {
  try {
    if (parentId && UUID_PATTERN.test(parentId)) {
      window.localStorage.setItem(CLOUD_OWNER_ID_KEY, parentId)
    } else {
      window.localStorage.removeItem(CLOUD_OWNER_ID_KEY)
    }
    return true
  } catch {
    return false
  }
}

export function readProfileNickname() {
  try {
    return window.localStorage.getItem(NICKNAME_KEY) || ''
  } catch {
    return ''
  }
}

export function saveProfileNickname(value, { silent = false } = {}) {
  const nickname = String(value || '').trim().slice(0, 24)
  try {
    if (nickname) window.localStorage.setItem(NICKNAME_KEY, nickname)
    else window.localStorage.removeItem(NICKNAME_KEY)
    if (!silent) notifyLocalDataChanged('profile')
    return { nickname, saved: true }
  } catch {
    return { nickname, saved: false }
  }
}

export function readProfileAvatar() {
  try {
    return normalizeAvatarId(window.localStorage.getItem(AVATAR_KEY) || DEFAULT_AVATAR_ID)
  } catch {
    return DEFAULT_AVATAR_ID
  }
}

export function saveProfileAvatar(value, { silent = false } = {}) {
  const avatarId = normalizeAvatarId(value)
  try {
    window.localStorage.setItem(AVATAR_KEY, avatarId)
    if (!silent) notifyLocalDataChanged('profile')
    return { avatarId, saved: true }
  } catch {
    return { avatarId, saved: false }
  }
}

export function readAccountPromptDismissed() {
  try {
    return window.localStorage.getItem(ACCOUNT_PROMPT_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

export function saveAccountPromptDismissed(dismissed = true) {
  try {
    if (dismissed) window.localStorage.setItem(ACCOUNT_PROMPT_DISMISSED_KEY, '1')
    else window.localStorage.removeItem(ACCOUNT_PROMPT_DISMISSED_KEY)
  } catch {
    // Ignore storage errors for prompt dismissal.
  }
}
