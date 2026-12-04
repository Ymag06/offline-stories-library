import hareTortoiseEnglish from "./storySources/hare-and-tortoise/hare-and-tortoise-en.txt?raw";
import hareTortoiseBurmese from "./storySources/hare-and-tortoise/hare-and-tortoise-my.txt?raw";
import maPuKyewlEnglish from "./storySources/ma-pu-choi-and-the-little-snail/ma-pu-choi-and-the-little-snail-en.txt?raw";
import maPuKyewlBurmese from "./storySources/ma-pu-choi-and-the-little-snail/ma-pu-choi-and-the-little-snail-my.txt?raw";
import lionMouseEnglish from "./storySources/lion-and-mouse/lion-and-mouse-en.txt?raw";
import lionMouseBurmese from "./storySources/lion-and-mouse/lion-and-mouse-my.txt?raw";
import grasshopperAntEnglish from "./storySources/grasshopper-and-ant/grasshopper-and-ant-en.txt?raw";
import grasshopperAntBurmese from "./storySources/grasshopper-and-ant/grasshopper-and-ant-my.txt?raw";
import goldenGooseEnglish from "./storySources/golden-goose/golden-goose-en.txt?raw";
import goldenGooseBurmese from "./storySources/golden-goose/golden-goose-my.txt?raw";
import goldenRabbitTigerEnglish from "./storySources/golden-rabbit-and-golden-tiger/golden-rabbit-and-golden-tiger-en.txt?raw";
import goldenRabbitTigerBurmese from "./storySources/golden-rabbit-and-golden-tiger/golden-rabbit-and-golden-tiger-my.txt?raw";
import suvannaSamaEnglish from "./storySources/suvanna-sama/suvanna-sama-en.txt?raw";
import suvannaSamaBurmese from "./storySources/suvanna-sama/suvanna-sama-my.txt?raw";
import princeSesameEnglish from "./storySources/prince-who-stole-sesame-seeds/prince-who-stole-sesame-seeds-en.txt?raw";
import princeSesameBurmese from "./storySources/prince-who-stole-sesame-seeds/prince-who-stole-sesame-seeds-my.txt?raw";
import shwedagonPagodaEnglish from "./storySources/shwedagon-pagoda/shwedagon-pagoda-en.txt?raw";
import shwedagonPagodaBurmese from "./storySources/shwedagon-pagoda/shwedagon-pagoda-my.txt?raw";
import littleMagnetEnglish from "./storySources/little-magnet/little-magnet-en.txt?raw";
import littleMagnetBurmese from "./storySources/little-magnet/little-magnet-my.txt?raw";
import ourLittleEarthEnglish from "./storySources/our-little-earth-in-space/our-little-earth-in-space-en.txt?raw";
import ourLittleEarthBurmese from "./storySources/our-little-earth-in-space/our-little-earth-in-space-my.txt?raw";

const LESSON_LABEL = /^(?:Moral for Children:?|ကလေးတို့အတွက် သင်ခန်းစာ)$/u;
// Burmese-only section headings are omitted so both languages read the same way.
const SECTION_HEADING = /^(?:[၀-၉]+။.*|နောင်တရခြင်း)$/u;
const PARAGRAPH_END = /[.!?:။"”’—)]$/u;

// Rejoins hard-wrapped source lines into paragraphs, dropping the title line,
// the moral label, and section headings.
function suppliedParagraphs(source, hasTitle) {
  const lines = source
    .replace(/^\uFEFF/u, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(hasTitle ? 1 : 0);
  const paragraphs = [];
  let current = "";
  const flush = () => {
    if (current) paragraphs.push(current);
    current = "";
  };

  lines.forEach((line) => {
    if (LESSON_LABEL.test(line) || SECTION_HEADING.test(line)) {
      flush();
      return;
    }
    current = current ? `${current} ${line}` : line;
    if (PARAGRAPH_END.test(line)) flush();
  });
  flush();
  return paragraphs;
}

// Each page group lines up with one illustration in the story's pageImages.
function suppliedStoryPages(source, pageGroups, { hasTitle = true } = {}) {
  return makePages(suppliedParagraphs(source, hasTitle), pageGroups);
}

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
    group
      .map((index) => segments[index])
      .filter(Boolean)
      .join(separator),
  );
}

function splitFirstSentence(text, language) {
  const match =
    language === "my"
      ? text.match(/^([^။]+။)\s*(.*)$/u)
      : text.match(/^([^.!?]+[.!?])\s+(.*)$/u);
  if (!match) return [text, ""];
  return [match[1].trim(), match[2].trim()];
}

function splitAfterSecondSentence(text) {
  const match = text.match(/^([^.!?]+[.!?]\s+[^.!?]+[.!?])\s+(.*)$/u);
  if (!match) return [text, ""];
  return [match[1].trim(), match[2].trim()];
}

