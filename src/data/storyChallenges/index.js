import { hareAndTortoiseChallenge } from './hare-and-tortoise.js'
import { maPuKyewlChallenge } from './ma-pu-choi-and-the-little-snail.js'
import { lionAndMouseChallenge } from './lion-and-mouse.js'
import { goldenRabbitAndGoldenTigerChallenge } from './golden-rabbit-and-golden-tiger.js'
import { suwannathamaJatakaChallenge } from './suvanna-sama.js'
import { shwedagonPagodaChallenge } from './shwedagon-pagoda.js'
import { littleMagnetChallenge } from './little-magnet.js'
import { ourLittleEarthInSpaceChallenge } from './our-little-earth-in-space.js'

const challengesByStoryId = {
  'hare-and-tortoise': hareAndTortoiseChallenge,
  'ma-pu-choi-and-the-little-snail': maPuKyewlChallenge,
  'lion-and-mouse': lionAndMouseChallenge,
  'golden-rabbit-and-golden-tiger': goldenRabbitAndGoldenTigerChallenge,
  'suvanna-sama': suwannathamaJatakaChallenge,
  'shwedagon-pagoda': shwedagonPagodaChallenge,
  'little-magnet': littleMagnetChallenge,
  'our-little-earth-in-space': ourLittleEarthInSpaceChallenge,
}

export function getStoryChallenge(storyId) {
  return challengesByStoryId[storyId] || null
}
