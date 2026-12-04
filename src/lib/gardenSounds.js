let sharedGardenAudioCtx = null

function getGardenAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  try {
    if (!sharedGardenAudioCtx || sharedGardenAudioCtx.state === 'closed') {
      sharedGardenAudioCtx = new AudioCtx()
    }
    if (sharedGardenAudioCtx.state === 'suspended') {
      sharedGardenAudioCtx.resume().catch(() => {})
    }
    return sharedGardenAudioCtx
  } catch {
    return null
  }
}

function scheduleChirp(ctx, { startFreq, endFreq, startOffset, duration, peakGain = 0.09, type = 'sine' }) {
  const now = ctx.currentTime + startOffset
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(startFreq, now)
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration * 0.65)
  osc.frequency.exponentialRampToValueAtTime(startFreq * 1.08, now + duration)

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.018)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + duration + 0.02)
}

/**
 * Plays a gentle, cheerful 100% offline Web Audio birdsong melody
 * for the Story Garden's "Bird song" play button.
 */
export function playBirdSongChirp() {
  const ctx = getGardenAudioContext()
  if (!ctx) return
  try {
    // Cheerful "tweet-tweet, tweedle-dee!" phrase
    scheduleChirp(ctx, { startFreq: 1760, endFreq: 2480, startOffset: 0.0, duration: 0.13, peakGain: 0.085 })
    scheduleChirp(ctx, { startFreq: 1980, endFreq: 2790, startOffset: 0.16, duration: 0.14, peakGain: 0.09 })
    scheduleChirp(ctx, { startFreq: 2220, endFreq: 3120, startOffset: 0.36, duration: 0.11, peakGain: 0.08 })
    scheduleChirp(ctx, { startFreq: 2640, endFreq: 2080, startOffset: 0.49, duration: 0.13, peakGain: 0.075 })
    scheduleChirp(ctx, { startFreq: 2100, endFreq: 3320, startOffset: 0.65, duration: 0.22, peakGain: 0.095 })
  } catch {
    // Ignore playback errors in restricted audio contexts.
  }
}

/**
 * Plays a short sweet two-note bird chirp when tapping a garden bird directly.
 */
export function playShortBirdChirp() {
  const ctx = getGardenAudioContext()
  if (!ctx) return
  try {
    scheduleChirp(ctx, { startFreq: 1850, endFreq: 2620, startOffset: 0.0, duration: 0.12, peakGain: 0.08 })
    scheduleChirp(ctx, { startFreq: 2180, endFreq: 2960, startOffset: 0.14, duration: 0.15, peakGain: 0.085 })
  } catch {
    // Ignore playback errors in restricted audio contexts.
  }
}
