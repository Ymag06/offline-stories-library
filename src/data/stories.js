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
      en: 'A steady tortoise shows a boastful hare that patience can win the race.',
      my: 'ဇွဲရှိရှိ ဆက်လက်ကြိုးစားခြင်းက အရေးကြီးကြောင်း ယုန်နှင့်လိပ်တို့၏ ပြိုင်ပွဲက သင်ပြပေးသည်။',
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
      en: 'A determined little snail inspires Ma Pu Kyewl to keep studying and reach her goal.',
      my: 'ခရုငယ်လေး၏ ဇွဲလုံ့လကို အတုယူကာ မပုကြွယ်သည် ကြိုးစားစာကျက်ပြီး မိမိရည်မှန်းချက်ကို အောင်မြင်ခဲ့သည်။',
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
      en: 'A tiny mouse repays a mighty lion’s kindness by freeing him from a hunter’s net.',
      my: 'ကြွက်ကလေးက မုဆိုးပိုက်ကွန်ထဲ မိနေသော ခြင်္သေ့ကြီးကို ကယ်တင်ပြီး ကျေးဇူးပြန်ဆပ်ခဲ့သည်။',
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
      en: 'A hardworking ant saves food for winter while a playful grasshopper learns why it matters.',
      my: 'ဆောင်းရာသီအတွက် အစာစုသော ပုရွက်ဆိတ်လေးထံမှ နှံကောင်လေး သင်ခန်းစာ ရခဲ့သည်။',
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
      en: 'A farmer couple’s greed costs them the goose that laid a golden egg every day.',
      my: 'လောဘကြီးသော လယ်သမား လင်မယားသည် နေ့တိုင်း ရွှေဥဥပေးသော ငန်းလေးကို ဆုံးရှုံးခဲ့ရသည်။',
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
      en: 'Two best friends combine strength and cleverness on a journey to a new forest.',
      my: 'သူငယ်ချင်းနှစ်ကောင်သည် ခွန်အားနှင့် ဉာဏ်ပညာကို ပေါင်းစပ်ကာ တောအုပ်သစ်ဆီသို့ ခရီးနှင်ခဲ့ကြသည်။',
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
      en: 'A young man’s loving care for his blind parents brings about a wonderful recovery.',
      my: 'မျက်မမြင် မိဘနှစ်ပါးကို ချစ်ခင်ပြုစုသော သုဝဏ္ဏသာမ၏ မိဘကျေးဇူးသိတတ်မှု ဇာတ်တော်။',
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
      en: 'Based on the Tilamuṭṭhi Jātaka, this story shows how a teacher’s wise discipline guides a young prince toward gratitude and good character.',
      my: 'ငါးရာ့ငါးဆယ်နိပါတ်တော်လာ တိလမုဋ္ဌိဇာတ်ကို အခြေခံထားသည့် ဆရာနှင့် တပည့်ကြားမှ ကျေးဇူးတရားနှင့် ဆုံးမပဲ့ပြင်မှု ဇာတ်တော်။',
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
      en: 'Discover how two merchant brothers brought eight sacred hair relics to Singuttara Hill to build the golden Shwedagon Pagoda.',
      my: 'ကုန်သည်ညီနောင်နှစ်ဦးက ဆံတော်ရှစ်ဆူကို သိင်္ဂုတ္တရကုန်းတော်သို့ ပင့်ဆောင်ကာ ရွှေတိဂုံစေတီတော်ကြီး တည်ထားခဲ့ပုံ သမိုင်းကြောင်း။',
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
      en: 'Follow curious Little Magnet as he discovers what he can pull, how north and south poles work, and how compasses guide sailors.',
      my: 'ဖိုးသံလိုက်လေးရဲ့ မမြင်ရတဲ့ ဆွဲအား၊ မြောက်ဝင်ရိုးစွန်းနဲ့ တောင်ဝင်ရိုးစွန်းအကြောင်းနဲ့ သံလိုက်အိမ်မြှောင် ဖြစ်လာပုံ။',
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
      en: 'Explore why Earth shines blue from space, how gravity holds us steady, and how the Sun and Moon give us day, night, and seasons.',
      my: 'ကမ္ဘာကြီး အပြာရောင် တောက်ပနေရတဲ့အကြောင်း၊ ကမ္ဘာမြေဆွဲအားနဲ့ နေမင်းကြီး၊ လမင်းကြီးတို့ရဲ့ အံ့ဖွယ်အကြောင်းအရာများ။',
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

