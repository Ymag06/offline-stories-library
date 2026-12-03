import { useCallback, useEffect, useState } from 'react'
import {
  createDefaultGardenState,
  GARDEN_CACHE_KEY,
  GARDEN_UPDATED_EVENT,
  getGardenState,
  readCachedGardenState,
} from './garden.js'

function getInitialGarden() {
  return readCachedGardenState() || createDefaultGardenState()
}

export function useGardenSummary({ syncFromLocalHistory = false } = {}) {
  const [garden, setGarden] = useState(getInitialGarden)
  const [unavailable, setUnavailable] = useState(false)

  const refresh = useCallback(async (syncHistory = false) => {
    try {
      const next = await getGardenState({ syncFromLocalHistory: syncHistory })
      setGarden(next)
      setUnavailable(false)
      return next
    } catch {
      const cached = readCachedGardenState()
      if (cached) {
        setGarden(cached)
        setUnavailable(false)
      } else {
        setUnavailable(true)
      }
      return null
    }
  }, [])

  useEffect(() => {
    let active = true
    getGardenState({ syncFromLocalHistory })
      .then((next) => {
        if (!active) return
        setGarden(next)
        setUnavailable(false)
      })
      .catch(() => {
        if (!active) return
        const cached = readCachedGardenState()
        if (cached) {
          setGarden(cached)
          setUnavailable(false)
        } else {
          setUnavailable(true)
        }
      })

    const handleGardenUpdated = (event) => {
      if (event?.detail?.state) {
        setGarden(event.detail.state)
        setUnavailable(false)
      } else {
        refresh(false)
      }
    }

    const handleStorage = (event) => {
      if (event.key === GARDEN_CACHE_KEY) {
        refresh(false)
      }
    }

    window.addEventListener(GARDEN_UPDATED_EVENT, handleGardenUpdated)
    window.addEventListener('storage', handleStorage)
    return () => {
      active = false
      window.removeEventListener(GARDEN_UPDATED_EVENT, handleGardenUpdated)
      window.removeEventListener('storage', handleStorage)
    }
  }, [refresh, syncFromLocalHistory])

  return {
    garden,
    completedLearningCount: garden.completedLearningCount,
    completedLearningIds: garden.completedLearningIds,
    completedStoryReads: garden.completedStoryReads,
    completedStoryQuizzes: garden.completedStoryQuizzes,
    unlockedRewards: garden.unlockedRewards,
    gardenItems: garden.gardenItems,
    pendingAnimationRewardId: garden.pendingAnimationRewardId,
    unavailable,
    refresh,
  }
}
