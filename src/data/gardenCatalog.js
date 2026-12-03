// Configurable Oo Yin — Learning Garden 10-stage Seed-to-Tree lifecycle catalog.
// Every learning completed grows the same plant one realistic step taller on the soil bed:
// 1. Little Seed -> 2. Tiny Sprout -> 3. Fresh Leaves -> 4. Leafy Seedling -> 5. Young Sapling ->
// 6. Small Tree -> 7. Budding Tree -> 8. Blossoming Tree -> 9. Fruiting Tree -> 10. Special Wonder Tree.
//
// 2D layered canvas guide:
// - Background: dynamic 16:9 SVG+CSS scene (or optional drop-in public/garden/garden-bg.webp).
// - All 10 stages sit on the shared oval soil bed (leftPct: 58, bottomPct: 16/16.5), clear of the
//   bilingual wooden signboard ("Ou Yin" / "ဥယျာဉ်") on the left.
// - Drop optional transparent sprites at public/garden/rewards/<id>.webp (or .png); built-in SVGs are used as fallback.

export const GARDEN_SCENE_CONFIG = {
  aspectClass: 'aspect-[16/9]',
  recommendedSize: '1600×900',
  horizonTopPct: 47,
  backgroundImage: null,
  soilPosition: {
    leftPct: 58,
    bottomPct: 11.5,
    widthPct: 24,
    zIndex: 18,
  },
}

export const ANIMAL_COMPANIONS = [
  {
    id: 'squirrel',
    image: null,
    accent: '#c97834',
    softBg: '#fff1e1',
    name: {
      en: 'Milo the Squirrel',
      my: 'ရှဉ့်ကလေး မိုင်လို',
    },
    role: {
      en: 'Curiosity Keeper',
      my: 'စူးစမ်းဖော် ရှဉ့်ကလေး',
    },
  },
  {
    id: 'rabbit',
    image: null,
    accent: '#d96c8e',
    softBg: '#ffeef4',
    name: {
      en: 'Momo the Rabbit',
      my: 'ယုန်ကလေး မိုမို',
    },
    role: {
      en: 'Bloom Cheerleader',
      my: 'ပန်းဥယျာဉ် သူငယ်ချင်း',
    },
  },
  {
    id: 'bird',
    image: null,
    accent: '#2e88b8',
    softBg: '#e8f6ff',
    name: {
      en: 'Kiki the Songbird',
      my: 'ငှက်ကလေး ကီကီ',
    },
    role: {
      en: 'Sprout Singer',
      my: 'တေးဆို ငှက်ကလေး',
    },
  },
  {
    id: 'fox',
    image: null,
    accent: '#c85a24',
    softBg: '#fff0e4',
    name: {
      en: 'Pip the Fox',
      my: 'မြေခွေးလေး ပစ်ပ်',
    },
    role: {
      en: 'Story Guide',
      my: 'ပုံပြင်လမ်းညွှန် မြေခွေးလေး',
    },
  },
]

