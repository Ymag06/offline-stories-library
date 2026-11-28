import hareTortoiseEnglish from "./storySources/hare-and-tortoise/hare-and-tortoise-en.txt?raw";
import hareTortoiseBurmese from "./storySources/hare-and-tortoise/hare-and-tortoise-my.txt?raw";
import maPuKyewlEnglish from "./storySources/ma-pu-choi-and-the-little-snail/ma-pu-choi-and-the-little-snail-en.txt?raw";
import maPuKyewlBurmese from "./storySources/ma-pu-choi-and-the-little-snail/ma-pu-choi-and-the-little-snail-my.txt?raw";

function storyParagraphs(source) {
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(1);
}

function createStoryPages(source, pageGroups, removeMarkdown = false) {
  const paragraphs = storyParagraphs(source)
    .filter((paragraph) => paragraph !== "Lesson")
    .map((paragraph) =>
      removeMarkdown ? paragraph.replace(/^\*\*(.*)\*\*$/, "$1") : paragraph,
    );

  return pageGroups.map((group) =>
    group
      .map((index) => paragraphs[index])
      .filter(Boolean)
      .join("\n\n"),
  );
}

function splitEnglishStory(source) {
  const paragraphs = source
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .slice(1);

  return paragraphs.flatMap((paragraph) =>
    (paragraph.match(/[^.!?]+[.!?]+(?:["”’])?/g) || [paragraph])
      .map((sentence) => sentence.trim())
      .filter(Boolean),
  );
}

function splitBurmeseStory(source) {
  return source
    .split(/(?<=။)\s*|\r?\n/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

function makePages(segments, pageGroups, separator = "\n\n") {
  return pageGroups.map((group) =>
    group.map((index) => segments[index]).filter(Boolean).join(separator),
  );
}

// Supplied story text is kept in source files; the Burmese wording should receive fluent review before publication.
export const storyPages = {
  "hare-and-tortoise": {
    en: createStoryPages(
      hareTortoiseEnglish,
      [[0, 1], [2], [3], [4], [5, 6]],
      true,
    ),
    my: createStoryPages(hareTortoiseBurmese, [
      [0, 1],
      [2],
      [3, 4],
      [5],
      [6, 7],
    ]),
  },
  "ma-pu-choi-and-the-little-snail": {
    en: makePages(splitEnglishStory(maPuKyewlEnglish), [
      [0, 1, 2, 3],
      [4, 5, 6, 7, 8],
      [9, 10, 11, 12, 13],
      [14, 15, 16, 17],
      [18, 19, 20, 21, 22, 23],
      [24, 25, 26, 27],
      [28, 29, 30],
      [31, 32, 33, 34, 35],
      [36, 37, 38, 39, 40],
      [41, 42, 43, 44, 45],
      [46, 47, 48],
    ], " "),
    my: makePages(splitBurmeseStory(maPuKyewlBurmese), [
      [0, 1, 2, 3],
      [4, 5, 6, 7, 8, 9, 10],
      [11, 12, 13, 14, 15, 16],
      [17, 18, 19, 20],
      [21, 22],
      [23, 24, 25, 26, 27],
      [28, 29, 30, 31, 32, 33],
      [34, 35, 36, 37],
    ], " "),
  },
  "moon-garden": {
    en: [
      "One evening, Pip the fox followed a silver moth past the old fence. Beyond it, a garden glimmered softly beneath the moon. The gate had been stuck for years, but the moth slipped through a loose board. Pip listened to the quiet before stepping inside.",
      "Pip found sleepy flowers with folded petals and leaves that drooped toward the ground. A little cup lay beside a stone. Pip gathered dew from the grass and carefully watered each plant, wondering if the garden had been waiting for someone to notice it.",
      "The next night, Pip returned with a small lantern. The flowers had opened, and their pale colors shone in the moonlight. Pip cleared fallen twigs from the path and made a tiny sign so other gentle visitors would know to walk carefully.",
      "Soon, a rabbit and two birds came to see the garden. They brought seeds, fresh water, and stories to share. Pip still visited whenever the sky grew dark. The garden became a quiet place where every friend could rest and feel welcome.",
    ],
    my: [
      "ညနေတစ်ခုတွင် ပစ်ပ်မြေခွေးလေးသည် ငွေရောင်ပိုးဖလံလေးနောက်သို့ လိုက်ကာ ခြံစည်းရိုးဟောင်းကို ကျော်သွားခဲ့သည်။ လရောင်အောက်တွင် တောက်ပနေသော ဥယျာဉ်လေးတစ်ခုကို တွေ့လိုက်ရသည်။ တံခါးဟောင်းက ပိတ်နေသော်လည်း ပိုးဖလံလေးက သစ်သားပြားကြားမှ ဝင်သွားသည်။ ပစ်ပ်လည်း အနားယူပြီးမှ ဥယျာဉ်ထဲသို့ ဝင်ခဲ့သည်။",
      "ပစ်ပ်သည် ပွင့်ဖတ်ပိတ်နေသော ပန်းလေးများနှင့် မြေဘက်သို့ ငိုက်ကျနေသော သစ်ရွက်များကို တွေ့ခဲ့သည်။ ကျောက်တုံးဘေးတွင် ခွက်ငယ်လေးတစ်လုံး ရှိနေသည်။ ပစ်ပ်သည် မြက်ပင်ပေါ်မှ နှင်းရည်ကို စုကာ ပန်းတစ်ပွင့်စီကို ညင်သာစွာ ရေလောင်းပေးခဲ့သည်။",
      "နောက်ညတွင် ပစ်ပ်သည် မီးအိမ်လေးတစ်လုံး ယူလာခဲ့သည်။ ပန်းများ ပွင့်လာပြီး လရောင်ထဲတွင် အရောင်ဖျော့ဖျော့လေးများ တောက်ပနေသည်။ ပစ်ပ်သည် လမ်းပေါ်မှ သစ်ကိုင်းများကို ဖယ်ရှားကာ အခြားမိတ်ဆွေများ ဂရုတစိုက် လျှောက်နိုင်ရန် ဆိုင်းဘုတ်လေး တပ်ခဲ့သည်။",
      "မကြာမီ ယုန်လေးတစ်ကောင်နှင့် ငှက်နှစ်ကောင် လာရောက်လည်ပတ်ကြသည်။ သူတို့သည် မျိုးစေ့များ၊ ရေသန့်များနှင့် ပုံပြင်များ ယူလာခဲ့ကြသည်။ ညကောင်းကင် ပေါ်လာတိုင်း ပစ်ပ်လည်း ပြန်လာသည်။ ထိုဥယျာဉ်သည် မိတ်ဆွေတိုင်း အနားယူပြီး နွေးထွေးစွာ နေနိုင်သော နေရာလေး ဖြစ်လာခဲ့သည်။",
    ],
  },
  "paper-boat": {
    en: [
      "Milo folded a blue sheet into a boat and set it in a stream after the rain. He walked beside it, wondering where the little boat would go. The water curled around stones and carried the boat past familiar gardens, muddy boots, and bright puddles.",
      "The boat stopped beside a garden gate. Milo helped a neighbor carry a heavy basket home, then hurried back to the stream. His boat had waited beside a patch of reeds, where a small frog watched it bob in the water.",
      "A gust of wind pushed the boat toward a low branch. Milo used a long stick to guide it into the open stream without stepping into the slippery water. The frog hopped along the bank, as if it were cheering the boat onward.",
      "The stream led to a sunny pond where the neighbor’s children were playing. Milo shared the boat with them, and they made a tiny paper flag for its sail. When the clouds returned, everyone carried it safely home and promised to launch another boat together.",
    ],
    my: [
      "မိုင်လိုသည် အပြာရောင်စက္ကူတစ်ရွက်ကို လှေလေးတစ်စင်းအဖြစ် ခေါက်ပြီး မိုးရွာပြီးနောက် စမ်းချောင်းထဲသို့ လွှတ်လိုက်သည်။ လှေလေး ဘယ်ကိုသွားမည်ကို စဉ်းစားရင်း ဘေးမှ လိုက်လျှောက်ခဲ့သည်။ ရေစီးက ကျောက်တုံးများကို ပတ်ကာ လှေလေးကို ဥယျာဉ်များ၊ ရွှံ့ပေနေသော ဖိနပ်များနှင့် ရေအိုင်လေးများဆီ ဖြတ်သန်းစေခဲ့သည်။",
      "လှေလေးသည် ဥယျာဉ်တံခါးဘေးတွင် ရပ်သွားသည်။ မိုင်လိုက အိမ်နီးချင်းတစ်ဦး၏ လေးလံသော ခြင်းတောင်းကို အိမ်သို့ ကူသယ်ပေးပြီး စမ်းချောင်းဆီ ပြန်လာခဲ့သည်။ လှေလေးသည် ကျူပင်များအနားတွင် စောင့်နေပြီး ဖားလေးတစ်ကောင်က ရေပေါ်တွင် လှုပ်နေသည်ကို ကြည့်နေသည်။",
      "လေပြင်းတစ်ချက်က လှေလေးကို သစ်ကိုင်းနိမ့်နိမ့်တစ်ခုဆီ တွန်းပို့လိုက်သည်။ မိုင်လိုသည် ရေချော်ထဲ မဆင်းဘဲ တုတ်ရှည်တစ်ချောင်းဖြင့် လှေလေးကို ရေစီးကြောင်းထဲ ပြန်လမ်းညွှန်ပေးခဲ့သည်။ ဖားလေးကလည်း လှေလေးကို အားပေးသလို ကမ်းဘေးတစ်လျှောက် ခုန်လိုက်လာသည်။",
      "စမ်းချောင်းသည် နေရောင်ကောင်းသော ရေကန်လေးဆီ ရောက်သွားသည်။ အိမ်နီးချင်းကလေးများလည်း ထိုနေရာတွင် ကစားနေကြသည်။ မိုင်လိုသည် လှေလေးကို သူတို့နှင့် မျှဝေပြီး ရွက်တိုင်တွင် စက္ကူအလံလေး တပ်ပေးခဲ့သည်။ မိုးတိမ်များ ပြန်လာသောအခါ အားလုံး လှေလေးကို အိမ်သို့ လုံခြုံစွာ ယူသွားပြီး နောက်တစ်ကြိမ် အတူတူ လှေလုပ်ရန် ကတိပြုခဲ့ကြသည်။",
    ],
  },
  "bright-kite": {
    en: [
      "Nila’s bright kite danced above the rooftops until its string caught in a tall tree. Nila asked her neighbors for help instead of climbing alone. They moved away from the road and looked up together to see where the string had tangled.",
      "Together, they tied a soft scarf to a long bamboo pole and gently freed the string. The kite dropped into a low branch, but its paper tail stayed caught. Nila held the pole while her neighbor carefully loosened the last knot.",
      "A breeze lifted the kite again, and everyone cheered. Nila noticed that the string had rubbed against a rough branch, so the children wrapped the worn place with a small piece of cloth. They checked the knot before letting the kite rise higher.",
      "The neighbors took turns holding the string in the open field. When the wind grew quiet, they sat beneath a tree and shared fruit. Nila thanked everyone for helping safely. The next afternoon, they planned another kite day and invited more friends to join.",
    ],
    my: [
      "နီလာ၏ ရောင်စုံစွန်လေးသည် အိမ်ခေါင်မိုးများအပေါ်တွင် ကခုန်ပျံသန်းနေစဉ် ကြိုးက သစ်ပင်မြင့်တစ်ပင်တွင် ငြိသွားသည်။ နီလာသည် တစ်ယောက်တည်း တက်မည့်အစား အိမ်နီးချင်းများကို အကူအညီတောင်းခဲ့သည်။ သူတို့သည် လမ်းနှင့် ဝေးသောနေရာတွင် အတူတူ ရပ်ကာ ကြိုးဘယ်နေရာတွင် ငြိနေသည်ကို ကြည့်ခဲ့ကြသည်။",
      "အားလုံးအတူ ပျော့ပျောင်းသော ပဝါလေးကို ဝါးလုံးရှည်တစ်လုံးတွင် ချည်ပြီး စွန်ကြိုးကို ညင်သာစွာ ဖြုတ်ပေးခဲ့ကြသည်။ စွန်လေးက အကိုင်းနိမ့်တစ်ခုသို့ ကျသွားသော်လည်း စက္ကူမြီးလေးမှာ ငြိနေသေးသည်။ နီလာက ဝါးလုံးကို ကိုင်ထားပြီး အိမ်နီးချင်းက နောက်ဆုံးအထုံးကို ဖြေလျော့ပေးခဲ့သည်။",
      "လေညင်းတိုက်လာသောအခါ စွန်လေး ပြန်ပျံတက်ပြီး အားလုံး ဝမ်းသာစွာ အော်ဟစ်ခဲ့ကြသည်။ ကြိုးက ကြမ်းသော သစ်ကိုင်းနှင့် ပွတ်တိုက်မိထားသည်ကို နီလာ သတိပြုမိသည်။ ကလေးများသည် ကြိုးပွန်းနေသောနေရာကို အဝတ်စလေးဖြင့် ပတ်ကာ အထုံးကို စစ်ဆေးပြီးမှ စွန်ကို ပိုမြင့်အောင် လွှတ်ခဲ့ကြသည်။",
      "အိမ်နီးချင်းများသည် ကွင်းပြင်ထဲတွင် ကြိုးကို အလှည့်ကျ ကိုင်ခဲ့ကြသည်။ လေငြိမ်သွားသောအခါ သစ်ပင်အောက်တွင် ထိုင်ပြီး သစ်သီးများ မျှဝေစားခဲ့ကြသည်။ နီလာက လုံခြုံစွာ ကူညီပေးကြသည့်အတွက် ကျေးဇူးတင်ခဲ့သည်။ နောက်နေ့တွင် စွန်လွှတ်ပွဲလေးတစ်ခု လုပ်ပြီး မိတ်ဆွေများကို ထပ်ဖိတ်ရန် သူတို့ စီစဉ်ခဲ့ကြသည်။",
    ],
  },
  "little-seed": {
    en: [
      "A very little seed rested in dark soil and waited. Warm sunshine and gentle rain helped it send one green shoot toward the sky. The seed could not see the garden yet, but it felt the earth soften around it after every shower.",
      "The shoot grew slowly, day by day. A child nearby kept the soil damp and placed a small marker beside the plant so nobody would step on it. The seedling stretched toward the light, even when clouds covered the sun.",
      "One dry week passed without rain. The child brought a small cup of water each morning and cleared weeds from around the stem. A neighbor added fallen leaves to keep the soil cool. Together, they cared for the little plant without pulling it to make it grow faster.",
      "At last, a small flower opened to welcome the morning. Bees visited its bright petals, and the child saved a few seeds for another garden. The tiny seed had grown because sunshine, water, time, and gentle help had all worked together.",
    ],
    my: [
      "မျိုးစေ့လေးတစ်စေ့သည် မြေဆီလွှာထဲတွင် ငြိမ်သက်စွာ နေပြီး စောင့်နေခဲ့သည်။ နွေးထွေးသော နေရောင်နှင့် မိုးဖွဲလေးများကြောင့် အစိမ်းရောင်အညွန့်လေးတစ်ခု ကောင်းကင်ဆီသို့ ထွက်လာခဲ့သည်။ ဥယျာဉ်ကို မမြင်ရသေးသော်လည်း မိုးရွာတိုင်း မြေကြီးပျော့လာသည်ကို မျိုးစေ့လေး ခံစားရသည်။",
      "အညွန့်လေးသည် တစ်နေ့ပြီးတစ်နေ့ ဖြည်းဖြည်းချင်း ကြီးထွားလာခဲ့သည်။ အနီးအနားရှိ ကလေးတစ်ဦးက မြေကို စိုစွတ်နေအောင် ရေလောင်းပြီး အပင်ဘေးတွင် အမှတ်အသားလေး တပ်ထားသည်။ နေရောင်ကို တိမ်များ ဖုံးနေသည့်အခါတွင်လည်း အညွန့်လေးသည် အလင်းဆီသို့ ဆန့်ထွက်ခဲ့သည်။",
      "မိုးမရွာသော ခြောက်သွေ့သည့် ရက်သတ္တပတ်တစ်ခု ရောက်လာသည်။ ကလေးသည် မနက်တိုင်း ရေခွက်လေးတစ်ခွက် ယူလာပြီး အပင်ဘေးမှ ပေါင်းပင်များကို ဖယ်ရှားပေးခဲ့သည်။ အိမ်နီးချင်းတစ်ဦးက မြေကို အေးမြစေရန် ကြွေကျနေသော သစ်ရွက်များ ထည့်ပေးခဲ့သည်။ သူတို့သည် အပင်လေးကို စိတ်ရှည်စွာ ပြုစုခဲ့ကြသည်။",
      "နောက်ဆုံးတွင် ပန်းလေးတစ်ပွင့်သည် မနက်ခင်းကို ကြိုဆိုရန် ပွင့်လာခဲ့သည်။ ပျားလေးများက ပွင့်ဖတ်များဆီ လာရောက်ကြပြီး ကလေးသည် အခြားဥယျာဉ်တွင် စိုက်ရန် မျိုးစေ့အချို့ကို သိမ်းထားခဲ့သည်။ နေရောင်၊ ရေ၊ အချိန်နှင့် ညင်သာသော အကူအညီတို့ကြောင့် မျိုးစေ့လေး ကြီးထွားလာခဲ့သည်။",
    ],
  },
};
