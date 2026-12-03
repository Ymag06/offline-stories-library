export const GARDEN_PLOT_COUNT = 9
export const WATER_COST_POINTS = 5
export const MAX_GROWTH_STAGE = 3

export const WELCOME_SEED_ID = 'welcome-daisy'
export const STORYTELLER_SEED_ID = 'storyteller-rainbow'

export const GARDEN_PLANTS = [
  {
    id: WELCOME_SEED_ID,
    storyId: null,
    source: 'welcome',
    shopCost: 8,
    accent: '#f5b82e',
    petalColor: '#fff8db',
    name: {
      en: 'Sunbeam Daisy',
      my: 'နေခြည်ဒေစီပန်း',
    },
    description: {
      en: 'A cheerful welcome flower to begin your offline reading garden.',
      my: 'သင့်ပုံပြင်ဥယျာဉ်ကို စတင်ရန် လက်ဆောင်ပေးထားသော နေခြည်ဒေစီပန်းလေး။',
    },
    unlockHint: {
      en: 'Free welcome gift for starting your garden!',
      my: 'ဥယျာဉ်စတင်ခြင်းအတွက် အခမဲ့လက်ဆောင်!',
    },
  },
  {
    id: 'hare-carrot-clover',
    storyId: 'hare-and-tortoise',
    source: 'story',
    shopCost: 10,
    accent: '#e87834',
    petalColor: '#5fa85a',
    name: {
      en: 'Steady Clover',
      my: 'ဇွဲကလိုဗာပန်း',
    },
    description: {
      en: 'A lucky four-leaf clover with a sweet carrot sprout from the forest race.',
      my: 'ယုန်နှင့်လိပ် ပြိုင်ပွဲမှ ကံကောင်းစေသော ကလိုဗာနှင့် မုန်လာဥပင်လေး။',
    },
    unlockHint: {
      en: 'Finish reading "The Hare and the Tortoise"',
      my: '“ယုန်နှင့်လိပ်ပုံပြင်” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: 'snail-dewdrop-fern',
    storyId: 'ma-pu-choi-and-the-little-snail',
    source: 'story',
    shopCost: 10,
    accent: '#4ea38a',
    petalColor: '#87d4be',
    name: {
      en: 'Dewdrop Fern',
      my: 'နှင်းစက် ဖန်ပင်',
    },
    description: {
      en: 'A gentle emerald fern sparkling with morning dew, inspired by the determined snail.',
      my: 'ဇွဲရှိသော ခရုငယ်လေးကို အမှတ်ရစေသည့် မနက်ခင်းနှင်းစက် ဖန်ပင်လေး။',
    },
    unlockHint: {
      en: 'Finish reading "Ma Pu Kyewl and the Little Snail"',
      my: '“မပုကြွယ်နှင့် ခရုငယ်လေး” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: 'lion-sunflower',
    storyId: 'lion-and-mouse',
    source: 'story',
    shopCost: 10,
    accent: '#e69b1e',
    petalColor: '#ffd447',
    name: {
      en: 'Brave Sunflower',
      my: 'ရဲရင့်နေကြာပန်း',
    },
    description: {
      en: 'A bright sunflower with a warm golden mane, celebrating friendship and kindness.',
      my: 'မေတ္တာနှင့် သူငယ်ချင်းကောင်းကို ဂုဏ်ပြုသော ရွှေရောင်နေကြာပန်းကြီး။',
    },
    unlockHint: {
      en: 'Finish reading "The Lion and the Mouse"',
      my: '“ခြင်္သေ့နှင့် ကြွက်” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: 'ant-berry-bush',
    storyId: 'grasshopper-and-ant',
    source: 'story',
    shopCost: 10,
    accent: '#d64e64',
    petalColor: '#f2798f',
    name: {
      en: 'Harvest Berry Bush',
      my: 'သီးနှံ ဘယ်ရီချုံ',
    },
    description: {
      en: 'A cozy little bush full of rosy winter berries saved with care.',
      my: 'ကြိုးစားစုဆောင်းထားသော အနီရောင် ဘယ်ရီသီးလေးများ ပြည့်နေသည့် ချုံပင်။',
    },
    unlockHint: {
      en: 'Finish reading "The Grasshopper and the Ant"',
      my: '“နှံကောင်နှင့် ပုရွက်ဆိတ်” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: 'goose-golden-marigold',
    storyId: 'golden-goose',
    source: 'story',
    shopCost: 10,
    accent: '#d99816',
    petalColor: '#ffe066',
    name: {
      en: 'Golden Marigold',
      my: 'ရွှေထပ်တစ်ရာပန်း',
    },
    description: {
      en: 'A shimmering marigold that blooms one patient petal at a time.',
      my: 'တစ်ပွင့်ချင်း စိတ်ရှည်စွာ ပွင့်လန်းလာသော ရွှေရောင် ထပ်တစ်ရာပန်း။',
    },
    unlockHint: {
      en: 'Finish reading "The Goose That Laid Golden Eggs"',
      my: '“ရွှေဥဥသော ငန်း” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: 'tiger-moon-bamboo',
    storyId: 'golden-rabbit-and-golden-tiger',
    source: 'story',
    shopCost: 10,
    accent: '#4d945b',
    petalColor: '#98d69c',
    name: {
      en: 'Moonlit Bamboo',
      my: 'လရောင် ဝါးပင်',
    },
    description: {
      en: 'Tall, graceful forest bamboo standing strong through every adventure.',
      my: 'စွန့်စားခန်းတိုင်းတွင် ကြံ့ခိုင်စွာ ရပ်တည်သော တောအုပ်ဝါးပင်လေး။',
    },
    unlockHint: {
      en: 'Finish reading "The Golden Rabbit and the Golden Tiger"',
      my: '“ရွှေယုန်နှင့် ရွှေကျား” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: 'sama-sacred-lotus',
    storyId: 'suvanna-sama',
    source: 'story',
    shopCost: 10,
    accent: '#db6e9c',
    petalColor: '#ffc2dc',
    name: {
      en: 'Kindness Lotus',
      my: 'မေတ္တာ ကြာပန်း',
    },
    description: {
      en: 'A peaceful pink lotus blooming gently beside the forest stream.',
      my: 'တောစမ်းချောင်းနံဘေးတွင် အေးချမ်းစွာ ပွင့်လန်းသော ပန်းရောင်ကြာပန်း။',
    },
    unlockHint: {
      en: 'Finish reading "The Story of Suvaṇṇa Sāma"',
      my: '“သုဝဏ္ဏသာမ ဇာတ်တော်” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: 'prince-sesame-blossom',
    storyId: 'prince-who-stole-sesame-seeds',
    source: 'story',
    shopCost: 10,
    accent: '#c48f36',
    petalColor: '#f7df9c',
    name: {
      en: 'Golden Sesame Bloom',
      my: 'ရွှေနှမ်းပန်းလေး',
    },
    description: {
      en: 'Delicate cream-and-gold sesame blossoms reminding us of honest habits.',
      my: 'ရိုးသားမှုကို အမှတ်ရစေသော ရွှေရောင် နှမ်းပန်းပွင့်လေးများ။',
    },
    unlockHint: {
      en: 'Finish reading "The Prince Who Stole Sesame Seeds"',
      my: '“နှမ်းခိုးစားသော မင်းသား” ကို ဖတ်ပြီးရင် ရရှိမည်',
    },
  },
  {
    id: STORYTELLER_SEED_ID,
    storyId: null,
    source: 'writing',
    shopCost: 12,
    accent: '#7c6ae6',
    petalColor: '#f6a8d4',
    name: {
      en: 'Storyteller Rainbow Flower',
      my: 'ပုံပြင်ရေးသူ သက်တံပန်း',
    },
    description: {
      en: 'A magical multicolor flower awarded for writing your very own story!',
      my: 'ကိုယ်ပိုင်ပုံပြင် ဖန်တီးရေးသားခြင်းအတွက် ရရှိသော သက်တံရောင်ပန်းလေး။',
    },
    unlockHint: {
      en: 'Write and save your own story in My Stories',
      my: '“ရေးရန်” တွင် ကိုယ်ပိုင်ပုံပြင်တစ်ပုဒ် ရေးသားသိမ်းဆည်းပါ',
    },
  },
]

export const GARDEN_DECORATIONS = [
  {
    id: 'ladybug',
    cost: 8,
    name: { en: 'Lucky Ladybug Stone', my: 'ကျိုင်းကောင်ကျောက်တုံး' },
    description: {
      en: 'A cheerful red ladybug resting on a mossy garden pebble.',
      my: 'ရေညှိတက်နေသော ကျောက်တုံးပေါ်တွင် နားနေသည့် ကျိုင်းကောင်လေး။',
    },
  },
  {
    id: 'butterflies',
    cost: 10,
    name: { en: 'Fluttering Butterflies', my: 'လိပ်ပြာလေးများ' },
    description: {
      en: 'Two playful butterflies dancing above your blooming flowers.',
      my: 'ပွင့်လန်းနေသော ပန်းပင်များအပေါ်တွင် ပျံဝဲနေသည့် လိပ်ပြာနှစ်ကောင်။',
    },
  },
  {
    id: 'lantern',
    cost: 12,
    name: { en: 'Cozy Firefly Lantern', my: 'ပိုးစုန်းကြူး မီးအိမ်' },
    description: {
      en: 'A warm glowing garden lantern that shines softly at bedtime.',
      my: 'ညအချိန်တွင် နွေးထွေးစွာ လင်းလက်ပေးသော ဥယျာဉ်မီးအိမ်လေး။',
    },
  },
  {
    id: 'birdhouse',
    cost: 15,
    name: { en: 'Storybook Birdhouse', my: 'ငှက်အိမ်ကလေး' },
    description: {
      en: 'A painted wooden birdhouse with a friendly little songbird.',
      my: 'ချစ်စရာငှက်ငယ်လေး နားခိုရာ သစ်သားငှက်အိမ်ကလေး။',
    },
  },
  {
    id: 'bench',
    cost: 18,
    name: { en: 'Reading Bench', my: 'စာဖတ်ခုံတန်းလေး' },
    description: {
      en: 'A sunny wooden bench with an open storybook waiting for you.',
      my: 'ပုံပြင်စာအုပ်လေး တင်ထားသော သစ်သားစာဖတ်ခုံတန်းလေး။',
    },
  },
  {
    id: 'pond',
    cost: 22,
    name: { en: 'Sparkling Lily Pond', my: 'ကြာကန်ကလေး' },
    description: {
      en: 'A peaceful mini pond with floating lily pads and shimmering ripples.',
      my: 'ကြာရွက်လေးများ ပေါ်နေသည့် အေးချမ်းသော ရေကန်ငယ်လေး။',
    },
  },
]

const PLANTS_BY_ID = new Map(GARDEN_PLANTS.map((plant) => [plant.id, plant]))
const PLANTS_BY_STORY_ID = new Map(
  GARDEN_PLANTS.filter((plant) => plant.storyId).map((plant) => [plant.storyId, plant]),
)
const DECORATIONS_BY_ID = new Map(GARDEN_DECORATIONS.map((item) => [item.id, item]))

export function getGardenPlant(plantId) {
  return PLANTS_BY_ID.get(plantId) || null
}

export function getGardenPlantForStory(storyId) {
  return PLANTS_BY_STORY_ID.get(storyId) || null
}

export function getGardenDecoration(decorationId) {
  return DECORATIONS_BY_ID.get(decorationId) || null
}