// 1 completed built-in story OR 1 completed quiz (in any order) = 1 continuous growth stage on the soil bed.
export const GARDEN_REWARD_PROGRESSION = [
  {
    id: 'seed',
    learningNumber: 1,
    slot: 'hero-plant',
    type: 'seed',
    image: null,
    companionId: 'fox',
    isMystery: true,
    accent: '#b97a38',
    position: { leftPct: 58, bottomPct: 16, widthPct: 10.5, aspectClass: 'aspect-square', zIndex: 22, minWidthPx: 44 },
    name: {
      en: 'Little Seed',
      my: 'မျိုးစေ့လေး',
    },
    shortLabel: {
      en: 'Seed',
      my: 'မျိုးစေ့',
    },
    celebrationMessage: {
      en: 'Hooray! You finished your first story or quiz, and a little seed has been planted in the warm soil. Finish another story or quiz to see what begins to grow!',
      my: 'ဝမ်းသာလိုက်တာ! ပထမဆုံး ပုံပြင် သို့မဟုတ် ဉာဏ်စမ်း ပြီးမြောက်လို့ နွေးထွေးတဲ့ မြေကြီးထဲမှာ မျိုးစေ့လေးတစ်စေ့ စိုက်ပျိုးလိုက်ပြီ။ ဘာလေး စတင်ပေါက်လာမလဲ သိချင်ရင် နောက်ထပ် ပုံပြင် သို့မဟုတ် ဉာဏ်စမ်းတစ်ခု ထပ်လုပ်ကြည့်ပါဦးနော်။',
    },
    tapMessages: [
      {
        en: 'This cozy little seed is resting in the soil. Finish another story or quiz to wake it up!',
        my: 'ဒီမျိုးစေ့လေးက မြေကြီးထဲမှာ အေးအေးဆေးဆေး နားနေတယ်။ နိုးထကြီးထွားလာအောင် နောက်ထပ် ပုံပြင် သို့မဟုတ် ဉာဏ်စမ်းတစ်ခု ထပ်လုပ်ကြည့်ပါဦးနော်။',
      },
      {
        en: 'What will this little seed grow into? Keep reading stories and completing quizzes in any order to watch it change!',
        my: 'ဒီမျိုးစေ့လေးက ဘာဖြစ်လာမလဲနော်။ ကြိုက်ရာ ပုံပြင်တွေ ဖတ်ပြီး ဉာဏ်စမ်းတွေ ဖြေရင်း ကြီးထွားလာတာကို ကြည့်ကြရအောင်။',
      },
    ],
  },
  {
    id: 'sprout',
    learningNumber: 2,
    slot: 'hero-plant',
    type: 'sprout',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#4a9e52',
    position: { leftPct: 58, bottomPct: 16, widthPct: 12.5, aspectClass: 'aspect-square', zIndex: 22, minWidthPx: 46 },
    name: {
      en: 'Tiny Sprout',
      my: 'အပင်ပေါက်လေး',
    },
    shortLabel: {
      en: 'Sprout',
      my: 'အပင်ပေါက်',
    },
    celebrationMessage: {
      en: 'Look! Your little seed cracked open and pushed up a tiny green sprout with two baby leaves!',
      my: 'ကြည့်ပါဦး! သင့်မျိုးစေ့လေး အညှောင့်ပေါက်ပြီး အရွက်နုလေးနှစ်ရွက်နဲ့ အပင်ပေါက်လေး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Your little seed has sprouted because you kept reading and learning!',
        my: 'ဆက်လက်ဖတ်ရှုလေ့လာခဲ့လို့ မျိုးစေ့လေးက အပင်ပေါက်လေးအဖြစ် ရှင်သန်လာပြီနော်။',
      },
      {
        en: 'A morning dewdrop is glistening on the baby sprout! Finish another story or quiz to help it grow more leaves.',
        my: 'အပင်ပေါက်လေးပေါ်မှာ မနက်ခင်း နှင်းစက်လေး တောက်ပနေတယ်။ အရွက်တွေ ပိုဝေဆာလာအောင် နောက်ထပ် ပုံပြင် သို့မဟုတ် ဉာဏ်စမ်းတစ်ခု ထပ်ကြိုးစားကြည့်မလား။',
      },
    ],
  },
  {
    id: 'leaves',
    learningNumber: 3,
    slot: 'hero-plant',
    type: 'leaves',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#3e8c54',
    position: { leftPct: 58, bottomPct: 16, widthPct: 14, aspectClass: 'aspect-square', zIndex: 22, minWidthPx: 50 },
    name: {
      en: 'Fresh Leaves',
      my: 'သစ်ရွက်နုလေးများ',
    },
    shortLabel: {
      en: 'Leaves',
      my: 'သစ်ရွက်များ',
    },
    celebrationMessage: {
      en: 'Wonderful learning! Your sprout stretched taller and opened a cluster of fresh green leaves!',
      my: 'တော်လိုက်တာ! သင့်အပင်ပေါက်လေး ပိုမြင့်လာပြီး စိမ်းလန်းတဲ့ သစ်ရွက်နုလေးတွေ ဝေဆာလာပြီ။',
    },
    tapMessages: [
      {
        en: 'Fresh green leaves are catching the sunlight! Your little sprout is growing stronger with every story.',
        my: 'သစ်ရွက်နုလေးတွေ နေရောင်ခြည်ကို ခံယူနေပြီ! ပုံပြင်တစ်ပုဒ် ပြီးတိုင်း သင့်အပင်လေး ပိုသန်မာလာတယ်။',
      },
      {
        en: 'Three learnings complete! Each leaf marks a story you read and understood.',
        my: 'သင်ခန်းစာ ၃ ခု ပြီးသွားပြီ! သစ်ရွက်တိုင်းက သင်ဖတ်ပြီး နားလည်ခဲ့တဲ့ ပုံပြင်တွေရဲ့ အမှတ်အသားပါပဲ။',
      },
    ],
  },
  {
    id: 'seedling',
    learningNumber: 4,
    slot: 'hero-plant',
    type: 'seedling',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#3c8d4c',
    position: { leftPct: 58, bottomPct: 16, widthPct: 14.5, aspectClass: 'aspect-[4/5]', zIndex: 22, minWidthPx: 54 },
    name: {
      en: 'Leafy Seedling',
      my: 'ပျိုးပင်လေး',
    },
    shortLabel: {
      en: 'Seedling',
      my: 'ပျိုးပင်',
    },
    celebrationMessage: {
      en: 'Your plant has grown into a healthy leafy seedling with a sturdy stem taking root in the soil!',
      my: 'သင့်အပင်လေးက မြေကြီးထဲမှာ အမြစ်တွယ်ပြီး စိမ်းစိုသန်မာတဲ့ ပျိုးပင်လေး ဖြစ်လာပြီနော်။',
    },
    tapMessages: [
      {
        en: 'Look at the sturdy stem forming at the base — this seedling is getting ready to grow much taller!',
        my: 'အောက်ခြေမှာ ခိုင်ခံ့တဲ့ ပင်စည်လေး စဖြစ်လာတာ ကြည့်ပါဦး — ဒီပျိုးပင်လေး ပိုမြင့်မားလာဖို့ အသင့်ဖြစ်နေပြီ။',
      },
      {
        en: 'Four learnings strong! Keep exploring stories to see how tall your seedling can climb.',
        my: 'သင်ယူမှု ၄ ခု ပြီးမြောက်သွားပြီ! ပျိုးပင်လေး ဘယ်လောက် မြင့်တက်လာမလဲ ကြည့်ဖို့ ပုံပြင်တွေ ဆက်ဖတ်ကြစို့။',
      },
    ],
  },
  {
    id: 'sapling',
    learningNumber: 5,
    slot: 'hero-plant',
    type: 'sapling',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#368649',
    position: { leftPct: 58, bottomPct: 16.5, widthPct: 15, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 56 },
    name: {
      en: 'Young Sapling',
      my: 'အပင်ငယ်လေး',
    },
    shortLabel: {
      en: 'Sapling',
      my: 'အပင်ငယ်',
    },
    celebrationMessage: {
      en: 'Amazing! For your 5th learning, your seedling grew a real woody trunk and became a young sapling!',
      my: 'အံ့ဩစရာပဲ! ၅ ခုမြောက် သင်ယူမှုမှာ သင့်ပျိုးပင်လေးက သစ်သားပင်စည်လေးနဲ့ အပင်ငယ်လေး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Halfway to Level 10! Your tiny seed is now a young sapling with its very first branches.',
        my: 'အဆင့် ၁၀ ရဲ့ တစ်ဝက်ကို ရောက်ပြီ! မျိုးစေ့လေးက အခု ပထမဆုံး အကိုင်းလေးတွေနဲ့ အပင်ငယ်လေး ဖြစ်နေပြီနော်။',
      },
      {
        en: 'Five steps complete! Finish another story or quiz to help this sapling grow over the fence.',
        my: 'အဆင့် ၅ ပြီးမြောက်ပြီ! ခြံစည်းရိုးထက် မြင့်လာအောင် နောက်ထပ် ပုံပြင် သို့မဟုတ် ဉာဏ်စမ်းတစ်ခု ထပ်လုပ်ကြည့်မလား။',
      },
    ],
  },
  {
    id: 'small-tree',
    learningNumber: 6,
    slot: 'hero-plant',
    type: 'tree',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#2f7f47',
    position: { leftPct: 58, bottomPct: 16.5, widthPct: 17.5, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 62 },
    name: {
      en: 'Small Tree',
      my: 'သစ်ပင်ငယ်လေး',
    },
    shortLabel: {
      en: 'Small Tree',
      my: 'သစ်ပင်ငယ်',
    },
    celebrationMessage: {
      en: 'Your sapling has grown into a sturdy small tree peeking right above the garden fence!',
      my: 'သင့်အပင်ငယ်လေးက ဥယျာဉ်ခြံစည်းရိုးအထက်ကို ကျော်တက်ပြီး သန်မာတဲ့ သစ်ပင်ငယ်လေး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Your little seed has grown into a real small tree! Keep learning to watch it reach higher into the sky.',
        my: 'သင့်မျိုးစေ့လေးက သန်မာတဲ့ သစ်ပင်ငယ်လေး ဖြစ်လာပြီ! ကောင်းကင်ဆီ ပိုမြင့်တက်လာတာကို ကြည့်ဖို့ ဆက်လေ့လာကြစို့။',
      },
    ],
  },
  {
    id: 'budding-tree',
    learningNumber: 7,
    slot: 'hero-plant',
    type: 'tree',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#418c54',
    position: { leftPct: 58, bottomPct: 16.5, widthPct: 19.5, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 66 },
    name: {
      en: 'Budding Tree',
      my: 'ပန်းဖူးသစ်ပင်',
    },
    shortLabel: {
      en: 'Budding Tree',
      my: 'ပန်းဖူးပင်',
    },
    celebrationMessage: {
      en: 'Look closely at the branches — your tree grew taller and tiny flower buds are forming across its crown!',
      my: 'သစ်ကိုင်းလေးတွေကို သေချာကြည့်ပါဦး — သစ်ပင်ကြီး ပိုမြင့်လာပြီး အဖူးလေးတွေ စတင်ဖူးနေပြီနော်။',
    },
    tapMessages: [
      {
        en: 'Tiny buds are tucked among the green leaves! One more learning might make them burst open.',
        my: 'စိမ်းလန်းတဲ့ သစ်ရွက်တွေကြားမှာ ပန်းဖူးလေးတွေ ဖူးနေပြီ! နောက်ထပ် သင်ခန်းစာတစ်ခု ပြီးရင် ပွင့်လန်းလာတော့မယ်ထင်တယ်။',
      },
    ],
  },
  {
    id: 'blossoming-tree',
    learningNumber: 8,
    slot: 'hero-plant',
    type: 'tree',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#d96c92',
    position: { leftPct: 58, bottomPct: 16.5, widthPct: 21.5, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 70 },
    name: {
      en: 'Blossoming Tree',
      my: 'ပန်းပွင့်သစ်ပင်',
    },
    shortLabel: {
      en: 'Blossoming Tree',
      my: 'ပန်းပွင့်ပင်',
    },
    celebrationMessage: {
      en: 'The buds have opened! Eight learnings have transformed your tree into a tall blossoming tree full of spring flowers!',
      my: 'ပန်းဖူးလေးတွေ ပွင့်လန်းသွားပြီ! သင်ယူမှု ၈ ခုကြောင့် သင့်သစ်ပင်ကြီးက ပန်းပွင့်တွေ ဝေဆာတဲ့ သစ်ပင်ကြီး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Soft blossoms are blooming all across your tree! What comes after spring blossoms on a healthy tree?',
        my: 'သင့်သစ်ပင်ကြီးတစ်ပင်လုံး ပန်းပွင့်လေးတွေ ဝေဆာနေပြီ! ပန်းပွင့်ပြီးတဲ့နောက် သစ်ပင်ကြီးမှာ ဘာတွေ ဖြစ်လာတတ်သလဲနော်။',
      },
    ],
  },
  {
    id: 'fruiting-tree',
    learningNumber: 9,
    slot: 'hero-plant',
    type: 'tree',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#c95c38',
    position: { leftPct: 58, bottomPct: 16.5, widthPct: 23.5, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 76 },
    name: {
      en: 'Fruiting Tree',
      my: 'အသီးသီးသစ်ပင်',
    },
    shortLabel: {
      en: 'Fruiting Tree',
      my: 'အသီးပင်',
    },
    celebrationMessage: {
      en: 'Your blossoms ripened into sweet orchard fruits! Nine learnings have raised a tall, shady fruiting tree!',
      my: 'ပန်းပွင့်လေးတွေက ချိုမြိန်တဲ့ အသီးလေးတွေ ဖြစ်လာပြီ! သင်ယူမှု ၉ ခုကြောင့် အရိပ်ရပြီး အသီးတွေဝေဆာတဲ့ သစ်ပင်ကြီး ဖြစ်လာပြီနော်။',
    },
    tapMessages: [
      {
        en: 'Sweet fruits are glowing in the leafy shade! Just one more learning to unlock the final wonder stage.',
        my: 'အရိပ်အေးအေးထဲမှာ ချိုမြိန်တဲ့ အသီးလေးတွေ သီးနေပြီ! နောက်ဆုံး အထူးအဆင့်ကို ဖွင့်ဖို့ သင်ခန်းစာ ၁ ခုပဲ လိုတော့တယ်နော်။',
      },
    ],
  },
  {
    id: 'special-tree',
    learningNumber: 10,
    slot: 'hero-plant',
    type: 'special-tree',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#d99a26',
    position: { leftPct: 58, bottomPct: 16.5, widthPct: 26, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 82 },
    name: {
      en: 'Special Wonder Tree',
      my: 'အထူးအံ့ဖွယ် သစ်ပင်ကြီး',
    },
    shortLabel: {
      en: 'Wonder Tree',
      my: 'အထူးသစ်ပင်',
    },
    celebrationMessage: {
      en: 'Magnificent! Ten completed learnings have grown your little seed all the way into the towering Special Wonder Tree!',
      my: 'အံ့မခန်းပါပဲ! သင်ယူမှု ၁၀ ခု ပြီးမြောက်လို့ သင့်မျိုးစေ့လေးက မြင့်မားခမ်းနားတဲ့ အထူးအံ့ဖွယ် သစ်ပင်ကြီးအဖြစ် ကြီးထွားလာပြီ။',
    },
    tapMessages: [
      {
        en: 'From a single tiny seed to the radiant Special Wonder Tree — every leaf and golden fruit grew from what you learned!',
        my: 'မျိုးစေ့သေးသေးလေးတစ်စေ့ကနေ တောက်ပတဲ့ အထူးအံ့ဖွယ် သစ်ပင်ကြီးအထိ — သစ်ရွက်နဲ့ ရွှေသီးတိုင်းက သင့်သင်ယူမှုကြောင့် ရှင်သန်လာတာပါပဲ။',
      },
    ],
  },
]

