import { useCallback, useEffect, useRef, useState } from 'react'
import {
  GARDEN_CACHE_KEY,
  GARDEN_UPDATED_EVENT,
  getPointsSummary,
  readCachedPointsSummary,
} from './garden.js'
import { POINTS_CACHE_KEY, POINTS_UPDATED_EVENT } from './points.js'

export function usePointsSummary() {
  const [summary, setSummary] = useState(readCachedPointsSummary)
  const [pointsUnavailable, setPointsUnavailable] = useState(false)
  const requestIdRef = useRef(0)

  const refresh = useCallback(async ({ syncFromCacheFirst = false } = {}) => {
    if (syncFromCacheFirst) {
      setSummary(readCachedPointsSummary())
      setPointsUnavailable(false)
    }

    const requestId = ++requestIdRef.current
    try {
      const next = await getPointsSummary()
      if (requestId !== requestIdRef.current) return next
      setSummary(next)
      setPointsUnavailable(false)
      return next
    } catch {
      if (requestId !== requestIdRef.current) return null
      setPointsUnavailable(true)
      return null
    }
  }, [])

  useEffect(() => {
    refresh()

    const handleUpdate = () => {
      refresh({ syncFromCacheFirst: true })
    }

    const handleStorage = (event) => {
      if (
        !event.key ||
        event.key === POINTS_CACHE_KEY ||
        event.key === GARDEN_CACHE_KEY
      ) {
        refresh({ syncFromCacheFirst: true })
      }
    }

    window.addEventListener(POINTS_UPDATED_EVENT, handleUpdate)
    window.addEventListener(GARDEN_UPDATED_EVENT, handleUpdate)
    window.addEventListener('storage', handleStorage)

    return () => {
      requestIdRef.current += 1
      window.removeEventListener(POINTS_UPDATED_EVENT, handleUpdate)
      window.removeEventListener(GARDEN_UPDATED_EVENT, handleUpdate)
      window.removeEventListener('storage', handleStorage)
    }
  }, [refresh])

  return {
    totalPoints: summary.totalPoints,
    spentPoints: summary.spentPoints,
    availablePoints: summary.availablePoints,
    pointsUnavailable,
    refresh,
  }
}
