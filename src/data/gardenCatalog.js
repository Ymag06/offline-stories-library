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
    leftPct: 58,
    bottomPct: 11.5,
    widthPct: 24,
    zIndex: 18,
  },
  companionSoilPosition: {
    leftPct: 27,
    bottomPct: 9.5,
    widthPct: 18,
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
  // Stages 11–15: Second companion plant growing in the left meadow beside the full-grown Wonder Tree!
  {
    id: 'sunflower-seed',
    learningNumber: 11,
    slot: 'companion-plant',
    type: 'sunflower-seed',
    image: null,
    companionId: 'fox',
    isMystery: false,
    accent: '#d99a26',
    position: { leftPct: 27, bottomPct: 13.5, widthPct: 9, aspectClass: 'aspect-square', zIndex: 23, minWidthPx: 42 },
    name: {
      en: 'Golden Seed',
      my: 'ရွှေနေကြာစေ့လေး',
    },
    shortLabel: {
      en: 'Golden Seed',
      my: 'နေကြာစေ့',
    },
    celebrationMessage: {
      en: 'A brand-new planting bed appeared beside your Wonder Tree! You planted a striped golden seed — complete one more learning to see it sprout!',
      my: 'အထူးအံ့ဖွယ် သစ်ပင်ကြီးဘေးမှာ မြေကွက်အသစ်လေး ပေါ်လာပြီ! အစင်းလေးတွေနဲ့ ရွှေနေကြာစေ့လေး စိုက်ပျိုးလိုက်ပြီမို့ အညှောင့်ပေါက်လာအောင် နောက်တစ်ဆင့် ဆက်လေ့လာကြစို့။',
    },
    tapMessages: [
      {
        en: 'A second plant has begun! This plump striped seed is warming up in the sunlit soil beside your Wonder Tree.',
        my: 'ဒုတိယအပင်လေး စတင်စိုက်ပျိုးလိုက်ပြီ! ဒီအစင်းလေးတွေနဲ့ နေကြာစေ့လေးက သစ်ပင်ကြီးဘေးက နွေးထွေးတဲ့မြေကြီးထဲမှာ နားနေတယ်နော်။',
      },
      {
        en: 'Eleven learnings strong! Keep reading, taking quizzes, or writing stories to watch this new seed wake up!',
        my: 'သင်ယူမှု ၁၁ ခု ပြီးမြောက်ပြီ! ဒီမျိုးစေ့အသစ်လေး နိုးထကြီးထွားလာတာကို ကြည့်ဖို့ ဆက်လက်လေ့လာကြစို့။',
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
    position: { leftPct: 27, bottomPct: 13.5, widthPct: 10.5, aspectClass: 'aspect-square', zIndex: 23, minWidthPx: 44 },
    name: {
      en: 'Sunlit Sprout',
      my: 'နေရောင်အပင်ပေါက်',
    },
    shortLabel: {
      en: 'Sun Sprout',
      my: 'နေကြာပေါက်',
    },
    celebrationMessage: {
      en: 'Pop! Your golden seed opened into a bright sunlit sprout reaching eagerly toward the morning sky!',
      my: 'ဟောကြည့်! သင့်ရွှေနေကြာစေ့လေး အညှောင့်ပေါက်ပြီး မနက်ခင်းနေရောင်ဆီ ဦးတည်နေတဲ့ အပင်ပေါက်လေး ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Two round baby leaves are soaking up the sunshine right beside your tall Wonder Tree!',
        my: 'အရွက်နုလေးနှစ်ရွက်က သစ်ပင်ကြီးဘေးမှာ နေရောင်ခြည်ကို ပျော်ပျော်ရွှင်ရွှင် ခံယူနေကြပြီနော်။',
      },
      {
        en: 'Twelve learnings complete! This sturdy little sprout loves following the sun across the meadow.',
        my: 'သင်ယူမှု ၁၂ ခု ပြီးသွားပြီ! ဒီအပင်ပေါက်လေးက နေရောင်ခြည်နောက်ကို လိုက်ပြီး ကြီးထွားနေတာပေါ့။',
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
    position: { leftPct: 27, bottomPct: 13.5, widthPct: 12.5, aspectClass: 'aspect-[2/3]', zIndex: 23, minWidthPx: 46 },
    name: {
      en: 'Tall Sunflower Stalk',
      my: 'မြင့်မားနေကြာပင်',
    },
    shortLabel: {
      en: 'Tall Stalk',
      my: 'နေကြာပင်',
    },
    celebrationMessage: {
      en: 'Look how tall it grew! For your 13th learning, your sprout stretched into a strong leafy stalk with a tight green crown!',
      my: 'ဘယ်လောက်တောင် မြင့်လာလဲ ကြည့်ပါဦး! ၁၃ ခုမြောက် သင်ယူမှုမှာ အရွက်တွေဝေဆာပြီး အဖူးလေးစဖြစ်နေတဲ့ မြင့်မားတဲ့ နေကြာပင် ဖြစ်လာပြီ။',
    },
    tapMessages: [
      {
        en: 'Broad heart-shaped leaves are climbing high up the stalk — something golden is forming at the very top!',
        my: 'အသည်းပုံသစ်ရွက်ကြီးတွေ ပင်စည်တစ်လျှောက် ဝေဆာနေပြီ — ထိပ်ဆုံးမှာ ရွှေရောင်တစ်ခုခု စတင်ဖြစ်ပေါ်နေပြီနော်။',
      },
      {
        en: 'Thirteen learnings! Your garden now has two tall plants growing side by side.',
        my: 'သင်ယူမှု ၁၃ ခု! အခုဆို သင့်ဥယျာဉ်ထဲမှာ အပင်ကြီးနှစ်ပင် ဘေးချင်းယှဉ်ပြီး ကြီးထွားနေပြီပေါ့။',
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
    position: { leftPct: 27, bottomPct: 13.5, widthPct: 14.5, aspectClass: 'aspect-[2/3]', zIndex: 23, minWidthPx: 48 },
    name: {
      en: 'Opening Golden Bud',
      my: 'ပွင့်လုနေကြာဖူး',
    },
    shortLabel: {
      en: 'Golden Bud',
      my: 'နေကြာဖူး',
    },
    celebrationMessage: {
      en: 'Ooh, look at those bright yellow petals peeking out! Just one more learning to bloom your Giant Storybook Sunflower!',
      my: 'ဝိုး ဝါဝင်းတဲ့ ပွင့်ဖတ်လေးတွေ စတင်ထွက်ပေါ်လာတာ ကြည့်ပါဦး! နေကြာပန်းကြီး အပြည့်အဝ ပွင့်လန်းဖို့ သင်ယူမှု ၁ ခုပဲ လိုတော့တယ်နော်။',
    },
    tapMessages: [
      {
        en: 'Bright golden petals are uncurling from the green bud! One final learning will open it wide.',
        my: 'အစိမ်းရောင် အဖူးလေးထဲကနေ ရွှေဝါရောင် ပွင့်ဖတ်လေးတွေ ပွင့်အာလာပြီ! နောက်ဆုံး သင်ယူမှုတစ်ခု ပြီးရင် အပြည့်အဝ ပွင့်လန်းတော့မယ်။',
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
    position: { leftPct: 27, bottomPct: 13.5, widthPct: 16.5, aspectClass: 'aspect-[2/3]', zIndex: 23, minWidthPx: 48 },
    name: {
      en: 'Radiant Giant Sunflower',
      my: 'တောက်ပနေကြာပန်းကြီး',
    },
    shortLabel: {
      en: 'Giant Sunflower',
      my: 'နေကြာပန်းကြီး',
    },
    celebrationMessage: {
      en: 'Magnificent! Fifteen completed learnings have bloomed the Radiant Giant Sunflower right beside your towering Special Wonder Tree!',
      my: 'အံ့မခန်းပါပဲ! သင်ယူမှု ၁၅ ခု ပြီးမြောက်လို့ သင့်အထူးအံ့ဖွယ် သစ်ပင်ကြီးဘေးမှာ တောက်ပဝေဆာတဲ့ နေကြာပန်းကြီး ပွင့်လန်းသွားပြီနော်။',
    },
    tapMessages: [
      {
        en: 'Your Radiant Giant Sunflower beams like a second sun beside the Special Wonder Tree — all 15 garden stages are alive!',
        my: 'တောက်ပတဲ့ နေကြာပန်းကြီးက အထူးအံ့ဖွယ် သစ်ပင်ကြီးဘေးမှာ နေမင်းလေးတစ်စင်းလို လင်းလက်နေပြီ — ဥယျာဉ်အဆင့် ၁၅ ဆင့်လုံး ရှင်သန်နေပြီနော်။',
      },
      {
        en: 'Even the golden honeybee came to dance around your Giant Sunflower! Thank you for being such a curious reader and writer.',
        my: 'ပျားကလေးတောင် သင့်နေကြာပန်းကြီးနားမှာ လာကခုန်နေပြီ! စူးစမ်းလိုစိတ်ရှိတဲ့ စာဖတ်သူနဲ့ စာရေးသူလေး ဖြစ်ပေးလို့ ကျေးဇူးတင်ပါတယ်။',
      },
    ],
  },
]

export const COMPANION_GENERAL_MESSAGES = {
  emptyGarden: {
    companionId: 'fox',
    en: 'Welcome to your Learning Garden! Read a story, finish a quiz, or write your own story—in any order—to plant your very first little seed in this soil.',
    my: 'သင့်ရဲ့ သင်ယူမှု ဥယျာဉ်မှ ကြိုဆိုပါတယ်။ ကြိုက်ရာ ပုံပြင်ဖတ်ခြင်း၊ ဉာဏ်စမ်းဖြေခြင်း သို့မဟုတ် ကိုယ်ပိုင်ပုံပြင်ရေးသားခြင်းဖြင့် ဒီမြေကြီးထဲမှာ ပထမဆုံး မျိုးစေ့လေး စိုက်ပျိုးနိုင်ပြီနော်။',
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
    en: 'This stage is waiting for your next learning! Read a new story, pass a quiz, or write a story to watch your plant grow.',
    my: 'ဒီအဆင့်လေးက နောက်ထပ် သင်ယူမှုကို စောင့်နေပါတယ်။ ပုံပြင်အသစ်ဖတ်ခြင်း၊ ဉာဏ်စမ်းဖြေခြင်း သို့မဟုတ် ကိုယ်ပိုင်ပုံပြင်ရေးသားခြင်းဖြင့် အပင်လေး ကြီးထွားလာတာကို တွေ့ရမယ်နော်။',
  },
}

const REWARDS_BY_ID = new Map(GARDEN_REWARD_PROGRESSION.map((item) => [item.id, item]))
const REWARDS_BY_NUMBER = new Map(GARDEN_REWARD_PROGRESSION.map((item) => [item.learningNumber, item]))
const COMPANIONS_BY_ID = new Map(ANIMAL_COMPANIONS.map((item) => [item.id, item]))

// Playful bilingual messages when children tap the progressive living garden props.
export const GARDEN_WORLD_PROPS = [
  {
    id: 'watering-can',
    minStage: 1,
    reaction: 'water',
    bounds: { x: 612, y: 682, w: 122, h: 104 },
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
    bounds: { x: 1300, y: 228, w: 136, h: 224 },
    label: {
      en: 'Tap the birdhouse and songbird',
      my: 'ငှက်အိမ်လေးနှင့် ငှက်ကလေးကို နှိပ်ရန်',
    },
    messages: [
      {
        en: 'Tweet, tweet! A cheerful little bluebird moved into your wooden birdhouse to hear your stories!',
        my: 'တီတီတွတ်တွတ်! သင့်ပုံပြင်တွေကို နားထောင်ဖို့ ငှက်ပြာလေးက သစ်သားငှက်အိမ်လေးထဲ ပြောင်းလာပြီနော်။',
      },
      {
        en: 'Listen to that happy song! Your garden is lively enough for woodland birds to build a cozy nest.',
        my: 'ပျော်ရွှင်စရာ တေးသီချင်းလေးကို နားထောင်ကြည့်ပါဦး! သင့်ဥယျာဉ်လေး စည်ကားလာလို့ ငှက်ကလေးတွေ အသိုက်ဆောက်နေကြပြီ။',
      },
    ],
  },
  {
    id: 'bunny',
    minStage: 7,
    reaction: 'hearts',
    bounds: { x: 1210, y: 658, w: 126, h: 118 },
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
    bounds: { x: 528, y: 468, w: 94, h: 178 },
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
    bounds: { x: 1134, y: 468, w: 94, h: 178 },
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
