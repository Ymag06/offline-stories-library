// Configurable Oo Yin — Learning Garden 10-stage Seed-to-Tree lifecycle catalog.
// Every learning completed grows the same plant one realistic step taller on the soil bed:
// 1. Little Seed -> 2. Tiny Sprout -> 3. Fresh Leaves -> 4. Leafy Seedling -> 5. Young Sapling ->
// 6. Small Tree -> 7. Budding Tree -> 8. Blossoming Tree -> 9. Fruiting Tree -> 10. Special Wonder Tree.
//
// 2D layered canvas guide:
// - Background: dynamic 16:9 SVG+CSS scene (or optional drop-in public/garden/garden-bg.webp).
// - All 10 stages sit on the shared oval soil bed (leftPct: 58, bottomPct: 16/16.5), clear of the
//   bilingual wooden signboard ("Oo Yin" / "ဥယျာဉ်") on the left.
// - Drop optional transparent sprites at public/garden/rewards/<id>.webp (or .png); built-in SVGs are used as fallback.

export const GARDEN_SCENE_CONFIG = {
  aspectClass: 'aspect-[16/9]',
  recommendedSize: '1600×900',
  horizonTopPct: 47,
  backgroundImage: null,
  soilPosition: {
    leftPct: 54,
    bottomPct: 9.5,
    widthPct: 24,
    zIndex: 18,
  },
  companionSoilPosition: {
    leftPct: 83,
    bottomPct: 9.5,
    widthPct: 19,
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
      en: 'Lumi',
      my: 'လူမီ',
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
    position: { leftPct: 54, bottomPct: 14.8, widthPct: 11.5, aspectClass: 'aspect-square', zIndex: 22, minWidthPx: 44 },
    name: {
      en: 'Little Seed',
      my: 'မျိုးစေ့လေး',
    },
    shortLabel: {
      en: 'Seed',
      my: 'မျိုးစေ့',
    },
    celebrationMessage: {
      en: 'Hooray! Your first little seed is tucked into the warm soil. Finish one more story or quiz to see it sprout!',
      my: 'ဝမ်းသာလိုက်တာ! ပထမဆုံး မျိုးစေ့လေးကို နွေးထွေးတဲ့မြေကြီးထဲ စိုက်လိုက်ပြီ။ နောက်တစ်ခု ထပ်လုပ်ရင် အပင်ပေါက်လာမယ်နော်။',
    },
    tapMessages: [
      {
        en: 'This cozy little seed is resting in the soil. Read or quiz once more to wake it up!',
        my: 'မျိုးစေ့လေးက မြေကြီးထဲမှာ အေးအေးဆေးဆေး နားနေတယ်။ နိုးထလာအောင် နောက်တစ်ခု ထပ်လုပ်ကြည့်ပါဦး!',
      },
      {
        en: 'What will this little seed grow into? Keep reading and playing quizzes to find out!',
        my: 'ဒီမျိုးစေ့လေး ဘာဖြစ်လာမလဲနော်? ဆက်ဖတ်ပြီး ဉာဏ်စမ်းတွေ ဖြေရင်း ကြည့်ကြရအောင်!',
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
    position: { leftPct: 54, bottomPct: 14.6, widthPct: 13.5, aspectClass: 'aspect-square', zIndex: 22, minWidthPx: 46 },
    name: {
      en: 'Tiny Sprout',
      my: 'အပင်ပေါက်လေး',
    },
    shortLabel: {
      en: 'Sprout',
      my: 'အပင်ပေါက်',
    },
    celebrationMessage: {
      en: 'Look! Your seed popped open into a tiny green sprout with two baby leaves.',
      my: 'ကြည့်ပါဦး! မျိုးစေ့လေးကနေ အရွက်နုလေးနှစ်ရွက်နဲ့ အပင်ပေါက်လေး ထွက်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Your little seed sprouted because you kept reading!',
        my: 'ဆက်ဖတ်ခဲ့လို့ မျိုးစေ့လေးက အပင်ပေါက်လေး ဖြစ်လာပြီနော်။',
      },
      {
        en: 'A tiny dewdrop is shining on the leaves! Try one more story or quiz to help it grow.',
        my: 'အရွက်လေးပေါ်မှာ နှင်းစက်လေး တောက်ပနေတယ်။ ပိုကြီးလာအောင် နောက်တစ်ခု ထပ်စမ်းကြည့်မလား?',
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
    position: { leftPct: 54, bottomPct: 14.4, widthPct: 15.5, aspectClass: 'aspect-square', zIndex: 22, minWidthPx: 50 },
    name: {
      en: 'Fresh Leaves',
      my: 'သစ်ရွက်နုလေးများ',
    },
    shortLabel: {
      en: 'Leaves',
      my: 'သစ်ရွက်များ',
    },
    celebrationMessage: {
      en: 'Nice work! Your sprout grew taller and opened fresh green leaves.',
      my: 'တော်လိုက်တာ! အပင်ပေါက်လေး ပိုမြင့်လာပြီး သစ်ရွက်နုလေးတွေ ဝေဆာလာပြီ။',
    },
    tapMessages: [
      {
        en: 'Fresh green leaves are catching the sunshine! Your plant grows stronger with every story.',
        my: 'သစ်ရွက်နုလေးတွေ နေရောင်ခံနေပြီ! ပုံပြင်တစ်ပုဒ် ပြီးတိုင်း အပင်လေး ပိုသန်မာလာတယ်။',
      },
      {
        en: 'Three stages grown! Every leaf celebrates a story or quiz you finished.',
        my: 'အဆင့် ၃ ခု ကြီးထွားပြီ! သစ်ရွက်တိုင်းက သင်ပြီးခဲ့တဲ့ ပုံပြင်နဲ့ ဉာဏ်စမ်းတွေအတွက်ပါ။',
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
    position: { leftPct: 54, bottomPct: 15.4, widthPct: 17, aspectClass: 'aspect-[4/5]', zIndex: 22, minWidthPx: 56 },
    name: {
      en: 'Leafy Seedling',
      my: 'ပျိုးပင်လေး',
    },
    shortLabel: {
      en: 'Seedling',
      my: 'ပျိုးပင်',
    },
    celebrationMessage: {
      en: 'Your plant is now a healthy leafy seedling with strong roots!',
      my: 'အပင်လေးက အမြစ်ခိုင်ပြီး စိမ်းစိုတဲ့ ပျိုးပင်လေး ဖြစ်လာပြီနော်။',
    },
    tapMessages: [
      {
        en: 'Look at that sturdy stem! This seedling is getting ready to grow tall.',
        my: 'ခိုင်ခံ့တဲ့ ပင်စည်လေးကို ကြည့်ပါဦး! ဒီပျိုးပင်လေး ပိုမြင့်လာတော့မယ်။',
      },
      {
        en: 'Stage 4 unlocked! Keep reading to see how tall it climbs.',
        my: 'အဆင့် ၄ ရောက်ပြီ! ဘယ်လောက် မြင့်လာမလဲ ကြည့်ဖို့ ဆက်ဖတ်ကြစို့။',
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
    position: { leftPct: 54, bottomPct: 15.9, widthPct: 19, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 62 },
    name: {
      en: 'Young Sapling',
      my: 'အပင်ငယ်လေး',
    },
    shortLabel: {
      en: 'Sapling',
      my: 'အပင်ငယ်',
    },
    celebrationMessage: {
      en: 'Awesome! Your seedling now has a woody trunk and became a young sapling.',
      my: 'အရမ်းကောင်းတယ်! ပျိုးပင်လေးက ပင်စည်လေးနဲ့ အပင်ငယ်လေး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Halfway to the Wonder Tree! Your tiny seed now has its first branches.',
        my: 'အထူးသစ်ပင်ကြီးဆီ တစ်ဝက်ရောက်ပြီ! မျိုးစေ့လေးက အကိုင်းလေးတွေ ထွက်နေပြီနော်။',
      },
      {
        en: 'Five stages grown! One more story or quiz will help it peek over the fence.',
        my: 'အဆင့် ၅ ရောက်ပြီ! နောက်တစ်ခု ထပ်လုပ်ရင် ခြံစည်းရိုးထက် မြင့်လာတော့မယ်။',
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
    position: { leftPct: 54, bottomPct: 15.6, widthPct: 22, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 70 },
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
    position: { leftPct: 54, bottomPct: 15.3, widthPct: 24.5, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 76 },
    name: {
      en: 'Budding Tree',
      my: 'ပန်းဖူးသစ်ပင်',
    },
    shortLabel: {
      en: 'Budding Tree',
      my: 'ပန်းဖူးပင်',
    },
    celebrationMessage: {
      en: 'Look closely at the branches. Tiny flower buds are starting to form!',
      my: 'သစ်ကိုင်းလေးတွေကို ကြည့်ပါဦး။ ပန်းဖူးလေးတွေ စဖူးနေပြီနော်!',
    },
    tapMessages: [
      {
        en: 'Tiny buds are hiding among the green leaves! One more step might make them bloom.',
        my: 'သစ်ရွက်လေးတွေကြားမှာ ပန်းဖူးလေးတွေ ဖူးနေပြီ! နောက်တစ်ဆင့်ဆို ပွင့်လန်းလာတော့မယ်။',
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
    position: { leftPct: 54, bottomPct: 15, widthPct: 27, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 82 },
    name: {
      en: 'Blossoming Tree',
      my: 'ပန်းပွင့်သစ်ပင်',
    },
    shortLabel: {
      en: 'Blossoming Tree',
      my: 'ပန်းပွင့်ပင်',
    },
    celebrationMessage: {
      en: 'The buds opened! Your tree is now covered in bright spring blossoms.',
      my: 'ပန်းဖူးလေးတွေ ပွင့်သွားပြီ! သစ်ပင်ကြီးတစ်ပင်လုံး ပန်းပွင့်လေးတွေ ဝေဆာနေပြီ။',
    },
    tapMessages: [
      {
        en: 'Soft blossoms are blooming everywhere! What grows on a tree after the flowers?',
        my: 'သစ်ပင်ကြီးမှာ ပန်းပွင့်လေးတွေ ဝေဆာနေပြီ! ပန်းပွင့်ပြီးရင် ဘာတွေ ထွက်လာတတ်သလဲနော်?',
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
    position: { leftPct: 54, bottomPct: 14.8, widthPct: 29.5, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 88 },
    name: {
      en: 'Fruiting Tree',
      my: 'အသီးသီးသစ်ပင်',
    },
    shortLabel: {
      en: 'Fruiting Tree',
      my: 'အသီးပင်',
    },
    celebrationMessage: {
      en: 'Your blossoms turned into sweet fruits! What a tall, shady tree!',
      my: 'ပန်းပွင့်လေးတွေက ချိုမြိန်တဲ့ အသီးလေးတွေ ဖြစ်လာပြီ! အရိပ်အေးအေးနဲ့ သစ်ပင်ကြီး ဖြစ်နေပြီနော်။',
    },
    tapMessages: [
      {
        en: 'Sweet fruits are glowing in the shade! Just one more step to unlock the Wonder Tree.',
        my: 'အရိပ်ထဲမှာ အသီးလေးတွေ သီးနေပြီ! အထူးသစ်ပင်ကြီး ဖြစ်ဖို့ တစ်ဆင့်ပဲ လိုတော့တယ်နော်။',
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
    position: { leftPct: 54, bottomPct: 14.6, widthPct: 31, aspectClass: 'aspect-[2/3]', zIndex: 22, minWidthPx: 94 },
    name: {
      en: 'Special Wonder Tree',
      my: 'အထူးအံ့ဖွယ် သစ်ပင်ကြီး',
    },
    shortLabel: {
      en: 'Wonder Tree',
      my: 'အထူးသစ်ပင်',
    },
    celebrationMessage: {
      en: 'Amazing! Your tiny seed grew all the way into the towering Special Wonder Tree!',
      my: 'အံ့မခန်းပဲ! မျိုးစေ့သေးသေးလေးကနေ မြင့်မားတဲ့ အထူးအံ့ဖွယ် သစ်ပင်ကြီး ဖြစ်လာပြီ!',
    },
    tapMessages: [
      {
        en: 'From one tiny seed to the Special Wonder Tree. Every golden fruit grew from your reading!',
        my: 'မျိုးစေ့လေးတစ်စေ့ကနေ အထူးသစ်ပင်ကြီးအထိ! ရွှေသီးလေးတိုင်းက သင်ဖတ်ခဲ့တဲ့ ပုံပြင်တွေကြောင့်ပါ။',
      },
    ],
  },
  // Stages 11–15: Second companion Golden Padauk Tree growing on the right meadow beside the Wonder Tree!
  {
    id: 'sunflower-seed',
    learningNumber: 11,
    slot: 'companion-plant',
    type: 'sunflower-seed',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#d99a26',
    position: { leftPct: 83, bottomPct: 13.2, widthPct: 9.5, aspectClass: 'aspect-square', zIndex: 23, minWidthPx: 42 },
    name: {
      en: 'Golden Padauk Seed',
      my: 'ပိတောက်မျိုးစေ့လေး',
    },
    shortLabel: {
      en: 'Padauk Seed',
      my: 'ပိတောက်စေ့',
    },
    celebrationMessage: {
      en: 'A new planting bed appeared on the right meadow! You planted a golden Padauk seed.',
      my: 'ဥယျာဉ်ညာဘက်မှာ မြေကွက်အသစ်လေး ပေါ်လာပြီ! ပိတောက်မျိုးစေ့လေး စိုက်လိုက်ပြီနော်။',
    },
    tapMessages: [
      {
        en: 'A second tree has begun! This winged Padauk seed is warming up beside your Wonder Tree.',
        my: 'ဒုတိယသစ်ပင်လေး စတင်လိုက်ပြီ! ပိတောက်မျိုးစေ့လေးက သစ်ပင်ကြီးဘေးမှာ နွေးနွေးထွေးထွေး နားနေတယ်။',
      },
      {
        en: 'Stage 11 unlocked! Read, quiz, or write one more story to wake this new seed up.',
        my: 'အဆင့် ၁၁ ရောက်ပြီ! မျိုးစေ့အသစ်လေး ပေါက်လာအောင် ဆက်ဖတ်ကြစို့။',
      },
    ],
  },
  {
    id: 'sunflower-sprout',
    learningNumber: 12,
    slot: 'companion-plant',
    type: 'sunflower-sprout',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#59a646',
    position: { leftPct: 83, bottomPct: 13, widthPct: 11.5, aspectClass: 'aspect-square', zIndex: 23, minWidthPx: 44 },
    name: {
      en: 'Tender Padauk Sprout',
      my: 'ပိတောက်ပင်ပေါက်လေး',
    },
    shortLabel: {
      en: 'Padauk Sprout',
      my: 'ပိတောက်ပေါက်',
    },
    celebrationMessage: {
      en: 'Pop! Your golden Padauk seed opened into a bright green sprout reaching toward the sun!',
      my: 'ဟောကြည့်! ပိတောက်မျိုးစေ့လေး အညှောင့်ပေါက်ပြီး နေရောင်ဆီ ဦးတည်နေတဲ့ အပင်ပေါက်လေး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Fresh green Padauk leaflets are soaking up the sunshine beside your tall Wonder Tree!',
        my: 'ပိတောက်ရွက်နုလေးတွေက သစ်ပင်ကြီးဘေးမှာ နေရောင်ခြည်ကို ပျော်ပျော်ရွှင်ရွှင် ခံယူနေကြပြီနော်။',
      },
      {
        en: 'Twelve learnings complete! This sturdy little tree sprout loves the warm meadow breeze.',
        my: 'သင်ယူမှု ၁၂ ခု ပြီးသွားပြီ! ဒီပိတောက်ပင်ပေါက်လေးက လေပြည်အေးအေးလေးထဲမှာ ကြီးထွားနေတာပေါ့။',
      },
    ],
  },
  {
    id: 'sunflower-stalk',
    learningNumber: 13,
    slot: 'companion-plant',
    type: 'sunflower-stalk',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#3e8f48',
    position: { leftPct: 83, bottomPct: 14.3, widthPct: 14, aspectClass: 'aspect-[2/3]', zIndex: 23, minWidthPx: 48 },
    name: {
      en: 'Young Padauk Sapling',
      my: 'ပိတောက်ပင်ငယ်လေး',
    },
    shortLabel: {
      en: 'Padauk Sapling',
      my: 'ပိတောက်ငယ်',
    },
    celebrationMessage: {
      en: 'Look how tall it grew! Your sprout stretched into a graceful young Padauk sapling.',
      my: 'ဘယ်လောက် မြင့်လာလဲ ကြည့်ပါဦး! အရွက်တွေဝေဆာတဲ့ ပိတောက်ပင်ငယ်လေး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Slender branches and fresh green leaves are spreading wide on your young Padauk tree!',
        my: 'ပိတောက်ပင်ငယ်လေးမှာ အကိုင်းလေးတွေနဲ့ သစ်ရွက်စိမ်းလေးတွေ ဝေဆာနေပြီ!',
      },
      {
        en: 'Your garden now has two trees growing side by side!',
        my: 'အခုဆို ဥယျာဉ်ထဲမှာ သစ်ပင်နှစ်ပင် ဘေးချင်းယှဉ်ပြီး ကြီးထွားနေပြီ!',
      },
    ],
  },
  {
    id: 'sunflower-bud',
    learningNumber: 14,
    slot: 'companion-plant',
    type: 'sunflower-bud',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#e0a224',
    position: { leftPct: 83, bottomPct: 13.8, widthPct: 18, aspectClass: 'aspect-[2/3]', zIndex: 23, minWidthPx: 54 },
    name: {
      en: 'Budding Padauk Tree',
      my: 'ပိတောက်ဖူးပင်',
    },
    shortLabel: {
      en: 'Padauk Buds',
      my: 'ပိတောက်ဖူး',
    },
    celebrationMessage: {
      en: 'Ooh, bright golden Padauk buds are peeking out! Just one more step to burst into full bloom!',
      my: 'ဝိုး ရွှေဝါရောင် ပိတောက်ဖူးလေးတွေ ထွက်လာပြီ! ရွှေပိတောက်ပင်ကြီး ပွင့်ဖို့ တစ်ဆင့်ပဲ လိုတော့တယ်နော်။',
    },
    tapMessages: [
      {
        en: 'Golden Padauk buds are glowing among the leaves! One final step will turn the whole canopy gold.',
        my: 'သစ်ရွက်တွေကြားမှာ ရွှေဝါရောင် ပိတောက်ဖူးလေးတွေ တောက်ပနေပြီ! နောက်ဆုံးတစ်ဆင့်ဆို တစ်ပင်လုံး ရွှေရောင်လွှမ်းတော့မယ်။',
      },
    ],
  },
  {
    id: 'giant-sunflower',
    learningNumber: 15,
    slot: 'companion-plant',
    type: 'giant-sunflower',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#eba81e',
    position: { leftPct: 83, bottomPct: 13.2, widthPct: 22.5, aspectClass: 'aspect-[2/3]', zIndex: 23, minWidthPx: 64 },
    name: {
      en: 'Golden Padauk Tree',
      my: 'ရွှေပိတောက်ပင်ကြီး',
    },
    shortLabel: {
      en: 'Padauk Tree',
      my: 'ရွှေပိတောက်ပင်',
    },
    celebrationMessage: {
      en: 'Magnificent! Your Golden Padauk Tree burst into cascading golden blossoms beside the Wonder Tree!',
      my: 'အံ့မခန်းပဲ! အထူးသစ်ပင်ကြီးဘေးမှာ ရွှေပိတောက်ပင်ကြီး တစ်ပင်လုံး ရွှေဝါရောင် ပွင့်လန်းသွားပြီ!',
    },
    tapMessages: [
      {
        en: 'Your Golden Padauk Tree shines like warm sunshine beside the Wonder Tree. All 15 stages are alive!',
        my: 'ရွှေပိတောက်ပင်ကြီးက သစ်ပင်ကြီးဘေးမှာ နေရောင်ခြည်လို လင်းလက်နေပြီ! အဆင့် ၁၅ ဆင့်လုံး ရှင်သန်နေပြီနော်။',
      },
      {
        en: 'Even a golden honeybee came to dance around your Padauk blooms! Thanks for being such a curious reader.',
        my: 'ပျားကလေးတောင် ပိတောက်ပန်းလေးတွေနား လာကခုန်နေပြီ! စူးစမ်းလိုစိတ်ရှိတဲ့ စာဖတ်သူလေး ဖြစ်ပေးလို့ ကျေးဇူးပါ။',
      },
    ],
  },
]

export const COMPANION_GENERAL_MESSAGES = {
  emptyGarden: {
    companionId: 'fox',
    en: 'Welcome to your garden! Read a story, try a quiz, or write your own to plant your first seed.',
    my: 'သင့်ဥယျာဉ်လေးမှ ကြိုဆိုပါတယ်! ပုံပြင်ဖတ်၊ ဉာဏ်စမ်းဖြေ သို့မဟုတ် ကိုယ်ပိုင်ပုံပြင်ရေးပြီး ပထမဆုံး မျိုးစေ့လေး စိုက်လိုက်ပါ။',
  },
  companionGreetings: {
    squirrel: {
      en: 'Hi friend! Tap your plant to see how your stories are helping it grow.',
      my: 'မင်္ဂလာပါ သူငယ်ချင်း! အပင်လေးကို နှိပ်ပြီး ဘယ်လိုကြီးထွားလာလဲ ကြည့်ကြည့်ပါ။',
    },
    rabbit: {
      en: 'Hop, hop! Every story and quiz helps your little seed grow taller!',
      my: 'ပုံပြင်တစ်ပုဒ် ဖတ်ပြီးတိုင်း မျိုးစေ့လေး ပိုမြင့်လာတယ်နော်!',
    },
    bird: {
      en: 'Your garden shows how much you have read. Ready to grow the next stage?',
      my: 'ဥယျာဉ်လေးက သင်ဘယ်လောက်ဖတ်ခဲ့ပြီလဲ ပြနေတာပေါ့။ နောက်တစ်ဆင့်အတွက် အသင့်ပဲလား?',
    },
    fox: {
      en: 'Read slowly, enjoy every story, and watch your seed grow into a tree.',
      my: 'ပုံပြင်လေးတွေ အေးအေးဆေးဆေးဖတ်ရင်း မျိုးစေ့လေး သစ်ပင်ကြီးဖြစ်လာတာကို ကြည့်ကြစို့။',
    },
  },
  lockedHint: {
    en: 'This stage is waiting! Read a new story, try a quiz, or write a story to unlock it.',
    my: 'ဒီအဆင့်လေး စောင့်နေပါတယ်! ပုံပြင်အသစ်ဖတ်၊ ဉာဏ်စမ်းဖြေ သို့မဟုတ် ပုံပြင်ရေးပြီး ဖွင့်လိုက်ပါ။',
  },
}

const REWARDS_BY_ID = new Map(GARDEN_REWARD_PROGRESSION.map((item) => [item.id, item]))
const REWARDS_BY_NUMBER = new Map(GARDEN_REWARD_PROGRESSION.map((item) => [item.learningNumber, item]))
const COMPANIONS_BY_ID = new Map(ANIMAL_COMPANIONS.map((item) => [item.id, item]))

// Playful bilingual messages when children tap the progressive living garden props.
export const GARDEN_WORLD_PROPS = [
  {
    id: 'sun-moon',
    minStage: 0,
    reaction: 'sunshine',
    bounds: { x: 1315, y: 48, w: 124, h: 124 },
    label: {
      en: 'Tap the sun or moon',
      my: 'နေမင်း သို့မဟုတ် လမင်းလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Warm golden light! Sunlight by day and moonlight by night keep your garden cozy and bright.',
        my: 'နွေးထွေးတဲ့ အလင်းရောင်လေး! နေ့ဘက် နေရောင်နဲ့ ညဘက် လရောင်လေးတွေက ဥယျာဉ်လေးကို လင်းလက်စေတယ်နော်။',
      },
      {
        en: 'Twinkle, shine! Every story you read brings a little more warmth to the meadow.',
        my: 'တလက်လက် တောက်ပနေပြီ! ပုံပြင်တစ်ပုဒ် ဖတ်တိုင်း ဥယျာဉ်လေး ပိုနွေးထွေးလာတယ်။',
      },
    ],
  },
  {
    id: 'cloud-left',
    minStage: 0,
    dayOnly: true,
    reaction: 'cloud',
    bounds: { x: 42, y: 58, w: 320, h: 138 },
    label: {
      en: 'Tap the drifting cloud',
      my: 'တိမ်တိုက်လေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Puff, puff! A soft storybook cloud drifted by and sprinkled cool mist over the grass.',
        my: 'ဖွဖွလေး! နူးညံ့တဲ့ တိမ်တိုက်လေးက မြက်ခင်းပေါ် ရေမှုန်အေးအေးလေးတွေ ဖြန်းပေးသွားပြီ။',
      },
      {
        en: 'What shape do you see in this fluffy cloud? Maybe a sleepy rabbit or a flying boat!',
        my: 'ဒီတိမ်တိုက်လေးက ဘာပုံနဲ့တူလဲနော်? ယုန်ကလေးလား ဒါမှမဟုတ် လှေလေးလား?',
      },
    ],
  },
  {
    id: 'cloud-mid',
    minStage: 0,
    dayOnly: true,
    reaction: 'cloud',
    bounds: { x: 798, y: 112, w: 242, h: 110 },
    label: {
      en: 'Tap the fluffy cloud',
      my: 'တိမ်ဖြူလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Whoosh! Gentle sky breezes carry fresh raindrops for your growing garden.',
        my: 'လေပြည်အေးအေးလေးက သင့်ဥယျာဉ်အတွက် လန်းဆန်းတဲ့ မိုးစက်လေးတွေ သယ်လာပေးတယ်နော်။',
      },
    ],
  },
  {
    id: 'butterfly-gold',
    minStage: 4,
    dayOnly: true,
    reaction: 'flutter',
    bounds: { x: 1130, y: 312, w: 86, h: 72 },
    label: {
      en: 'Tap the golden butterfly',
      my: 'ရွှေရောင်လိပ်ပြာလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Flutter, flutter! A golden butterfly loves dancing around your growing leaves!',
        my: 'တဖျပ်ဖျပ် ပျံဝဲနေပြီ! ရွှေရောင်လိပ်ပြာလေးက သင့်သစ်ရွက်လေးတွေနားမှာ ကခုန်ရတာ အရမ်းကြိုက်တယ်။',
      },
      {
        en: 'Tickle! The golden butterfly swirled up in a happy loop to say hello.',
        my: 'ရွှေရောင်လိပ်ပြာလေးက ပျော်ပျော်ရွှင်ရွှင် ပျံဝဲပြီး နှုတ်ဆက်သွားပြီနော်!',
      },
    ],
  },
  {
    id: 'butterfly-sky',
    minStage: 6,
    dayOnly: true,
    reaction: 'flutter',
    bounds: { x: 626, y: 376, w: 82, h: 70 },
    label: {
      en: 'Tap the sky-blue butterfly',
      my: 'မိုးပြာရောင်လိပ်ပြာလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Swish! The sky-lavender butterfly followed your stories all the way to this meadow.',
        my: 'မိုးပြာရောင်လိပ်ပြာလေးက သင့်ပုံပြင်တွေနောက်လိုက်ပြီး ဒီဥယျာဉ်လေးဆီ ရောက်လာတာပေါ့။',
      },
    ],
  },
  {
    id: 'sign-bird',
    minStage: 0,
    reaction: 'music',
    bounds: { x: 452, y: 122, w: 72, h: 66 },
    label: {
      en: 'Tap the little bird on the Oo Yin sign',
      my: 'ဥယျာဉ်ဆိုင်းဘုတ်ပေါ်က ငှက်ကလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Chirp, chirp! This cozy little robin loves resting right on top of the Oo Yin sign to welcome you!',
        my: 'တီတီတွတ်တွတ်! ချစ်စရာငှက်ကလေးက သင့်ကိုကြိုဆိုဖို့ ဥယျာဉ်ဆိုင်းဘုတ်ပေါ်မှာ နားနေတာပေါ့။',
      },
      {
        en: 'Tweet! From up here on the wooden sign, I can watch every new leaf and flower grow!',
        my: 'ဆိုင်းဘုတ်ပေါ်ကနေ သစ်ရွက်လေးတွေနဲ့ ပန်းလေးတွေ ကြီးထွားလာတာကို အကုန်မြင်နေရတယ်နော်!',
      },
    ],
  },
  {
    id: 'watering-can',
    minStage: 1,
    reaction: 'water',
    bounds: { x: 564, y: 682, w: 122, h: 104 },
    label: {
      en: 'Tap the watering can',
      my: 'ရေဖျန်းဘူးလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Splish, splash! Cool fresh water helps your growing garden stay bright and green!',
        my: 'ရေဖျန်းလိုက်ပြီ! အေးမြတဲ့ ရေစက်လေးတွေက သင့်ဥယျာဉ်လေးကို စိမ်းလန်းသန်မာစေတယ်နော်။',
      },
      {
        en: 'Good job caring for the soil! Every story, quiz, or story you write brings more sunshine and water.',
        my: 'မြေကြီးလေးကို ဂရုစိုက်ပေးတာ တော်လိုက်တာ! သင်ယူမှုတစ်ခု ပြီးတိုင်း နေရောင်နဲ့ ရေစက်လေးတွေ ပိုရောက်လာတယ်။',
      },
    ],
  },
  {
    id: 'birdhouse',
    minStage: 5,
    reaction: 'music',
    bounds: { x: 1072, y: 228, w: 132, h: 224 },
    label: {
      en: 'Tap the birdhouse',
      my: 'ငှက်အိမ်လေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Tweet, tweet! A cheerful little bluebird built a cozy nest inside your wooden birdhouse!',
        my: 'တီတီတွတ်တွတ်! ငှက်ပြာလေးက သင့်သစ်သားငှက်အိမ်လေးထဲမှာ နွေးထွေးတဲ့အသိုက်လေး ဆောက်ထားတယ်နော်။',
      },
      {
        en: 'Listen to that happy song! Your garden is lively enough for woodland birds to visit every day.',
        my: 'ပျော်ရွှင်စရာ တေးသီချင်းလေးကို နားထောင်ကြည့်ပါဦး! သင့်ဥယျာဉ်လေး စည်ကားလာလို့ ငှက်ကလေးတွေ နေ့တိုင်းလာလည်နေကြပြီ။',
      },
    ],
  },
  {
    id: 'frog',
    minStage: 4,
    reaction: 'water',
    bounds: { x: 296, y: 768, w: 132, h: 68 },
    label: {
      en: 'Tap the garden frog',
      my: 'ဥယျာဉ်ဖားလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Ribbit, ribbit! This cheerful little green frog loves crawling and hopping across the cool grass!',
        my: 'အွတ်အွတ်! စိမ်းစိမ်းစိုစို ဖားလေးက မြက်ခင်းအေးအေးလေးပေါ် လျှောက်ခုန်ဆော့ရတာ အရမ်းကြိုက်တယ်နော်။',
      },
      {
        en: 'Boing! The friendly garden frog hopped over to cheer on your growing trees!',
        my: 'ဖားလေးက သင့်သစ်ပင်လေးတွေကို အားပေးဖို့ ခုန်ပေါက်ပြီး ရောက်လာတာပေါ့!',
      },
    ],
  },
  {
    id: 'bunny',
    minStage: 7,
    reaction: 'hearts',
    bounds: { x: 1020, y: 696, w: 185, h: 124 },
    label: {
      en: 'Tap the garden bunny',
      my: 'ဥယျာဉ်ယုန်ကလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Hop, hop! This friendly meadow bunny loves resting in the soft clover near your growing tree!',
        my: 'ခုန်ပေါက်လို့ ပျော်နေတဲ့ ယုန်ကလေးက သင့်သစ်ပင်ကြီးအနားက စိမ်းလန်းတဲ့ မြက်ခင်းလေးမှာ နားနေရတာ အရမ်းကြိုက်တယ်နော်။',
      },
      {
        en: 'Wiggle nose! The woodland friends heard how much you have learned and came to visit your garden.',
        my: 'နှာခေါင်းလေး လှုပ်စိလှုပ်စိနဲ့! သင်အများကြီး လေ့လာထားတယ်ကြားလို့ တောတွင်းသူငယ်ချင်းလေးတွေ လာလည်ကြတာပေါ့။',
      },
    ],
  },
  {
    id: 'lantern-left',
    minStage: 9,
    reaction: 'glow',
    bounds: { x: 504, y: 472, w: 94, h: 178 },
    label: {
      en: 'Tap the left garden lantern',
      my: 'ဘယ်ဘက် ဥယျာဉ်မီးအိမ်လေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Warm golden light! Your cozy garden lanterns glow brightly to welcome readers day and night.',
        my: 'နွေးထွေးတဲ့ ရွှေရောင်အလင်းလေး! စာဖတ်သူလေးတွေကို နေ့ရောညပါ ကြိုဆိုဖို့ ဥယျာဉ်မီးအိမ်လေးတွေ လင်းလက်နေပြီ။',
      },
      {
        en: 'Fireflies love dancing around the warm lanterns while your tree shines above the meadow!',
        my: 'သစ်ပင်ကြီး ဝေဆာတောက်ပနေတုန်း မီးအိမ်နွေးနွေးလေးတွေဘေးမှာ ပိုးစုန်းကြူးလေးတွေ ကခုန်နေကြတယ်နော်။',
      },
    ],
  },
  {
    id: 'lantern-right',
    minStage: 9,
    reaction: 'glow',
    bounds: { x: 1084, y: 472, w: 94, h: 178 },
    label: {
      en: 'Tap the right garden lantern',
      my: 'ညာဘက် ဥယျာဉ်မီးအိမ်လေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Sparkle and shine! Both path lanterns light the stepping stones leading up to your wonder tree.',
        my: 'တောက်ပလင်းလက်နေပြီ! လမ်းဘေးမီးအိမ်နှစ်ခုလုံးက သင့်သစ်ပင်ကြီးဆီသွားတဲ့ ကျောက်တုံးလမ်းလေးကို အလင်းပေးနေတယ်။',
      },
      {
        en: 'Try switching to Dark mode to see your garden lanterns and fireflies glow under the crescent moon!',
        my: 'လခြမ်းလေးအောက်မှာ ဥယျာဉ်မီးအိမ်တွေနဲ့ ပိုးစုန်းကြူးလေးတွေ လင်းလက်နေတာကြည့်ဖို့ ညအမှောင်ပုံစံ ပြောင်းကြည့်ပါဦးနော်။',
      },
    ],
  },
]

