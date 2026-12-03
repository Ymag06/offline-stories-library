import { notifyLocalDataChanged } from './localProfile.js'

const QUIZ_PROGRESS_KEY = 'story-library-quiz-progress-v1'

export const QUIZ_PROGRESS_UPDATED_EVENT = 'story-library-quiz-progress-updated'

function readAllRawProgress() {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(QUIZ_PROGRESS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeAllRawProgress(records, { notifySync = true } = {}) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify(records))
    window.dispatchEvent(new CustomEvent(QUIZ_PROGRESS_UPDATED_EVENT))
    if (notifySync) notifyLocalDataChanged('quiz')
  } catch {
    // Ignore localStorage quota/privacy errors.
  }
}

export function getAllStoryQuizProgress() {
  return readAllRawProgress()
}

export function replaceAllStoryQuizProgress(records = {}, { notifySync = false } = {}) {
  const clean = {}
  if (records && typeof records === 'object') {
    for (const [storyId, record] of Object.entries(records)) {
      if (!storyId || !record || typeof record !== 'object') continue
      clean[storyId] = {
        activeQuestionIds: Array.isArray(record.activeQuestionIds) ? record.activeQuestionIds : [],
        correctQuestionIds: Array.isArray(record.correctQuestionIds) ? record.correctQuestionIds : [],
        questionIndex: Math.max(0, Number(record.questionIndex) || 0),
        finished: Boolean(record.finished),
        updatedAt: Number(record.updatedAt) || Date.now(),
      }
    }
  }
  writeAllRawProgress(clean, { notifySync })
  return clean
}

export function readStoryQuizProgress(storyId) {
  if (!storyId) return null
  const all = readAllRawProgress()
  const record = all[storyId]
  return record && typeof record === 'object' ? record : null
}

export function saveStoryQuizProgress(storyId, progress) {
  if (!storyId) return
  const all = readAllRawProgress()
  all[storyId] = {
    activeQuestionIds: Array.isArray(progress.activeQuestionIds)
      ? progress.activeQuestionIds
      : [],
    correctQuestionIds: Array.isArray(progress.correctQuestionIds)
      ? progress.correctQuestionIds
      : [],
    questionIndex: Math.max(0, Number(progress.questionIndex) || 0),
    finished: Boolean(progress.finished),
    updatedAt: Date.now(),
  }
  writeAllRawProgress(all)
}

export function clearStoryQuizProgress(storyId) {
  if (!storyId) return
  const all = readAllRawProgress()
  if (Object.hasOwn(all, storyId)) {
    delete all[storyId]
    writeAllRawProgress(all)
  }
}

export function resolveQuizSession(storyId, allQuestions) {
  const validById = new Map(allQuestions.map((item) => [item.question.en, item]))
  const saved = readStoryQuizProgress(storyId)

  if (!saved || allQuestions.length === 0) {
    return {
      activeQuestions: allQuestions,
      correctQuestionIds: new Set(),
      questionIndex: 0,
      finished: false,
    }
  }

  const correctIds = Array.isArray(saved.correctQuestionIds)
    ? saved.correctQuestionIds.filter((id) => validById.has(id))
    : []
  const correctSet = new Set(correctIds)
  const missedQuestions = allQuestions.filter((item) => !correctSet.has(item.question.en))

  if (missedQuestions.length === 0) {
    return {
      activeQuestions: allQuestions,
      correctQuestionIds: correctSet,
      questionIndex: 0,
      finished: true,
    }
  }

  if (saved.finished) {
    return {
      activeQuestions: missedQuestions,
      correctQuestionIds: correctSet,
      questionIndex: 0,
      finished: false,
    }
  }

  const restoredActive = Array.isArray(saved.activeQuestionIds)
    ? saved.activeQuestionIds.map((id) => validById.get(id)).filter(Boolean)
    : []
  const activeQuestions = restoredActive.length > 0 ? restoredActive : missedQuestions
  const clampedIndex = Math.min(
    Math.max(0, Number(saved.questionIndex) || 0),
    activeQuestions.length - 1,
  )

  return {
    activeQuestions,
    correctQuestionIds: correctSet,
    questionIndex: clampedIndex,
    finished: false,
  }
}

export function getQuizCardStatus(storyId, allQuestions) {
  const totalCount = allQuestions.length
  if (!storyId || totalCount === 0) {
    return { status: 'not_started', solvedCount: 0, totalCount }
  }

  const saved = readStoryQuizProgress(storyId)
  if (!saved) {
    return { status: 'not_started', solvedCount: 0, totalCount }
  }

  const validIds = new Set(allQuestions.map((item) => item.question.en))
  const solvedIds = new Set(
    (Array.isArray(saved.correctQuestionIds) ? saved.correctQuestionIds : []).filter((id) =>
      validIds.has(id),
    ),
  )
  const solvedCount = solvedIds.size

  if (solvedCount >= totalCount) {
    return { status: 'completed', solvedCount: totalCount, totalCount }
  }

  const hasProgress =
    solvedCount > 0 || Boolean(saved.finished) || (Number(saved.questionIndex) || 0) > 0
  if (hasProgress) {
    return { status: 'in_progress', solvedCount, totalCount }
  }

  return { status: 'not_started', solvedCount: 0, totalCount }
}
