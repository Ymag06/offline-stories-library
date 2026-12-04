import { hareAndTortoiseChallenge } from './hare-and-tortoise.js'
import { maPuKyewlChallenge } from './ma-pu-choi-and-the-little-snail.js'
import { lionAndMouseChallenge } from './lion-and-mouse.js'
import { grasshopperAndAntChallenge } from './grasshopper-and-ant.js'
import { goldenGooseChallenge } from './golden-goose.js'
import { goldenRabbitAndGoldenTigerChallenge } from './golden-rabbit-and-golden-tiger.js'
import { suwannathamaJatakaChallenge } from './suvanna-sama.js'
import { princeWhoStoleSesameSeedsChallenge } from './prince-who-stole-sesame-seeds.js'
import { shwedagonPagodaChallenge } from './shwedagon-pagoda.js'
import { littleMagnetChallenge } from './little-magnet.js'
import { ourLittleEarthInSpaceChallenge } from './our-little-earth-in-space.js'

const challengesByStoryId = {
  'hare-and-tortoise': hareAndTortoiseChallenge,
  'ma-pu-choi-and-the-little-snail': maPuKyewlChallenge,
  'lion-and-mouse': lionAndMouseChallenge,
  'grasshopper-and-ant': grasshopperAndAntChallenge,
  'golden-goose': goldenGooseChallenge,
  'golden-rabbit-and-golden-tiger': goldenRabbitAndGoldenTigerChallenge,
  'suvanna-sama': suwannathamaJatakaChallenge,
  'prince-who-stole-sesame-seeds': princeWhoStoleSesameSeedsChallenge,
  'shwedagon-pagoda': shwedagonPagodaChallenge,
  'little-magnet': littleMagnetChallenge,
  'our-little-earth-in-space': ourLittleEarthInSpaceChallenge,
}

export function getStoryChallenge(storyId) {
  return challengesByStoryId[storyId] || null
}
