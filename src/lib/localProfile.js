const NICKNAME_KEY = 'story-library-profile-nickname'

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