// Parses the supplied Tilamutthi Jataka markdown-style text into 9 plain-text scenes
// aligned 1-to-1 with page-1.jpg through page-9.jpg, omitting the Burmese-only intro
// before the first horizontal rule and keeping the two Lessons on the final scene.
function sesamePrincePages(source, language) {
  const sections = source.replace(/^\uFEFF/u, "").split(/^\s*---\s*$/m);
  const bodySection = sections[1] || "";
  const lessonsSection = sections[2] || "";

  const cleanLine = (line) =>
    line
      .trim()
      .replace(/^>\s*/, "")
      .replace(/^-\s*/, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\s{2,}/g, " ")
      .trim();

  const bodyParagraphs = bodySection
    .split(/\r?\n/)
    .map(cleanLine)
    .filter(Boolean);

  const lessonsHeading =
    /^(?:##\s*Lessons from the Story|ပုံပြင်မှ ရရှိသော သင်ခန်းစာများ)$/u;
  const lessons = lessonsSection
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !lessonsHeading.test(line))
    .map(cleanLine)
    .filter(Boolean);

  const [universityLife, riversideWalk] = splitFirstSentence(
    bodyParagraphs[1] || "",
    language,
  );
  const [oldWomanRequest, bambooPunishment] =
    language === "my"
      ? splitFirstSentence(bodyParagraphs[3] || "", "my")
      : splitAfterSecondSentence(bodyParagraphs[3] || "");

  return [
    bodyParagraphs[0],
    universityLife,
    riversideWalk,
    bodyParagraphs[2],
    oldWomanRequest,
    [bambooPunishment, bodyParagraphs[4]].filter(Boolean).join("\n\n"),
    bodyParagraphs[5],
    [bodyParagraphs[6], bodyParagraphs[7], bodyParagraphs[8]]
      .filter(Boolean)
      .join("\n\n"),
    [bodyParagraphs[9], ...lessons].filter(Boolean).join("\n\n"),
  ];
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
    en: makePages(
      splitEnglishStory(maPuKyewlEnglish),
      [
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
      ],
      " ",
    ),
    my: makePages(
      splitBurmeseStory(maPuKyewlBurmese),
      [
        [0, 1, 2, 3],
        [4, 5, 6, 7, 8, 9, 10],
        [11, 12, 13, 14, 15, 16],
        [17, 18, 19, 20],
        [21, 22],
        [23, 24, 25, 26, 27],
        [28, 29, 30, 31, 32, 33],
        [34, 35, 36, 37],
      ],
      " ",
    ),
  },
  "lion-and-mouse": {
    en: suppliedStoryPages(lionMouseEnglish, [
      [0],
      [1],
      [2, 3, 4, 5],
      [6],
      [7],
      [8, 9, 10],
    ]),
    my: suppliedStoryPages(lionMouseBurmese, [
      [0],
      [1],
      [2, 3, 4, 5, 6, 7, 8],
      [9],
      [10],
      [11, 12],
    ]),
  },
  "grasshopper-and-ant": {
    en: suppliedStoryPages(grasshopperAntEnglish, [
      [0],
      [1],
      [2],
      [3, 4, 5, 6],
      [7],
      [8, 9],
      [10, 11, 12, 13],
    ]),
    my: suppliedStoryPages(grasshopperAntBurmese, [
      [0],
      [1],
      [2],
      [3, 4, 5, 6, 7],
      [8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
    ]),
  },
  "golden-goose": {
    en: suppliedStoryPages(goldenGooseEnglish, [
      [0],
      [1],
      [2],
      [3, 4, 5],
      [6, 7],
    ]),
    // The supplied Burmese file has no title line.
    my: suppliedStoryPages(
      goldenGooseBurmese,
      [[0], [1], [2], [3, 4, 5, 6], [7, 8]],
      { hasTitle: false },
    ),
  },
  "golden-rabbit-and-golden-tiger": {
    en: suppliedStoryPages(goldenRabbitTigerEnglish, [
      [0],
      [1],
      [2, 3, 4],
      [5],
      [6],
      [7, 8],
    ]),
    my: suppliedStoryPages(goldenRabbitTigerBurmese, [
      [0],
      [1],
      [2, 3, 4, 5],
      [6, 7],
      [8],
      [9, 10],
    ]),
  },
  "suvanna-sama": {
    en: suppliedStoryPages(suvannaSamaEnglish, [
      [0],
      [1],
      [2],
      [3],
      [4, 5, 6],
      [7, 8, 9, 10, 11],
    ]),
    my: suppliedStoryPages(suvannaSamaBurmese, [
      [0],
      [1],
      [2],
      [3],
      [4, 5, 6],
      [7, 8, 9, 10, 11],
    ]),
  },
  "prince-who-stole-sesame-seeds": {
    en: sesamePrincePages(princeSesameEnglish, "en"),
    my: makePages(
      princeSesameBurmese
        .replace(/^\uFEFF/u, "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && line !== "ပုံပြင်က ပေးတဲ့ သင်ခန်းစာ")
        .slice(1),
      [
        [0, 1],
        [2],
        [3, 4],
        [5, 6, 7, 8, 9, 10, 11],
        [12, 13, 14, 15],
        [16, 17, 18, 19, 20, 21, 22],
        [23, 24, 25],
        [26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37],
        [38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51],
      ],
    ),
  },
  "shwedagon-pagoda": {
    en: suppliedStoryPages(shwedagonPagodaEnglish, [
      [0, 1],
      [2],
      [3],
      [4],
      [5],
      [6, 7],
    ]),
    my: suppliedStoryPages(shwedagonPagodaBurmese, [
      [0, 1],
      [2],
      [3],
      [4],
      [5],
      [6, 7],
    ]),
  },
  "little-magnet": {
    en: suppliedStoryPages(littleMagnetEnglish, [
      [0, 1],
      [2],
      [3],
      [4],
    ]),
    my: suppliedStoryPages(littleMagnetBurmese, [
      [0, 1],
      [2],
      [3],
      [4],
    ]),
  },
  "our-little-earth-in-space": {
    en: suppliedStoryPages(ourLittleEarthEnglish, [
      [0, 1],
      [2],
      [3],
      [4],
      [5],
      [6, 7],
    ]),
    my: suppliedStoryPages(ourLittleEarthBurmese, [
      [0, 1],
      [2],
      [3],
      [4],
      [5],
      [6, 7],
    ]),
  },
};