export const TREE_SQUIRREL_PROP = {
  id: 'tree-squirrel',
  minStage: 7,
  reaction: 'hearts',
  label: {
    en: 'Tap the tree squirrel',
    my: 'သစ်ပင်ပေါ်က ရှဉ့်ကလေးကို နှိပ်ရန်',
  },
  messages: [
    {
      en: 'Scurry, scurry! The playful squirrel climbed right up your Wonder Tree with its favorite acorn!',
      my: 'ရှဉ့်ကလေးက သူ့အကြိုက်ဆုံး ဝက်သစ်ချသီးလေးကိုင်ပြီး သင့်သစ်ပင်ကြီးပေါ် ပြေးတက်နေပြီနော်!',
    },
    {
      en: 'What a cozy branch! Your tall tree is the best lookout spot in the whole garden.',
      my: 'သစ်ကိုင်းလေးက နွေးထွေးလိုက်တာ! သင့်သစ်ပင်မြင့်ကြီးက ဥယျာဉ်တစ်ခုလုံးကို ကြည့်လို့အကောင်းဆုံးနေရာပဲ။',
    },
  ],
}

export const FLYING_BIRD_PROP = {
  id: 'flying-bird',
  minStage: 0,
  reaction: 'music',
  label: {
    en: 'Tap the flying blue songbird',
    my: 'ပျံဝဲနေသော ငှက်ပြာလေးကို နှိပ်ရန်',
  },
  messages: [
    {
      en: 'Tweet, tweedle-dee! The happy bluebird loves gliding over your garden and singing along with you!',
      my: 'တီတီတွတ်တွတ်! ပျော်ရွှင်နေတဲ့ ငှက်ပြာလေးက သင့်ဥယျာဉ်ပေါ်မှာ ပျံဝဲရင်း သီချင်းဆိုပေးနေတယ်နော်!',
    },
    {
      en: 'Flap, flap! Every new story you read makes the garden sky even brighter to fly through.',
      my: 'ပုံပြင်အသစ်တစ်ပုဒ် ဖတ်ပြီးတိုင်း ဥယျာဉ်ကောင်းကင်လေးက ပျံသန်းလို့ ပိုပြီးတောက်ပလာတယ်နော်။',
    },
  ],
}

