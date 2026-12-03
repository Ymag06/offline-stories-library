const QUIZ_SOUND_KEY = 'story-library-quiz-sound'

let sharedAudioContext = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  try {
    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioCtx()
    }
    if (sharedAudioContext.state === 'suspended') {
      sharedAudioContext.resume().catch(() => {})
    }
    return sharedAudioContext
  } catch {
    return null
  }
}

function scheduleTone(ctx, { frequency, startOffset, duration, type = 'sine', peakGain = 0.14 }) {
  const now = ctx.currentTime + startOffset
  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()

  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, now)

  gainNode.gain.setValueAtTime(0.0001, now)
  gainNode.gain.linearRampToValueAtTime(peakGain, now + 0.015)
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)

  oscillator.start(now)
  oscillator.stop(now + duration + 0.02)
}

export function readQuizSoundEnabled() {
  try {
    return window.localStorage.getItem(QUIZ_SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

export function saveQuizSoundEnabled(enabled) {
  try {
    window.localStorage.setItem(QUIZ_SOUND_KEY, enabled ? 'on' : 'off')
  } catch {
    // Ignore storage errors for sound preference.
  }
}

export function playCorrectSound() {
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    scheduleTone(ctx, { frequency: 523.25, startOffset: 0, duration: 0.22, type: 'sine', peakGain: 0.15 })
    scheduleTone(ctx, { frequency: 659.25, startOffset: 0.08, duration: 0.24, type: 'sine', peakGain: 0.16 })
    scheduleTone(ctx, { frequency: 783.99, startOffset: 0.16, duration: 0.36, type: 'sine', peakGain: 0.17 })
  } catch {
    // Ignore playback errors in restricted audio contexts.
  }
}

export function playIncorrectSound() {
  const ctx = getAudioContext()
  if (!ctx) return
  try {
    scheduleTone(ctx, { frequency: 329.63, startOffset: 0, duration: 0.18, type: 'triangle', peakGain: 0.12 })
    scheduleTone(ctx, { frequency: 246.94, startOffset: 0.12, duration: 0.26, type: 'triangle', peakGain: 0.11 })
  } catch {
    // Ignore playback errors in restricted audio contexts.
  }
}
