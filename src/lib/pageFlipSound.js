const PAGE_FLIP_SOUND_KEY = 'story-library-page-flip-sound'
const MIN_FLIP_INTERVAL_MS = 160

let sharedAudioContext = null
let cachedNoiseBuffer = null
let cachedNoiseSampleRate = 0
let lastFlipPlayedAt = 0

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  try {
    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
      sharedAudioContext = new AudioCtx()
      cachedNoiseBuffer = null
      cachedNoiseSampleRate = 0
    }
    if (sharedAudioContext.state === 'suspended') {
      sharedAudioContext.resume().catch(() => {})
    }
    return sharedAudioContext
  } catch {
    return null
  }
}

function getPaperNoiseBuffer(ctx) {
  if (cachedNoiseBuffer && cachedNoiseSampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer
  }
  const durationSeconds = 0.45
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSeconds))
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)

  // Generate warm pink-tinted noise so the paper rustle sounds soft and natural.
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.969 * b2 + white * 0.153852
    b3 = 0.8665 * b3 + white * 0.3104856
    b4 = 0.55 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.016898
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
    data[i] = Math.max(-1, Math.min(1, pink))
  }

  cachedNoiseBuffer = buffer
  cachedNoiseSampleRate = ctx.sampleRate
  return buffer
}

export function readPageFlipSoundEnabled() {
  try {
    return window.localStorage.getItem(PAGE_FLIP_SOUND_KEY) !== 'off'
  } catch {
    return true
  }
}

export function savePageFlipSoundEnabled(enabled) {
  try {
    window.localStorage.setItem(PAGE_FLIP_SOUND_KEY, enabled ? 'on' : 'off')
  } catch {
    // Ignore storage errors for sound preference.
  }
}

/**
 * Plays a gentle, 100% offline Web Audio paper page-turn sound.
 * Layered pink-noise filters simulate paper lift, crisp edge friction, and soft settle.
 */
export function playPageFlipSound() {
  const nowMs = Date.now()
  if (nowMs - lastFlipPlayedAt < MIN_FLIP_INTERVAL_MS) return

  const ctx = getAudioContext()
  if (!ctx) return

  lastFlipPlayedAt = nowMs

  try {
    const noiseBuffer = getPaperNoiseBuffer(ctx)
    const now = ctx.currentTime
    // Subtle pitch/timbre variation so consecutive flips feel organic.
    const toneScale = 0.93 + Math.random() * 0.14

    // Layer 1: Main paper whoosh / lift across the book.
    const bodySource = ctx.createBufferSource()
    bodySource.buffer = noiseBuffer
    const bodyHighpass = ctx.createBiquadFilter()
    bodyHighpass.type = 'highpass'
    bodyHighpass.frequency.setValueAtTime(280 * toneScale, now)

    const bodyBandpass = ctx.createBiquadFilter()
    bodyBandpass.type = 'bandpass'
    bodyBandpass.Q.setValueAtTime(1.35, now)
    bodyBandpass.frequency.setValueAtTime(850 * toneScale, now)
    bodyBandpass.frequency.exponentialRampToValueAtTime(1950 * toneScale, now + 0.11)
    bodyBandpass.frequency.exponentialRampToValueAtTime(1050 * toneScale, now + 0.27)

    const bodyGain = ctx.createGain()
    bodyGain.gain.setValueAtTime(0.0001, now)
    bodyGain.gain.linearRampToValueAtTime(0.24, now + 0.045)
    bodyGain.gain.exponentialRampToValueAtTime(0.11, now + 0.16)
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)

    bodySource.connect(bodyHighpass)
    bodyHighpass.connect(bodyBandpass)
    bodyBandpass.connect(bodyGain)
    bodyGain.connect(ctx.destination)
    bodySource.start(now, 0, 0.3)

    // Layer 2: Crisp paper-edge friction whisper.
    const crispStart = now + 0.035
    const crispSource = ctx.createBufferSource()
    crispSource.buffer = noiseBuffer
    const crispFilter = ctx.createBiquadFilter()
    crispFilter.type = 'bandpass'
    crispFilter.Q.setValueAtTime(2.1, crispStart)
    crispFilter.frequency.setValueAtTime(2400 * toneScale, crispStart)
    crispFilter.frequency.exponentialRampToValueAtTime(3600 * toneScale, crispStart + 0.08)
    crispFilter.frequency.exponentialRampToValueAtTime(2100 * toneScale, crispStart + 0.19)

    const crispGain = ctx.createGain()
    crispGain.gain.setValueAtTime(0.0001, crispStart)
    crispGain.gain.linearRampToValueAtTime(0.095, crispStart + 0.035)
    crispGain.gain.exponentialRampToValueAtTime(0.0001, crispStart + 0.2)

    crispSource.connect(crispFilter)
    crispFilter.connect(crispGain)
    crispGain.connect(ctx.destination)
    crispSource.start(crispStart, 0.05, 0.22)

    // Layer 3: Soft page settle / landing puff.
    const settleStart = now + 0.17
    const settleSource = ctx.createBufferSource()
    settleSource.buffer = noiseBuffer
    const settleFilter = ctx.createBiquadFilter()
    settleFilter.type = 'lowpass'
    settleFilter.frequency.setValueAtTime(480 * toneScale, settleStart)
    settleFilter.frequency.exponentialRampToValueAtTime(240 * toneScale, settleStart + 0.1)

    const settleGain = ctx.createGain()
    settleGain.gain.setValueAtTime(0.0001, settleStart)
    settleGain.gain.linearRampToValueAtTime(0.11, settleStart + 0.022)
    settleGain.gain.exponentialRampToValueAtTime(0.0001, settleStart + 0.11)

    settleSource.connect(settleFilter)
    settleFilter.connect(settleGain)
    settleGain.connect(ctx.destination)
    settleSource.start(settleStart, 0.12, 0.13)
  } catch {
    // Ignore playback errors in restricted audio contexts.
  }
}
