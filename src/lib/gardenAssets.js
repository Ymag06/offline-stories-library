import { GARDEN_PUBLIC_ASSET_SET } from 'virtual:garden-assets'

const SUPPORTED_EXTS = ['webp', 'png', 'jpg', 'jpeg', 'svg']

function findFirstAvailableAsset(candidates) {
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate && GARDEN_PUBLIC_ASSET_SET.has(candidate)) {
      return candidate
    }
  }
  return null
}

function buildCandidates(basePath) {
  return SUPPORTED_EXTS.map((ext) => `${basePath}.${ext}`)
}

export function resolveGardenBackgroundSrc(explicitSrc = null) {
  if (typeof explicitSrc === 'string' && explicitSrc.trim()) {
    if (!explicitSrc.startsWith('/garden/') || GARDEN_PUBLIC_ASSET_SET.has(explicitSrc)) {
      return explicitSrc
    }
  }
  return findFirstAvailableAsset(buildCandidates('/garden/garden-bg'))
}

export function resolveGardenSoilSrc(explicitSrc = null) {
  if (typeof explicitSrc === 'string' && explicitSrc.trim()) {
    if (!explicitSrc.startsWith('/garden/') || GARDEN_PUBLIC_ASSET_SET.has(explicitSrc)) {
      return explicitSrc
    }
  }
  return findFirstAvailableAsset(buildCandidates('/garden/soil-patch'))
}

export function resolveGardenRewardSrc(reward) {
  if (!reward) return null
  if (typeof reward.image === 'string' && reward.image.trim()) {
    if (!reward.image.startsWith('/garden/') || GARDEN_PUBLIC_ASSET_SET.has(reward.image)) {
      return reward.image
    }
  }
  if (!reward.id) return null
  return findFirstAvailableAsset(buildCandidates(`/garden/rewards/${reward.id}`))
}

export function resolveGardenCompanionSrc(companion) {
  if (!companion) return null
  if (typeof companion.image === 'string' && companion.image.trim()) {
    if (!companion.image.startsWith('/garden/') || GARDEN_PUBLIC_ASSET_SET.has(companion.image)) {
      return companion.image
    }
  }
  if (!companion.id) return null
  return findFirstAvailableAsset(buildCandidates(`/garden/companions/${companion.id}`))
}
