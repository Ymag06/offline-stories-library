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

};
