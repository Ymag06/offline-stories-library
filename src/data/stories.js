const legacyCategories = [
  { id: 'all', label: { en: 'All stories', my: 'ပုံပြင်အားလုံး' } },
  { id: 'nature', label: { en: 'Nature', my: 'သဘာဝ' }, icon: '🌿', art: 'nature', hint: { en: 'Animals, plants, and outdoor wonders.', my: 'တိရစ္ဆာန်၊ အပင်နှင့် သဘာဝအံ့ဖွယ်များအကြောင်း။' } },
  { id: 'adventure', label: { en: 'Adventure', my: 'စွန့်စားခန်း' }, icon: '🧭', art: 'adventure', hint: { en: 'Set off on a small, exciting journey.', my: 'စိတ်လှုပ်ရှားဖွယ် ခရီးလေးတစ်ခုကို စတင်လိုက်ပါ။' } },
  { id: 'friendship', label: { en: 'Friendship', my: 'မိတ်ဆွေများ' }, icon: '♡', art: 'friendship', hint: { en: 'Meet kind friends and solve things together.', my: 'မိတ်ဆွေကောင်းများနှင့် တွေ့ဆုံပြီး အတူတကွ ဖြေရှင်းကြပါ။' } },
  { id: 'learning', label: { en: 'Learning', my: 'လေ့လာသင်ယူခြင်း' }, icon: '✦', art: 'learning', hint: { en: 'Discover a new idea in every story.', my: 'ပုံပြင်တစ်ပုဒ်စီမှ စိတ်ကူးအသစ်များကို ရှာဖွေပါ။' } },
]

export const mainCategories = [
  { id: 'stories', label: { en: 'Stories', my: 'ပုံပြင်များ' }, icon: '📚' },
  { id: 'knowledge-corner', label: { en: 'Knowledge Corner', my: 'ဗဟုသုတကဏ္ဍ' }, icon: '🔭' },
  { id: 'poem', label: { en: 'Poem', my: 'ကဗျာများ' }, icon: '✍️' },
]

export const categories = [
  { id: 'life-lessons', mainCategoryId: 'stories', label: { en: 'Life Lessons', my: 'ဘဝသင်ခန်းစာ' } },
  { id: 'adventure', mainCategoryId: 'stories', label: { en: 'Adventure', my: 'စွန့်စားခန်း' } },
  { id: 'nature-environment', mainCategoryId: 'stories', label: { en: 'Nature & Environment', my: 'သဘာဝနှင့် ပတ်ဝန်းကျင်' } },
  { id: 'jataka-tales', mainCategoryId: 'stories', label: { en: 'Jataka Tales', my: 'ဇာတ်နိပါတ်' } },
  { id: 'traditions-customs', mainCategoryId: 'stories', label: { en: 'Traditions & Customs', my: 'ရိုးရာဓလေ့များ' } },
  { id: 'history-journeys', mainCategoryId: 'knowledge-corner', label: { en: 'Historical Journeys', my: 'သမိုင်းခရီးစဉ်' } },
  { id: 'science-world', mainCategoryId: 'knowledge-corner', label: { en: 'World of Science', my: 'သိပ္ပံကမ္ဘာ' } },
  { id: 'space-world', mainCategoryId: 'knowledge-corner', label: { en: 'World of Space', my: 'အာကာသကမ္ဘာ' } },
  { id: 'natural-world', mainCategoryId: 'knowledge-corner', label: { en: 'Natural World', my: 'သဘာဝလောက' } },
  { id: 'myanmar-poetry', mainCategoryId: 'poem', label: { en: 'Myanmar Poetry Corner', my: 'မြန်မာကဗျာရပ်ဝန်း' } },
  { id: 'english-poetry', mainCategoryId: 'poem', label: { en: 'English Poetry Corner', my: 'အင်္ဂလိပ်ကဗျာရပ်ဝန်း' } },
]

