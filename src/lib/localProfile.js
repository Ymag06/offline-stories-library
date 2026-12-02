import { DEFAULT_AVATAR_ID, normalizeAvatarId } from '../components/AnimalAvatars.jsx'

const NICKNAME_KEY = 'story-library-profile-nickname'
const AVATAR_KEY = 'story-library-profile-avatar'

export function readProfileNickname() {
  try {
    return window.localStorage.getItem(NICKNAME_KEY) || ''
  } catch {
    return ''
  }
}

export function saveProfileNickname(value) {
  const nickname = String(value || '').trim().slice(0, 24)
  try {
    if (nickname) window.localStorage.setItem(NICKNAME_KEY, nickname)
    else window.localStorage.removeItem(NICKNAME_KEY)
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

export function saveProfileAvatar(value) {
  const avatarId = normalizeAvatarId(value)
  try {
    window.localStorage.setItem(AVATAR_KEY, avatarId)
    return { avatarId, saved: true }
  } catch {
    return { avatarId, saved: false }
  }
}