const WORLD_PROPS_BY_ID = new Map(GARDEN_WORLD_PROPS.map((prop) => [prop.id, prop]))

export function getGardenWorldPropById(propId) {
  return WORLD_PROPS_BY_ID.get(propId) || null
}

export function pickWorldPropMessage(prop, language, tapIndex = 0) {
  if (!prop || !Array.isArray(prop.messages) || prop.messages.length === 0) return ''
  const chosen = prop.messages[Math.abs(tapIndex) % prop.messages.length]
  return getLocalizedGardenText(chosen, language)
}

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

  const heroEntries = []
  const companionEntries = []
  for (const rawEntry of unlockedEntries) {
    const reward = rawEntry?.reward || rawEntry
    if (!reward) continue
    if (reward.slot === 'companion-plant') {
      companionEntries.push(rawEntry)
    } else {
      heroEntries.push(rawEntry)
    }
  }

  const pickHighest = (list) => {
    let best = null
    for (const rawEntry of list) {
      const num = (rawEntry?.reward || rawEntry)?.learningNumber || 0
      const bestNum = best ? (best.reward || best).learningNumber || 0 : -1
      if (num >= bestNum) best = rawEntry
    }
    return best
  }

  const latestHero = pickHighest(heroEntries)
  const latestCompanion = pickHighest(companionEntries)

  if (activeRewardId) {
    const selected = unlockedEntries.find((rawEntry) => {
      const reward = rawEntry?.reward || rawEntry
      return reward?.id === activeRewardId
    })
    if (selected) {
      const selectedReward = selected.reward || selected
      // Clicking Stage 11–15 shows BOTH the full-grown Stage 10 Wonder Tree and the selected Sunflower stage!
      if (selectedReward.slot === 'companion-plant') {
        return latestHero ? [latestHero, selected] : [selected]
      }
      // Clicking the Stage 10 Wonder Tree while Stages 11–15 are unlocked keeps the Sunflower visible beside it!
      if (selectedReward.id === 'special-tree' && latestCompanion) {
        return [selected, latestCompanion]
      }
      // Clicking an earlier historical stage (1–9) focuses on that historical moment cleanly.
      return [selected]
    }
  }

  // Default live view: show full Wonder Tree + latest Sunflower once Stage 11+ is unlocked.
  if (latestCompanion) {
    return latestHero ? [latestHero, latestCompanion] : [latestCompanion]
  }
  return latestHero ? [latestHero] : []
}