export const COMPANION_GENERAL_MESSAGES = {
  emptyGarden: {
    companionId: 'fox',
    en: 'Welcome to your Learning Garden! Finish any story or complete any quiz—in any order—to plant your very first little seed in this soil.',
    my: 'သင့်ရဲ့ သင်ယူမှု ဥယျာဉ်မှ ကြိုဆိုပါတယ်။ ကြိုက်ရာ ပုံပြင်တစ်ပုဒ်ဖတ်ခြင်း သို့မဟုတ် ဉာဏ်စမ်းတစ်ခုဖြေခြင်းဖြင့် ဒီမြေကြီးထဲမှာ ပထမဆုံး မျိုးစေ့လေး စိုက်ပျိုးနိုင်ပြီနော်။',
  },
  companionGreetings: {
    squirrel: {
      en: 'Hi friend! Tap your plant in the Garden to see how your stories and quizzes are helping it grow.',
      my: 'မင်္ဂလာပါ သူငယ်ချင်း! သင့်ပုံပြင်နဲ့ ဉာဏ်စမ်းတွေကြောင့် အပင်လေး ဘယ်လိုကြီးထွားလာလဲ ကြည့်ဖို့ အပင်လေးကို နှိပ်ကြည့်ပါနော်။',
    },
    rabbit: {
      en: 'Hop, hop! Every story you read and every quiz you finish helps your little seed grow taller!',
      my: 'ခုန်ပေါက်လို့ ပျော်လိုက်တာ! သင်ဖတ်တဲ့ ပုံပြင်တိုင်းနဲ့ ဖြေတဲ့ ဉာဏ်စမ်းတိုင်းက မျိုးစေ့လေးကို ပိုမြင့်မားစေပါတယ်။',
    },
    bird: {
      en: 'Your Garden tells the story of how much you have learned. Ready for the next stage of growth?',
      my: 'ဒီဥယျာဉ်လေးက သင်ဘယ်လောက် သင်ယူခဲ့ပြီးပြီလဲဆိုတာကို ပြောပြနေတာပေါ့။ နောက်တစ်ဆင့် ကြီးထွားဖို့ အသင့်ပဲလား။',
    },
    fox: {
      en: 'This Garden holds everything you earned by learning. Read slowly, think kindly, and watch your seed become a tree.',
      my: 'ဒီဥယျာဉ်လေးထဲမှာ သင်ယူခြင်းကနေ ရရှိခဲ့သမျှ ရှိနေတယ်။ ပုံပြင်တွေ အေးအေးဆေးဆေးဖတ်ပြီး မျိုးစေ့လေး သစ်ပင်ကြီးဖြစ်လာတာကို ကြည့်ကြစို့။',
    },
  },
  lockedHint: {
    en: 'This stage is waiting for your next story or quiz! Finish any new story or quiz to watch your plant grow.',
    my: 'ဒီအဆင့်လေးက နောက်ထပ် ပုံပြင် သို့မဟုတ် ဉာဏ်စမ်းကို စောင့်နေပါတယ်။ ပုံပြင်အသစ်တစ်ပုဒ်ဖတ်ခြင်း သို့မဟုတ် ဉာဏ်စမ်းအသစ်ဖြေခြင်းဖြင့် အပင်လေး ကြီးထွားလာတာကို တွေ့ရမယ်နော်။',
  },
}

