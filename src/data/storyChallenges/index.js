import { hareAndTortoiseChallenge } from './hare-and-tortoise.js'
import { maPuKyewlChallenge } from './ma-pu-choi-and-the-little-snail.js'

const challengesByStoryId = {
  'hare-and-tortoise': hareAndTortoiseChallenge,
  'ma-pu-choi-and-the-little-snail': maPuKyewlChallenge,
}

export function getStoryChallenge(storyId) {
  return challengesByStoryId[storyId] || null
}
