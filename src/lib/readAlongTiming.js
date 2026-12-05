function mapExactTimingSegmentsToText(storyText, timingData) {
  let textCursor = 0
  let previousStart = -1
  let previousEnd = 0

  return timingData.map((segment, index) => {
    const start = segment?.start_time
    const end = segment?.end_time
    const text = segment?.text

    if (typeof text !== 'string' || !text.length || typeof start !== 'number' || typeof end !== 'number' || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
      throw new Error(`Timing segment ${index + 1} has invalid text or times.`)
    }
    if (start < previousStart || start < previousEnd) {
      throw new Error(`Timing segment ${index + 1} overlaps or is out of order.`)
    }

    const textStart = storyText.indexOf(text, textCursor)
    if (textStart < 0) {
      throw new Error(`Timing segment ${index + 1} does not match the displayed story text exactly.`)
    }

    const textEnd = textStart + text.length
    textCursor = textEnd
    previousStart = start
    previousEnd = end
    return { text, start, end, textStart, textEnd }
  })
}

const WORD_CHARACTER = /[\p{L}\p{M}\p{N}]/u
const TIMED_WORD = /^[\p{L}\p{M}\p{N}]+(?:['’\-][\p{L}\p{M}\p{N}]+)*/u

function mapSuppliedWordTimingsToText(storyText, wordSegments) {
  const mappedSegments = []
  const lowerStoryText = storyText.toLocaleLowerCase()
  let textCursor = 0
  let previousStart = -1
  let previousEnd = 0

  for (const segment of wordSegments) {
    const rawText = typeof segment?.text === 'string' ? segment.text.trim() : ''
    const word = rawText.match(TIMED_WORD)?.[0]
    if (!word) continue

    const lowerWord = word.toLocaleLowerCase()
    let searchCursor = textCursor
    let textStart = -1
    while (searchCursor < storyText.length) {
      const candidateStart = lowerStoryText.indexOf(lowerWord, searchCursor)
      if (candidateStart < 0) break

      const candidateEnd = candidateStart + word.length
      const before = candidateStart > 0 ? storyText[candidateStart - 1] : ''
      const after = candidateEnd < storyText.length ? storyText[candidateEnd] : ''
      if (!WORD_CHARACTER.test(before) && !WORD_CHARACTER.test(after)) {
        textStart = candidateStart
        break
      }
      searchCursor = candidateStart + 1
    }
    if (textStart < 0) continue

    const textEnd = textStart + word.length
    const skippedText = storyText.slice(textCursor, textStart)
    const skippedWordCount = skippedText.match(/[\p{L}\p{M}\p{N}]+/gu)?.length || 0
    if (skippedWordCount > 1) continue

    const start = segment.start_time
    const end = segment.end_time
    textCursor = textEnd
    if (
      typeof start !== 'number' ||
      typeof end !== 'number' ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end <= start ||
      start < previousStart ||
      start < previousEnd
    ) {
      continue
    }

    mappedSegments.push({
      text: storyText.slice(textStart, textEnd),
      start,
      end,
      textStart,
      textEnd,
    })
    previousStart = start
    previousEnd = end
  }

  return mappedSegments
}

function mapSuppliedMyanmarWordTimingsToText(storyText, wordSegments) {
  const mappedSegments = []
  let textCursor = 0
  let previousStart = -1
  let previousEnd = 0

  for (const segment of wordSegments) {
    const rawText = typeof segment?.text === 'string' ? segment.text.trim() : ''
    const word = rawText.match(TIMED_WORD)?.[0]
    if (!word) continue

    const textStart = storyText.indexOf(word, textCursor)
    if (textStart < 0) continue

    const textEnd = textStart + word.length
    const start = segment.start_time
    const end = segment.end_time
    textCursor = textEnd
    if (
      typeof start !== 'number' ||
      typeof end !== 'number' ||
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      end <= start ||
      start < previousStart ||
      start < previousEnd
    ) {
      continue
    }

    mappedSegments.push({
      text: storyText.slice(textStart, textEnd),
      start,
      end,
      textStart,
      textEnd,
    })
    previousStart = start
    previousEnd = end
  }

  return mappedSegments
}

/**
 * Maps direct timing arrays literally. It also accepts supplied word-timing
 * exports, keeping only exact displayed words in order and skipping transcript
 * mismatches instead of guessing their text positions.
 */
export function mapTimingSegmentsToText(storyText, timingData) {
  if (Array.isArray(timingData)) {
    return mapExactTimingSegmentsToText(storyText, timingData)
  }
  if (!Array.isArray(timingData?.segments)) {
    throw new Error('Timing data must be an array or a supplied word-timing export.')
  }

  const wordSegments = timingData.segments.flatMap((segment) =>
    Array.isArray(segment?.words) ? segment.words : [],
  )
  const languageCode = String(timingData.language_code || '').toLowerCase()
  if (languageCode === 'mya' || languageCode === 'my' || languageCode === 'bur') {
    // These entries already define Burmese timing boundaries. Match each one
    // literally without relying on whitespace or Latin-style word boundaries.
    return mapSuppliedMyanmarWordTimingsToText(storyText, wordSegments)
  }
  return mapSuppliedWordTimingsToText(storyText, wordSegments)
}

export function findTimingSegmentAtTime(segments, seconds) {
  if (!segments.length || !Number.isFinite(seconds) || seconds < segments[0].start) return -1

  let low = 0
  let high = segments.length - 1

  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    const segment = segments[middle]
    if (seconds < segment.start) high = middle - 1
    else if (seconds >= segment.end) low = middle + 1
    else return middle
  }

  // Keep the most recent segment active through timing gaps so its highlight
  // stays visible until the next spoken word begins.
  return Math.max(0, high)
}
