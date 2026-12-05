import myShadow from './storySources/my-shadow/my-shadow-en.txt?raw'
import twinkleTwinkle from './storySources/twinkle-twinkle-little-star/twinkle-twinkle-little-star-en.txt?raw'
import maryHadALittleLamb from './storySources/mary-had-a-little-lamb/mary-had-a-little-lamb-en.txt?raw'
import littleUmbrellaAndMaNi from './storySources/little-umbrella-and-ma-ni/little-umbrella-and-ma-ni-my.txt?raw'
import phoeLaMin from './storySources/phoe-la-min/phoe-la-min-my.txt?raw'
import wasoAndWagaung from './storySources/waso-and-wagaung/waso-and-wagaung-my.txt?raw'
import phatnut from './storySources/phatnut/phatnut-my.txt?raw'
import { suppliedStoryCards, toSuppliedStoryCard } from './suppliedStoryCards.js'

const poem = (text, contentLanguage) => ({
  contentLanguage,
  preserveLineBreaks: true,
  pages: [text],
})

export const suppliedPoemContentByTitle = {
  'My Shadow': poem(myShadow, 'en'),
  'Twinkle, Twinkle, Little Star': poem(twinkleTwinkle, 'en'),
  'Mary Had a Little Lamb': poem(maryHadALittleLamb, 'en'),
  'The Little Umbrella and Ma Ni': poem(littleUmbrellaAndMaNi, 'my'),
  'Phoe La Min': poem(phoeLaMin, 'my'),
  'Waso and Wagaung': poem(wasoAndWagaung, 'my'),
  'ဖိနပ်ညီ': poem(phatnut, 'my'),
}

export const suppliedLibraryStories = suppliedStoryCards.map((item, index) =>
  toSuppliedStoryCard(
    { ...item, ...suppliedPoemContentByTitle[item.titleEn] },
    index,
  ),
)

export const readableSuppliedStories = suppliedLibraryStories.filter((story) => story.canRead !== false)