export const storySubcategories = categories.filter((category) => category.mainCategoryId === 'stories')

const legacyCategoryAliases = {
  nature: 'nature-environment',
  learning: 'life-lessons',
}

export function getStoryCategory(categoryId) {
  const category = categories.find((item) => item.id === categoryId)
  if (category) return category
  const alias = legacyCategoryAliases[categoryId]
  if (alias) return categories.find((item) => item.id === alias) || null
  return legacyCategories.find((item) => item.id === categoryId) || null
}

function storyImages(storyId, firstNumber, lastNumber) {
  return Array.from(
    { length: lastNumber - firstNumber + 1 },
    (_, index) => `/stories/${storyId}/page-${firstNumber + index}.jpg`,
  )
}

export const stories = [
  {
    id: 'hare-and-tortoise',
    title: { en: 'The Hare and the Tortoise', my: 'ယုန်နှင့်လိပ်ပုံပြင်' },
    description: {
      en: 'A slow, steady tortoise takes on a speedy hare in a surprising race.',
      my: 'အပြေးမြန်တဲ့ ယုန်လေးနဲ့ ဇွဲရှိတဲ့ လိပ်လေးတို့ရဲ့ အပြေးပြိုင်ပွဲ ပုံပြင်။',
    },
    category: 'life-lessons',
    minutes: 3,
    icon: '🐢',
    art: 'adventure',
    featured: true,
    popularityRank: 1,
    addedOrder: 101,
    coverImage: '/stories/hare-and-tortoise/cover.png',
    pageImages: Array.from({ length: 5 }, (_, index) => `/stories/hare-and-tortoise/page-${index + 1}.png`),
    audioFiles: {
      en: '/stories/hare-and-tortoise/audio-en.mp3',
      my: '/stories/hare-and-tortoise/audio-my.mp3',
    },
    timingFiles: {
      en: '/stories/hare-and-tortoise/hare-and-tortoise-timing-en.json',
      my: '/stories/hare-and-tortoise/hareandtortoise_myaudio.mp3.json',
    },
  },
  {
    id: 'ma-pu-choi-and-the-little-snail',
    title: { en: 'Ma Pu Kyewl and the Little Snail', my: 'မပုကြွယ်နှင့် ခရုငယ်လေး' },
    description: {
      en: 'A tiny snail helps Ma Pu Kyewl find the courage to keep trying.',
      my: 'ခရုငယ်လေးကို ကြည့်ပြီး မပုကြွယ် ဇွဲမလျှော့ဘဲ ဆက်ကြိုးစားခဲ့ပုံ။',
    },
    category: 'life-lessons',
    minutes: 7,
    icon: '🐌',
    art: 'learning',
    featured: true,
    popularityRank: 3,
    addedOrder: 102,
    coverImage: '/stories/ma-pu-choi-and-the-little-snail/coverphoto.png',
    pageImagesByLanguage: {
      en: [
        '/stories/ma-pu-choi-and-the-little-snail/scene_01_school_arrival.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_02_teacher_and_prize.png',
        null,
        '/stories/ma-pu-choi-and-the-little-snail/scene_04_finds_little_snail.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_05_snail_reaches_top.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_06_studies_at_night.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_07_happy_morning.png',
        null,
        '/stories/ma-pu-choi-and-the-little-snail/scene_08_recites_in_class.png',
        null,
        '/stories/ma-pu-choi-and-the-little-snail/scene_09_receives_prize.png',
      ],
      my: [
        '/stories/ma-pu-choi-and-the-little-snail/scene_01_school_arrival.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_02_teacher_and_prize.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_04_finds_little_snail.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_05_snail_reaches_top.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_06_studies_at_night.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_07_happy_morning.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_08_recites_in_class.png',
        '/stories/ma-pu-choi-and-the-little-snail/scene_09_receives_prize.png',
      ],
    },
    audioFiles: {
      en: '/stories/ma-pu-choi-and-the-little-snail/audio-en.mp3',
      my: '/stories/ma-pu-choi-and-the-little-snail/mapukwel.mp3',
    },
    timingFiles: {
      en: '/stories/ma-pu-choi-and-the-little-snail/ma-pu-choi-and-the-little-snail-timing-en.json',
      my: '/stories/ma-pu-choi-and-the-little-snail/mapukwel_my.json',
    },
  },
  {
    id: 'lion-and-mouse',
    title: { en: 'The Lion and the Mouse', my: 'ခြင်္သေ့နှင့် ကြွက်' },
    description: {
      en: 'A tiny mouse proves that even the smallest friend can help a big lion.',
      my: 'ကြွက်ကလေးတစ်ကောင်က ခြင်္သေ့ကြီးကို ကျေးဇူးပြန်ဆပ်ခဲ့တဲ့ ချစ်စရာပုံပြင်။',
    },
    category: 'life-lessons',
    minutes: 3,
    icon: '🦁',
    art: 'friendship',
    featured: true,
    popularityRank: 2,
    addedOrder: 103,
    coverImage: '/stories/lion-and-mouse/cover.jpg',
    pageImages: storyImages('lion-and-mouse', 2, 7),
  },
  {
    id: 'grasshopper-and-ant',
    title: { en: 'The Grasshopper and the Ant', my: 'နှံကောင်နှင့် ပုရွက်ဆိတ်' },
    description: {
      en: 'A busy little ant prepares for winter while a playful grasshopper sings.',
      my: 'ဆောင်းရာသီအတွက် ကြိုတင်ပြင်ဆင်တဲ့ ပုရွက်ဆိတ်လေးနဲ့ နှံကောင်လေးရဲ့ ပုံပြင်။',
    },
    category: 'life-lessons',
    minutes: 4,
    icon: '🦗',
    art: 'nature',
    featured: true,
    popularityRank: 7,
    addedOrder: 104,
    coverImage: '/stories/grasshopper-and-ant/cover.jpg',
    pageImages: storyImages('grasshopper-and-ant', 2, 8),
  },
  {
    id: 'golden-goose',
    title: { en: 'The Goose That Laid Golden Eggs', my: 'ရွှေဥဥသော ငန်း' },
    description: {
      en: 'A farmer couple learns why patience is worth more than greed.',
      my: 'နေ့တိုင်း ရွှေဥဥပေးတဲ့ ငန်းလေးနဲ့ လောဘကြီးတဲ့ လယ်သမားလင်မယားအကြောင်း။',
    },
    category: 'life-lessons',
    minutes: 3,
    icon: '🥚',
    art: 'learning',
    featured: true,
    popularityRank: 6,
    addedOrder: 105,
    coverImage: '/stories/golden-goose/page-2.jpg',
    pageImages: storyImages('golden-goose', 2, 6),
  },
  {
    id: 'golden-rabbit-and-golden-tiger',
    title: { en: 'The Golden Rabbit and the Golden Tiger', my: 'ရွှေယုန်နှင့် ရွှေကျား' },
    description: {
      en: 'Two best friends team up on a brave journey to find a new home.',
      my: 'သူငယ်ချင်းနှစ်ကောင် အတူလက်တွဲပြီး တောအုပ်သစ်ဆီ ခရီးထွက်ခဲ့ကြပုံ။',
    },
    category: 'adventure',
    minutes: 3,
    icon: '🐇',
    art: 'adventure',
    featured: true,
    popularityRank: 5,
    addedOrder: 106,
    coverImage: '/stories/golden-rabbit-and-golden-tiger/page-2.jpg',
    pageImages: storyImages('golden-rabbit-and-golden-tiger', 2, 7),
  },
  {
    id: 'suvanna-sama',
    title: { en: 'The Story of Suvaṇṇa Sāma', my: 'သုဝဏ္ဏသာမ ဇာတ်တော်' },
    description: {
      en: 'A kind son’s love for his blind parents leads to a gentle miracle.',
      my: 'မျက်မမြင် မိဘနှစ်ပါးကို မေတ္တာအပြည့်နဲ့ ပြုစုခဲ့တဲ့ သုဝဏ္ဏသာမအကြောင်း။',
    },
    category: 'jataka-tales',
    minutes: 5,
    icon: '🦌',
    art: 'nature',
    featured: true,
    popularityRank: 4,
    addedOrder: 107,
    coverImage: '/stories/suvanna-sama/page-2.jpg',
    pageImages: storyImages('suvanna-sama', 2, 7),
  },
  {
    id: 'prince-who-stole-sesame-seeds',
    title: { en: 'The Prince Who Stole Sesame Seeds', my: 'နှမ်းခိုးစားသော မင်းသား' },
    description: {
      en: 'A wise teacher helps a young prince learn honesty and gratitude.',
      my: 'ဆရာကောင်းရဲ့ ဆုံးမမှုကြောင့် ကျေးဇူးသိတတ်လာတဲ့ မင်းသားလေးအကြောင်း။',
    },
    category: 'jataka-tales',
    minutes: 5,
    icon: '👑',
    art: 'learning',
    featured: true,
    popularityRank: 8,
    addedOrder: 108,
    coverImage: '/stories/prince-who-stole-sesame-seeds/cover.jpg',
    pageImages: storyImages('prince-who-stole-sesame-seeds', 1, 9),
    audioFiles: {
      en: '/stories/prince-who-stole-sesame-seeds/audio-en.mp3',
    },
    timingFiles: {
      en: '/stories/prince-who-stole-sesame-seeds/prince-who-stole-sesame-seeds-timing-en.json',
    },
  },
  {
    id: 'shwedagon-pagoda',
    title: { en: 'The History of the Shwedagon Pagoda', my: 'ရွှေတိဂုံစေတီတော်ကြီး၏ သမိုင်းကြောင်း' },
    description: {
      en: 'The story of two brothers who carried sacred relics to Singuttara Hill.',
      my: 'ကုန်သည်ညီနောင်နှစ်ဦးက ဆံတော်ရှစ်ဆူကို ပင့်ဆောင်ပြီး ရွှေတိဂုံစေတီတော် တည်ထားခဲ့ပုံ။',
    },
    category: 'history-journeys',
    minutes: 4,
    icon: '🛕',
    art: 'learning',
    featured: true,
    popularityRank: 9,
    addedOrder: 109,
    coverImage: '/stories/%E1%80%9B%E1%80%BD%E1%80%BE%E1%80%B1%E1%80%90%E1%80%AD%E1%80%82%E1%80%AF%E1%80%B6%E1%80%85%E1%80%B1%E1%80%90%E1%80%AE%E1%80%90%E1%80%B1%E1%80%AC%E1%80%BA%E1%80%80%E1%80%BC%E1%80%AE%E1%80%B8%E1%80%9B%E1%80%B2%E1%80%B7%20%E1%80%9E%E1%80%99%E1%80%AD%E1%80%AF%E1%80%84%E1%80%BA%E1%80%B8%E1%80%80%E1%80%BC%E1%80%B1%E1%80%AC%E1%80%84%E1%80%BA%E1%80%B8/%E1%80%9B%E1%80%BD%E1%80%BE%E1%80%B1%E1%80%90%E1%80%AD%E1%80%82%E1%80%AF%E1%80%B6%E1%80%85%E1%80%B1%E1%80%90%E1%80%AE%E1%80%90%E1%80%B1%E1%80%AC%E1%80%BA%E1%80%80%E1%80%BC%E1%80%AE%E1%80%B8%E1%80%9B%E1%80%B2%E1%80%B7%20%E1%80%9E%E1%80%99%E1%80%AD%E1%80%AF%E1%80%84%E1%80%BA%E1%80%B8%E1%80%80%E1%80%BC%E1%80%B1%E1%80%AC%E1%80%84%E1%80%BA%E1%80%B8.jpg',
  },
  {
    id: 'little-magnet',
    title: { en: 'The Magic Power of the Little Magnet', my: 'သံလိုက်လေးရဲ့ မှော်အစွမ်း' },
    description: {
      en: 'Join Little Magnet to see what it pulls, how poles work, and how compasses guide ships.',
      my: 'ဖိုးသံလိုက်လေးရဲ့ ဆွဲအားနဲ့ သံလိုက်အိမ်မြှောင် ဘယ်လိုအလုပ်လုပ်လဲ လေ့လာကြမယ်။',
    },
    category: 'science-world',
    minutes: 3,
    icon: '🧲',
    art: 'learning',
    featured: true,
    popularityRank: 10,
    addedOrder: 110,
    coverImage: '/stories/%E1%80%9E%E1%80%B6%E1%80%9C%E1%80%AD%E1%80%AF%E1%80%80%E1%80%BA%E1%80%9C%E1%80%B1%E1%80%B8%E1%80%9B%E1%80%B2%E1%80%B7%20%E1%80%99%E1%80%BE%E1%80%B1%E1%80%AC%E1%80%BA%E1%80%A1%E1%80%85%E1%80%BD%E1%80%99%E1%80%BA%E1%80%B8/%E1%80%9E%E1%80%B6%E1%80%9C%E1%80%AD%E1%80%AF%E1%80%80%E1%80%BA%E1%80%9C%E1%80%B1%E1%80%B8%E1%80%9B%E1%80%B2%E1%80%B7%20%E1%80%99%E1%80%BE%E1%80%B1%E1%80%AC%E1%80%BA%E1%80%A1%E1%80%85%E1%80%BD%E1%80%99%E1%80%BA%E1%80%B8.jpg',
  },
  {
    id: 'our-little-earth-in-space',
    title: { en: 'Our Little Earth in Space', my: 'အာကာသထဲက ကျွန်ုပ်တို့ရဲ့ ကမ္ဘာလေး' },
    description: {
      en: 'Find out why Earth looks blue, how gravity keeps us grounded, and why we have day and night.',
      my: 'ကမ္ဘာကြီး ဘာကြောင့် အပြာရောင်ဖြစ်နေလဲနဲ့ နေ၊ လတို့ရဲ့ အံ့ဖွယ်အကြောင်းအရာများ။',
    },
    category: 'space-world',
    minutes: 4,
    icon: '🌍',
    art: 'nature',
    featured: true,
    popularityRank: 11,
    addedOrder: 111,
    coverImage: '/stories/%E1%80%A1%E1%80%AC%E1%80%80%E1%80%AC%E1%80%9E%E1%80%91%E1%80%B2%E1%80%80%20%E1%80%80%E1%80%BB%E1%80%BD%E1%80%94%E1%80%BA%E1%80%AF%E1%80%95%E1%80%BA%E1%80%90%E1%80%AD%E1%80%AF%E1%80%B7%E1%80%9B%E1%80%B2%E1%80%B7%20%E1%80%80%E1%80%99%E1%80%B9%E1%80%98%E1%80%AC%E1%80%9C%E1%80%B1%E1%80%B8/%E1%80%A1%E1%80%AC%E1%80%80%E1%80%AC%E1%80%9E%E1%80%91%E1%80%B2%E1%80%80%20%E1%80%80%E1%80%BB%E1%80%BD%E1%80%94%E1%80%BA%E1%80%AF%E1%80%95%E1%80%BA%E1%80%90%E1%80%AD%E1%80%AF%E1%80%B7%E1%80%9B%E1%80%B2%E1%80%B7%20%E1%80%80%E1%80%99%E1%80%B9%E1%80%98%E1%80%AC%E1%80%9C%E1%80%B1%E1%80%B8.jpg',
  },
]

