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
    readerLayout: 'image-left-text-right',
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
    },
    timingFiles: {
      en: '/stories/ma-pu-choi-and-the-little-snail/ma-pu-choi-and-the-little-snail-timing-en.json',
    },
  },
]