const REWARDS_BY_ID = new Map(GARDEN_REWARD_PROGRESSION.map((item) => [item.id, item]))
const REWARDS_BY_NUMBER = new Map(GARDEN_REWARD_PROGRESSION.map((item) => [item.learningNumber, item]))
const COMPANIONS_BY_ID = new Map(ANIMAL_COMPANIONS.map((item) => [item.id, item]))

export function getGardenRewardById(rewardId) {
  return REWARDS_BY_ID.get(rewardId) || null
}

export function getGardenRewardForCount(learningNumber) {
  return REWARDS_BY_NUMBER.get(learningNumber) || null
}

export function getAnimalCompanion(companionId) {
  const normalizedId = companionId === 'owl' || !companionId ? 'fox' : companionId
  return COMPANIONS_BY_ID.get(normalizedId) || COMPANIONS_BY_ID.get('fox') || ANIMAL_COMPANIONS[0]
}

export function getLocalizedGardenText(entry, language) {
  if (!entry) return ''
  if (typeof entry === 'string') return entry
  return entry[language] || entry.en || ''
}

export function pickRewardTapMessage(reward, language, tapIndex = 0) {
  if (!reward) return ''
  const messages = Array.isArray(reward.tapMessages) && reward.tapMessages.length > 0
    ? reward.tapMessages
    : [reward.celebrationMessage]
  const chosen = messages[Math.abs(tapIndex) % messages.length]
  return getLocalizedGardenText(chosen, language)
}

export function getVisibleGardenSceneEntries(unlockedEntries = [], activeRewardId = null) {
  if (!Array.isArray(unlockedEntries) || unlockedEntries.length === 0) return []

  if (activeRewardId) {
    const selected = unlockedEntries.find((rawEntry) => {
      const reward = rawEntry?.reward || rawEntry
      return reward?.id === activeRewardId
    })
    if (selected) return [selected]
  }

  let latestEntry = null
  for (const rawEntry of unlockedEntries) {
    const reward = rawEntry?.reward || rawEntry
    if (!reward) continue
    const currentNum = latestEntry
      ? (latestEntry.reward || latestEntry).learningNumber || 0
      : -1
    if ((reward.learningNumber || 0) >= currentNum) {
      latestEntry = rawEntry
    }
  }

  return latestEntry ? [latestEntry] : []
}
