import { openLocalDatabase, POINTS_STORE } from './localDatabase.js'

export const STORY_COMPLETION_POINTS = 10
export const CHALLENGE_QUESTION_POINTS = 2
export const POINTS_UPDATED_EVENT = 'story-library-points-updated'

const LEDGER_ID = 'points'

export async function getTotalPoints() {
  const database = await openLocalDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(POINTS_STORE, 'readonly')
    const request = transaction.objectStore(POINTS_STORE).get(LEDGER_ID)
    request.onsuccess = () => resolve(Number(request.result?.totalPoints) || 0)
    request.onerror = () => reject(request.error || new Error('Could not read points.'))
  })
}

function awardPoints(awardId, points) {
  return openLocalDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(POINTS_STORE, 'readwrite')
    const store = transaction.objectStore(POINTS_STORE)
    const request = store.get(LEDGER_ID)
    let result

    request.onsuccess = () => {
      const ledger = request.result || { id: LEDGER_ID, totalPoints: 0, awards: {} }
      ledger.awards ||= {}

      if (Object.hasOwn(ledger.awards, awardId)) {
        result = { awarded: false, pointsAwarded: 0, totalPoints: Number(ledger.totalPoints) || 0 }
        return
      }

      ledger.awards[awardId] = points
      ledger.totalPoints = (Number(ledger.totalPoints) || 0) + points
      result = { awarded: true, pointsAwarded: points, totalPoints: ledger.totalPoints }
      store.put(ledger)
    }
    request.onerror = () => transaction.abort()
    transaction.oncomplete = () => {
      if (result?.awarded && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(POINTS_UPDATED_EVENT, {
          detail: { totalPoints: result.totalPoints },
        }))
      }
      resolve(result)
    }
    transaction.onerror = () => reject(transaction.error || new Error('Could not save points.'))
    transaction.onabort = () => reject(transaction.error || new Error('Could not save points.'))
  }))
}

export function awardStoryCompletionPoints(storyId) {
  return awardPoints(`story-completion:${storyId}`, STORY_COMPLETION_POINTS)
}

export function awardChallengeQuestionPoints(storyId, questionId) {
  return awardPoints(`challenge-question:${storyId}:${questionId}`, CHALLENGE_QUESTION_POINTS)
}
