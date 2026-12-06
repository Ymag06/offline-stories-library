import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import HTMLFlipBook from "react-pageflip";
import BackButton from "../components/BackButton.jsx";
import CelebrationBurst from "../components/CelebrationBurst.jsx";
import LearningRewardModal from "../components/LearningRewardModal.jsx";
import FoxMascot from "../components/FoxMascot.jsx";
import PageLoader from "../components/PageLoader.jsx";
import RecordedAudioControls from "../components/RecordedAudioControls.jsx";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  HeadphonesIcon,
  HelpCircleIcon,
  PagesIcon,
  RewindIcon,
  ScrollIcon,
  SlidersIcon,
  SparklesIcon,
  SproutIcon,
  StarIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from "../components/Icons.jsx";
import { getStoryChallenge } from "../data/storyChallenges/index.js";
import { messages } from "../i18n.js";
import {
  getReadingProgress,
  saveReadingProgress,
} from "../lib/readingProgress.js";
import { recordStoryReadCompleted } from "../lib/garden.js";
import { useGardenSummary } from "../lib/useGardenSummary.js";
import {
  findTimingSegmentAtTime,
  mapTimingSegmentsToText,
} from "../lib/readAlongTiming.js";
import {
  getStoryPageImage,
  getStoryPages,
  getStoryTitle,
} from "../lib/storyContent.js";
import {
  playPageFlipSound,
  readPageFlipSoundEnabled,
  savePageFlipSoundEnabled,
} from "../lib/pageFlipSound.js";

const MIN_TEXT_SIZE = 1.2;
const DEFAULT_TEXT_SIZE = 1.35;
const MAX_TEXT_SIZE = 1.5;
const TEXT_SIZE_OPTIONS = [MIN_TEXT_SIZE, DEFAULT_TEXT_SIZE, MAX_TEXT_SIZE];
const COMPACT_MIN_TEXT_SIZE = 1.0;
const COMPACT_DEFAULT_TEXT_SIZE = 1.12;
const COMPACT_MAX_TEXT_SIZE = 1.26;
const MEDIUM_MIN_TEXT_SIZE = 1.1;
const MEDIUM_DEFAULT_TEXT_SIZE = 1.22;
const MEDIUM_MAX_TEXT_SIZE = 1.36;

function getReaderViewportTier(viewportWidth) {
  if (viewportWidth <= 560) return "compact";
  if (viewportWidth <= 1050) return "medium";
  return "wide";
}

function getEffectiveTextSize(baseSizeRem, viewportTier) {
  if (viewportTier === "compact") {
    if (baseSizeRem <= MIN_TEXT_SIZE) return COMPACT_MIN_TEXT_SIZE;
    if (baseSizeRem <= DEFAULT_TEXT_SIZE) return COMPACT_DEFAULT_TEXT_SIZE;
    return COMPACT_MAX_TEXT_SIZE;
  }
  if (viewportTier === "medium") {
    if (baseSizeRem <= MIN_TEXT_SIZE) return MEDIUM_MIN_TEXT_SIZE;
    if (baseSizeRem <= DEFAULT_TEXT_SIZE) return MEDIUM_DEFAULT_TEXT_SIZE;
    return MEDIUM_MAX_TEXT_SIZE;
  }
  return baseSizeRem;
}
const READER_FONT_KEY = "story-library-reader-font";
const READER_FONT_FAMILIES = {
  sans: '"Nunito", "Noto Sans Myanmar", system-ui, -apple-system, "Segoe UI", "Myanmar Text", "Pyidaungsu", sans-serif',
  serif:
    '"Lora", "Noto Serif Myanmar", Georgia, "Myanmar Text", "Pyidaungsu", serif',
};

function readSavedReaderFont() {
  try {
    return window.localStorage.getItem(READER_FONT_KEY) === "serif"
      ? "serif"
      : "sans";
  } catch {
    return "sans";
  }
}
const readerPageClasses = "mx-auto max-w-[1440px] pt-[5px] pb-[25px]";
const bookClasses = [
  "relative isolate grid min-h-0 grid-cols-[minmax(0,1fr)_12px_minmax(0,1fr)] items-stretch [transform-style:preserve-3d] rounded-[20px] ring-[5px] ring-[#d6c7b8] drop-shadow-[0_16px_26px_rgba(68,54,41,0.18)] warm:ring-[#C6A76E] dark:ring-[#332D27]",
  "before:pointer-events-none before:absolute before:-z-10 before:inset-[5px_1px_0] before:rounded-[16px_19px_19px_16px] before:border before:border-[#b7a391] before:bg-[#d6c7b8] before:shadow-[0_7px_12px_rgba(67,52,38,0.14)] before:content-[''] warm:before:border-[#C6A76E] warm:before:bg-[#DBC282]",
  "after:pointer-events-none after:absolute after:-z-10 after:right-[6px] after:bottom-1 after:left-[6px] after:h-[14px] after:rounded-[0_0_12px_12px] after:bg-[repeating-linear-gradient(to_bottom,_#fffaf2_0_2px,_#ded2c4_2px_3px)] after:content-[''] warm:after:bg-[repeating-linear-gradient(to_bottom,_#F2E6CE_0_2px,_#C6A76E_2px_3px)]",
  "dark:before:border-[#4A423A] dark:before:bg-[#332D27] dark:after:bg-[repeating-linear-gradient(to_bottom,_#28231E_0_2px,_#181512_2px_3px)]",
  "max-compact:grid-cols-1",
].join(" ");
const scrollSheetClasses =
  "relative isolate grid min-h-0 rounded-[20px] border border-[rgba(130,100,75,0.22)] bg-[#fffaf2] shadow-[0_12px_28px_rgba(68,54,41,0.12)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-reader-paper dark:shadow-[0_14px_30px_rgba(0,0,0,0.38)] max-compact:rounded-[16px]";
const bookPaperClasses =
  "relative min-w-0 border border-[rgba(130,100,75,0.2)] bg-[#fffaf2] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-reader-paper";
const bookPageClasses = "min-h-0";
const flipBookStyle = { height: "100%", width: "100%" };
const sidebarGroupClasses =
  "grid gap-2 border-t border-[#e5d9ca] px-1 py-3 first:border-t-0 first:pt-0 warm:border-[#C6A76E] dark:border-line max-compact:px-0.5 max-compact:py-[10px]";
const sidebarLabelClasses =
  "text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#7c6550] warm:text-[#73624E] dark:text-[#B9AEA0]";
const sidebarOptionActiveClasses =
  "border-[#315fce] bg-[#e6eeff] text-[#22459c] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F]";
const sidebarOptionIdleClasses =
  "border-[#dfcfb9] bg-white text-[#57473a] hover:border-[#315fce]/45 hover:bg-[#f5f8ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#DDD2C2] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#37312A]";
const sidebarButtonClasses =
  "min-w-0 min-h-10 flex-1 cursor-pointer rounded-xl border px-2 py-2 text-xs font-bold transition-[transform,background,border-color,color] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] disabled:cursor-default disabled:opacity-50 max-compact:px-1";

const PAGE_TEXT_RATIO = 0.54;
const ILLUSTRATION_ASPECT_RATIO = 16 / 10;
const ILLUSTRATION_MAX_HEIGHT_RATIO = 0.45;
const MEDIUM_ILLUSTRATION_MAX_HEIGHT_RATIO = 0.4;
const COMPACT_ILLUSTRATION_MAX_HEIGHT_RATIO = 0.36;

function getIllustrationMaxHeightRatio(viewportTier) {
  if (viewportTier === "compact") return COMPACT_ILLUSTRATION_MAX_HEIGHT_RATIO;
  if (viewportTier === "medium") return MEDIUM_ILLUSTRATION_MAX_HEIGHT_RATIO;
  return ILLUSTRATION_MAX_HEIGHT_RATIO;
}
const ILLUSTRATION_FOCAL_POINTS = {
  "/stories/lion-and-mouse/page-3.jpg": "50% 74%",
};

function getIllustrationObjectPosition(imageUrl) {
  return ILLUSTRATION_FOCAL_POINTS[imageUrl] || "50% 50%";
}
const EMPTY_TIMING_SEGMENTS = Object.freeze([]);
const SINGLE_PAGE_LAYOUT_QUERY = [
  "(max-width: 50rem)",
  "((pointer: coarse) and (orientation: portrait))",
  "((any-pointer: coarse) and (orientation: portrait))",
  "((pointer: coarse) and (max-height: 37.5rem))",
  "((any-pointer: coarse) and (max-height: 37.5rem))",
].join(", ");

function getStoryLineTokens(value, language) {
  if (typeof Intl.Segmenter === "function") {
    const segments = Array.from(
      new Intl.Segmenter(language === "my" ? "my" : "en", {
        granularity: "word",
      }).segment(value),
    );
    const tokens = [];
    segments.forEach((segment) => {
      const token = { index: segment.index, segment: segment.segment };
      const previous = tokens[tokens.length - 1];
      if (previous && !segment.isWordLike && !/^\s/u.test(segment.segment)) {
        previous.segment += segment.segment;
      } else {
        tokens.push(token);
      }
    });
    return tokens;
  }

  const tokens = [];
  const matcher =
    language === "my"
      ? /\s+|[\u1000-\u102a\u103f-\u1059\u1060-\u109f](?:\u1039[\u1000-\u102a])?[\u102b-\u103e\u105a-\u105d\u1060-\u109d]*|[^\s]/gu
      : /\s+|[^\s]+/gu;
  for (const match of value.matchAll(matcher)) {
    tokens.push({ index: match.index, segment: match[0] });
  }
  return tokens;
}

function getReaderLineHeight(language, viewportTier) {
  if (language === "my") {
    if (viewportTier === "compact") return 1.48;
    if (viewportTier === "medium") return 1.52;
    return 1.56;
  }
  if (viewportTier === "compact") return 1.36;
  if (viewportTier === "medium") return 1.4;
  return 1.44;
}

function getFallbackTextBoxDimensions(pageWidth, pageHeight, viewportTier) {
  const safePageWidth = Math.max(180, pageWidth || 320);
  const safePageHeight = Math.max(240, pageHeight || 540);
  const isCompact = viewportTier === "compact";
  const isMedium = viewportTier === "medium";
  const illPadX = isCompact ? 32 : isMedium ? 40 : 56;
  const illPadY = isCompact ? 16 : isMedium ? 20 : 24;
  const maxIllWidth = Math.round(
    safePageHeight *
      getIllustrationMaxHeightRatio(viewportTier) *
      ILLUSTRATION_ASPECT_RATIO,
  );
  const illWidth = Math.min(
    Math.max(100, safePageWidth - illPadX),
    maxIllWidth,
  );
  const illHeight = Math.ceil(illWidth / ILLUSTRATION_ASPECT_RATIO) + 2;
  const textPadX = isCompact ? 32 : isMedium ? 48 : 64;
  const textPadY = isCompact ? 18 : isMedium ? 20 : 24;
  const footerHeight = isCompact ? 28 : 34;
  return {
    width: Math.max(120, Math.floor(Math.min(700, safePageWidth) - textPadX)),
    height: Math.max(
      48,
      Math.floor(
        safePageHeight - (illHeight + illPadY) - textPadY - footerHeight,
      ),
    ),
  };
}

function normalizeStoryText(page, preserveLineBreaks = false) {
  if (!preserveLineBreaks) return page.replace(/\s+/gu, " ").trim();
  return page
    .replace(/\r\n?/gu, "\n")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
}

function paginateStoryPages(
  sourcePages,
  contentWidth,
  contentHeight,
  language,
  fontFamily,
  fontSizeRem,
  viewportTier,
  preserveLineBreaks,
) {
  const normalizedPages = sourcePages.map((page) =>
    normalizeStoryText(page, preserveLineBreaks),
  );
  const sourceRanges = [];
  let fullText = "";

  normalizedPages.forEach((page, sourceIndex) => {
    if (sourceIndex > 0) fullText += " ";
    const start = fullText.length;
    fullText += page;
    sourceRanges.push({ start, end: fullText.length, sourceIndex });
  });

  if (!fullText)
    return { fullText, pages: [], pageOffsets: [], sourceIndices: [] };

  const tokens = getStoryLineTokens(fullText, language);
  const wordEndOffsets = [];
  tokens.forEach((token) => {
    if (!/^\s+$/u.test(token.segment)) {
      wordEndOffsets.push(token.index + token.segment.length);
    }
  });
  if (!wordEndOffsets.length) {
    wordEndOffsets.push(fullText.length);
  } else if (wordEndOffsets[wordEndOffsets.length - 1] < fullText.length) {
    wordEndOffsets.push(fullText.length);
  }

  const pageRanges = [];
  const pushRange = (rawStart, rawEnd) => {
    let start = rawStart;
    let trimmedEnd = rawEnd;
    while (start < trimmedEnd && /\s/u.test(fullText[start])) start += 1;
    while (trimmedEnd > start && /\s/u.test(fullText[trimmedEnd - 1])) {
      trimmedEnd -= 1;
    }
    if (trimmedEnd <= start) return;
    const midpoint = start + (trimmedEnd - start) / 2;
    const source = sourceRanges.find(
      (range) => midpoint >= range.start && midpoint <= range.end,
    );
    pageRanges.push({
      text: fullText.slice(start, trimmedEnd),
      start,
      sourceIndex:
        source?.sourceIndex ??
        sourceRanges[sourceRanges.length - 1]?.sourceIndex ??
        0,
    });
  };

  if (typeof document !== "undefined" && document.body) {
    const measurer = document.createElement("p");
    const boxWidth = Math.max(120, Math.floor(contentWidth || 280) - 6);
    const safetyBuffer = language === "my" ? 16 : 12;
    const maxHeight = Math.max(
      48,
      Math.floor(contentHeight || 160) - safetyBuffer,
    );
    const fitsInBox = () =>
      Math.max(
        measurer.scrollHeight,
        Math.ceil(measurer.getBoundingClientRect().height),
      ) <= maxHeight;
    measurer.setAttribute("aria-hidden", "true");
    measurer.lang = language === "my" ? "my" : "en";
    measurer.style.position = "fixed";
    measurer.style.top = "-99999px";
    measurer.style.left = "-99999px";
    measurer.style.visibility = "hidden";
    measurer.style.pointerEvents = "none";
    measurer.style.boxSizing = "border-box";
    measurer.style.margin = "0";
    measurer.style.padding = "0";
    measurer.style.width = `${boxWidth}px`;
    measurer.style.fontSize = `${fontSizeRem}rem`;
    measurer.style.fontFamily = fontFamily || READER_FONT_FAMILIES.sans;
    measurer.style.lineHeight = String(
      getReaderLineHeight(language, viewportTier),
    );
    measurer.style.whiteSpace = "pre-line";
    measurer.style.overflowWrap = "break-word";
    measurer.style.wordBreak = "normal";
    document.body.appendChild(measurer);

    try {
      let startChar = 0;
      let startOffsetIdx = 0;
      const totalOffsets = wordEndOffsets.length;

      while (startChar < fullText.length && startOffsetIdx < totalOffsets) {
        while (startChar < fullText.length && /\s/u.test(fullText[startChar])) {
          startChar += 1;
        }
        if (startChar >= fullText.length) break;

        while (
          startOffsetIdx < totalOffsets &&
          wordEndOffsets[startOffsetIdx] <= startChar
        ) {
          startOffsetIdx += 1;
        }
        if (startOffsetIdx >= totalOffsets) break;

        // Fast path: check if the entire remaining story fits on this page.
        measurer.textContent = fullText.slice(startChar).trimEnd();
        if (fitsInBox()) {
          pushRange(startChar, fullText.length);
          break;
        }

        // Binary search for the exact last word offset that fits inside the real text box.
        let low = startOffsetIdx;
        let high = totalOffsets - 1;
        let bestIdx = startOffsetIdx;

        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const candidateEnd = wordEndOffsets[mid];
          measurer.textContent = fullText
            .slice(startChar, candidateEnd)
            .trimEnd();
          if (fitsInBox()) {
            bestIdx = mid;
            low = mid + 1;
          } else {
            high = mid - 1;
          }
        }

        const pageEnd = wordEndOffsets[bestIdx];
        pushRange(startChar, pageEnd);
        startChar = pageEnd;
        startOffsetIdx = bestIdx + 1;
      }
    } finally {
      measurer.remove();
    }
  } else {
    pushRange(0, fullText.length);
  }

  return {
    fullText,
    pages: pageRanges.map((range) => range.text),
    pageOffsets: pageRanges.map((range) => range.start),
    sourceIndices: pageRanges.map((range) => range.sourceIndex),
  };
}

function getInitialPaginationMetrics() {
  const initialBookSize = getInitialReaderBookSize();
  const viewportWidth = typeof window === "undefined" ? 360 : window.innerWidth;
  const tier = getReaderViewportTier(viewportWidth);
  const fallback = getFallbackTextBoxDimensions(
    initialBookSize.pageWidth,
    initialBookSize.pageHeight,
    tier,
  );
  return {
    width: fallback.width,
    height: fallback.height,
    compact: tier === "compact",
    tier,
  };
}

function getIsSinglePageLayout() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(SINGLE_PAGE_LAYOUT_QUERY).matches
  );
}

function getReaderBookSize(availableWidth, viewportHeight, singlePageLayout) {
  const design = singlePageLayout
    ? { pageWidth: 430, pageHeight: 540, maxPageWidth: 600, maxPageHeight: 540 }
    : {
        pageWidth: 620,
        pageHeight: 610,
        maxPageWidth: 650,
        maxPageHeight: 610,
      };
  const pageRatio = design.pageWidth / design.pageHeight;
  const maxPageHeight = Math.min(
    design.maxPageHeight,
    Math.max(420, Math.round(viewportHeight * 0.68)),
  );
  const widthLimit = singlePageLayout ? availableWidth : availableWidth / 2;
  const pageWidth = Math.floor(
    Math.max(
      180,
      Math.min(design.maxPageWidth, widthLimit, maxPageHeight * pageRatio),
    ),
  );
  const pageHeight =
    singlePageLayout && pageWidth < 380
      ? Math.round(Math.min(460, maxPageHeight, pageWidth * 1.5))
      : Math.round(pageWidth / pageRatio);

  return {
    pageWidth,
    pageHeight,
    width: pageWidth * (singlePageLayout ? 1 : 2),
    height: pageHeight,
  };
}

function getInitialReaderBookSize() {
  if (typeof window === "undefined") {
    return getReaderBookSize(260, 720, true);
  }
  const singlePage = getIsSinglePageLayout();
  const horizontalMargin = singlePage
    ? window.innerWidth <= 560
      ? 124
      : 156
    : 48;
  return getReaderBookSize(
    Math.max(180, window.innerWidth - horizontalMargin),
    window.innerHeight,
    singlePage,
  );
}

function createDisplayTimingSegments(storyText, timingSegments, isBurmese) {
  const individualSegments = timingSegments.map((segment, index) => ({
    ...segment,
    seekSegment: segment,
    firstTimingIndex: index,
    lastTimingIndex: index,
  }));

  if (
    !isBurmese ||
    !timingSegments.length ||
    typeof Intl.Segmenter !== "function"
  ) {
    return individualSegments;
  }

  const words = Array.from(
    new Intl.Segmenter("my", { granularity: "word" }).segment(storyText),
  ).filter((part) => part.isWordLike);
  if (!words.length) return individualSegments;

  let timingCursor = 0;
  return words
    .map((word) => {
      const textStart = word.index;
      const textEnd = textStart + word.segment.length;
      while (
        timingCursor < timingSegments.length &&
        timingSegments[timingCursor].textEnd <= textStart
      ) {
        timingCursor += 1;
      }

      const firstTimingIndex = timingCursor;
      let lastTimingIndex = firstTimingIndex - 1;
      while (
        lastTimingIndex + 1 < timingSegments.length &&
        timingSegments[lastTimingIndex + 1].textStart < textEnd
      ) {
        lastTimingIndex += 1;
      }
      if (lastTimingIndex < firstTimingIndex) return null;

      const firstTimingSegment = timingSegments[firstTimingIndex];
      const lastTimingSegment = timingSegments[lastTimingIndex];
      return {
        text: word.segment,
        textStart,
        textEnd,
        start: firstTimingSegment.start,
        end: lastTimingSegment.end,
        seekSegment: firstTimingSegment,
        firstTimingIndex,
        lastTimingIndex,
      };
    })
    .filter(Boolean);
}

const TimedStorySegment = memo(function TimedStorySegment({
  segment,
  segmentIndex,
  pageIndex,
  text,
  onSeek,
  seekLabel,
  isBurmese,
}) {
  const seek = (event) => {
    if (event.detail > 0) event.currentTarget.blur();
    onSeek(segment, pageIndex);
  };
  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      onSeek(segment, pageIndex);
    }
  };
  const wordSpacing = isBurmese
    ? "-mx-[0.08em] px-[0.08em] py-[0.1em] rounded-[0.22em]"
    : "-mx-[0.14em] px-[0.14em] rounded-[0.16em]";

  return (
    <span
      role="button"
      tabIndex={0}
      className="inline cursor-pointer rounded-[0.15em] bg-transparent p-0 text-inherit underline decoration-transparent underline-offset-2 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      data-reader-timing-segment={segmentIndex}
      aria-label={`${seekLabel}: ${text}`}
      onClick={seek}
      onKeyDown={handleKeyDown}
    >
      <mark
        data-reader-timing-mark="true"
        data-reader-timing-lang={isBurmese ? "my" : "en"}
        className={`${wordSpacing} [box-decoration-break:clone] [-webkit-box-decoration-break:clone] transition-colors duration-[120ms] ease-out motion-reduce:transition-none bg-transparent text-inherit`}
      >
        {text}
      </mark>
    </span>
  );
});

function renderTimedStoryPage(
  pageText,
  pageStart,
  segments,
  onSeek,
  seekLabel,
  pageIndex,
  isBurmese,
) {
  const pageEnd = pageStart + pageText.length;
  const fragments = [];
  let cursor = 0;

  segments.forEach((segment, segmentIndex) => {
    if (segment.textEnd <= pageStart || segment.textStart >= pageEnd) return;

    const localStart = Math.max(segment.textStart, pageStart) - pageStart;
    const localEnd = Math.min(segment.textEnd, pageEnd) - pageStart;
    if (localStart < cursor) return;
    if (localStart > cursor) fragments.push(pageText.slice(cursor, localStart));

    const text = pageText.slice(localStart, localEnd);
    fragments.push(
      <TimedStorySegment
        key={`segment-${segmentIndex}-${pageIndex}`}
        segment={segment.seekSegment || segment}
        segmentIndex={segmentIndex}
        pageIndex={pageIndex}
        text={text}
        onSeek={onSeek}
        seekLabel={seekLabel}
        isBurmese={isBurmese}
      />,
    );
    cursor = localEnd;
  });

  if (cursor < pageText.length) fragments.push(pageText.slice(cursor));
  return fragments.length ? fragments : pageText;
}

export default function ReaderPage({
  story,
  mode,
  language,
  text,
  theme,
  readerFont: controlledReaderFont,
  onReaderFontChange,
  onThemeChange,
  onStartQuiz,
  onOpenGarden,
  onBack,
  suspendAudio = false,
}) {
  const storyLanguage = story.contentLanguage || language;
  const sourcePages = useMemo(
    () => getStoryPages(story, storyLanguage),
    [story, storyLanguage],
  );
  const audioLanguage = story.userCreated
    ? story.language || storyLanguage
    : storyLanguage;
  const storyQuizQuestions = useMemo(
    () => getStoryChallenge(story.id),
    [story.id],
  );
  const hasStoryQuiz =
    Array.isArray(storyQuizQuestions) &&
    storyQuizQuestions.length > 0 &&
    typeof onStartQuiz === "function";
  const [paginationMetrics, setPaginationMetrics] = useState(
    getInitialPaginationMetrics,
  );
  const [isSinglePageLayout, setIsSinglePageLayout] = useState(
    getIsSinglePageLayout,
  );
  const [localReaderFont, setLocalReaderFont] = useState(readSavedReaderFont);
  const readerFont =
    controlledReaderFont === "serif" || controlledReaderFont === "sans"
      ? controlledReaderFont
      : localReaderFont;
  const setReaderFont = useCallback(
    (nextFont) => {
      const normalized = nextFont === "serif" ? "serif" : "sans";
      setLocalReaderFont(normalized);
      onReaderFontChange?.(normalized);
    },
    [onReaderFontChange],
  );
  const [textSize, setTextSize] = useState(DEFAULT_TEXT_SIZE);
  const effectiveTextSize = getEffectiveTextSize(
    textSize,
    paginationMetrics.tier,
  );
  const [fontsVersion, setFontsVersion] = useState(0);
  const activeFontFamily =
    READER_FONT_FAMILIES[readerFont] || READER_FONT_FAMILIES.sans;
  const pagination = useMemo(
    () =>
      paginateStoryPages(
        sourcePages,
        paginationMetrics.width,
        paginationMetrics.height,
        audioLanguage,
        activeFontFamily,
        effectiveTextSize,
        paginationMetrics.tier,
        story.preserveLineBreaks,
      ),
    [
      activeFontFamily,
      audioLanguage,
      effectiveTextSize,
      fontsVersion,
      paginationMetrics.height,
      paginationMetrics.tier,
      paginationMetrics.width,
      story.preserveLineBreaks,
      sourcePages,
    ],
  );
  const {
    fullText: fullStoryText,
    pages,
    pageOffsets,
    sourceIndices,
  } = pagination;
  const totalPages = pages.length;
  const pageSourceIndices = sourceIndices;
  const scrollScenes = useMemo(() => {
    const scenes = [];
    let cursor = 0;

    sourcePages.forEach((rawPage, sourceIndex) => {
      const normalized = normalizeStoryText(rawPage, story.preserveLineBreaks);
      if (!normalized) return;
      if (cursor > 0) cursor += 1;
      const startOffset = cursor;
      const endOffset = cursor + normalized.length;
      cursor = endOffset;

      const image = getStoryPageImage(story, sourceIndex, storyLanguage);
      const previous = scenes[scenes.length - 1];
      if (previous && previous.image === image) {
        previous.paragraphs.push(normalized);
        previous.endOffset = endOffset;
      } else {
        scenes.push({
          id: `${story.id}-scene-${scenes.length}`,
          image,
          paragraphs: [normalized],
          startOffset,
          endOffset,
          sourceIndex,
        });
      }
    });

    return scenes.map((scene) => {
      let pageIndex = 0;
      for (let index = pageOffsets.length - 1; index >= 0; index -= 1) {
        if (pageOffsets[index] <= scene.startOffset) {
          pageIndex = index;
          break;
        }
      }
      return { ...scene, pageIndex };
    });
  }, [pageOffsets, sourcePages, story, storyLanguage]);
  const totalScrollScenes = scrollScenes.length;
  const recordedAudio = story.audioFiles?.[audioLanguage];
  const hasRecordedAudio =
    story.audioEnabled !== false && Boolean(recordedAudio);
  const timingUrl = story.timingFiles?.[audioLanguage];
  const [currentPage, setCurrentPage] = useState(0);
  const [activeScrollScene, setActiveScrollScene] = useState(0);
  const [pageJumpValue, setPageJumpValue] = useState("1");
  const [completed, setCompleted] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showLearningRewardModal, setShowLearningRewardModal] = useState(false);
  const [learningOutcome, setLearningOutcome] = useState(null);
  const [savingFinish, setSavingFinish] = useState(false);
  const { completedLearningCount, completedStoryReads, completedStoryQuizzes } =
    useGardenSummary();
  const storyReadDone = completed || completedStoryReads.includes(story.id);
  const storyReadRewarded = completedStoryReads.includes(story.id);
  const storyQuizRewarded = completedStoryQuizzes.includes(story.id);
  const [activeMode, setActiveMode] = useState(mode);
  const [audioToggleRequest, setAudioToggleRequest] = useState(0);
  const [preferredLayoutMode, setPreferredLayoutMode] = useState("pages");
  const layoutMode = activeMode === "readAlong" ? "pages" : preferredLayoutMode;
  const [controlsCollapsed, setControlsCollapsed] = useState(true);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [loadedProgressKey, setLoadedProgressKey] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [timingSegments, setTimingSegments] = useState([]);
  const [timingStatus, setTimingStatus] = useState("missing");
  const [seekRequest, setSeekRequest] = useState(null);
  const [audioPosition, setAudioPosition] = useState(0);
  const [flipBookState, setFlipBookState] = useState("read");
  const [pageFlipSoundEnabled, setPageFlipSoundEnabled] = useState(
    readPageFlipSoundEnabled,
  );
  const [bookSize, setBookSize] = useState(getInitialReaderBookSize);
  const bookRef = useRef(null);
  const flipBookRef = useRef(null);
  const controlsRef = useRef(null);
  const controlsButtonRef = useRef(null);
  const pageFlipSoundEnabledRef = useRef(pageFlipSoundEnabled);
  pageFlipSoundEnabledRef.current = pageFlipSoundEnabled;
  const suspendAudioRef = useRef(suspendAudio);
  suspendAudioRef.current = suspendAudio;
  const prevFlipBookStateRef = useRef("read");
  const triggerPageFlipSound = useCallback(() => {
    if (!pageFlipSoundEnabledRef.current || suspendAudioRef.current) return;
    playPageFlipSound();
  }, []);
  const pageFlipResizeTimeoutRef = useRef(0);
  const textWidthResizeTimeoutRef = useRef(0);
  const hasMeasuredTextWidthRef = useRef(false);
  const pageElementsRef = useRef([]);
  const lastSegmentRef = useRef(-1);
  const programmaticFlipTargetRef = useRef(null);
  const paginationAnchorRef = useRef(null);
  const latestPaginationRef = useRef({
    pages,
    pageOffsets,
    pageSourceIndices,
    totalPages,
  });
  latestPaginationRef.current = {
    pages,
    pageOffsets,
    pageSourceIndices,
    totalPages,
  };
  const overflowAdjustRef = useRef({ key: "", count: 0 });
  const savingFinishRef = useRef(false);
  const autoRewardOutcomeRef = useRef(null);
  const displayTimingSegments = useMemo(
    () =>
      createDisplayTimingSegments(
        fullStoryText,
        timingSegments,
        audioLanguage === "my",
      ),
    [audioLanguage, fullStoryText, timingSegments],
  );
  const pageTimingSegments =
    activeMode === "readAlong" && recordedAudio
      ? displayTimingSegments
      : EMPTY_TIMING_SEGMENTS;
  const displayTimingSegmentsRef = useRef(displayTimingSegments);
  displayTimingSegmentsRef.current = displayTimingSegments;
  const activeTimedMarksRef = useRef([]);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const updateActiveTimedHighlight = useCallback((timingIndex) => {
    activeTimedMarksRef.current.forEach((mark) => {
      mark.style.removeProperty("background-color");
      mark.style.removeProperty("background-image");
      mark.style.removeProperty("background-repeat");
      mark.style.removeProperty("background-size");
      mark.style.removeProperty("color");
    });
    activeTimedMarksRef.current = [];

    if (timingIndex < 0) return;
    const displayIndex = displayTimingSegmentsRef.current.findIndex(
      (segment) =>
        segment.firstTimingIndex <= timingIndex &&
        segment.lastTimingIndex >= timingIndex,
    );
    if (displayIndex < 0) return;

    const selector = `[data-reader-timing-segment="${displayIndex}"] [data-reader-timing-mark]`;
    const marks = Array.from(bookRef.current?.querySelectorAll(selector) || []);
    const isDark = themeRef.current === "dark";
    const highlightColor = isDark ? "#f2cf5e" : "#f4d574";
    const highlightInk = isDark ? "#202819" : "#27311f";
    marks.forEach((mark) => {
      if (mark.dataset.readerTimingLang === "my") {
        mark.style.backgroundColor = highlightColor;
        mark.style.removeProperty("background-image");
        mark.style.removeProperty("background-repeat");
        mark.style.removeProperty("background-size");
      } else {
        mark.style.backgroundColor = "transparent";
        mark.style.backgroundImage = `linear-gradient(to bottom, transparent 0.1em, ${highlightColor} 0.1em calc(100% - 0.1em), transparent calc(100% - 0.1em))`;
        mark.style.backgroundRepeat = "no-repeat";
        mark.style.backgroundSize = "100% 100%";
      }
      mark.style.color = highlightInk;
    });
    activeTimedMarksRef.current = marks;
  }, []);
  const progressKey = `${story.id}:${audioLanguage}`;
  const pageBookLayoutClasses =
    layoutMode === "pages" ? (isSinglePageLayout ? "grid-rows-1" : "") : "";
  const flipBookMinWidth = isSinglePageLayout
    ? Math.max(150, Math.floor(bookSize.pageWidth / 2) + 1)
    : Math.max(150, Math.min(360, Math.floor(bookSize.pageWidth) - 1));

  useLayoutEffect(() => {
    const singlePageLayoutQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia(SINGLE_PAGE_LAYOUT_QUERY)
        : null;

    const updateTextWidth = () => {
      const singlePageLayout =
        singlePageLayoutQuery?.matches ?? getIsSinglePageLayout();
      setIsSinglePageLayout((current) =>
        current === singlePageLayout ? current : singlePageLayout,
      );
      const book = bookRef.current;
      const stage = book?.parentElement;
      if (!book || !stage) return;
      const stageStyle = window.getComputedStyle(stage);
      const horizontalStagePadding =
        Number.parseFloat(stageStyle.paddingLeft) +
        Number.parseFloat(stageStyle.paddingRight);
      const availableWidth = Math.max(
        180,
        stage.clientWidth - horizontalStagePadding,
      );
      const measuredBookSize = getReaderBookSize(
        availableWidth,
        window.innerHeight,
        singlePageLayout,
      );
      const pageFlip = flipBookRef.current?.pageFlip?.();
      setBookSize((size) =>
        size.width === measuredBookSize.width &&
        size.height === measuredBookSize.height &&
        size.pageWidth === measuredBookSize.pageWidth
          ? size
          : measuredBookSize,
      );
      const tier = getReaderViewportTier(window.innerWidth);
      const fallbackBox = getFallbackTextBoxDimensions(
        measuredBookSize.pageWidth,
        measuredBookSize.pageHeight,
        tier,
      );
      const nextMetrics = {
        width: fallbackBox.width,
        height: fallbackBox.height,
        compact: tier === "compact",
        tier,
      };
      const applyMetrics = () => {
        setPaginationMetrics((current) =>
          Math.abs(current.width - nextMetrics.width) < 2 &&
          Math.abs(current.height - nextMetrics.height) < 2 &&
          current.tier === nextMetrics.tier
            ? current
            : nextMetrics,
        );
      };
      if (!hasMeasuredTextWidthRef.current || !pageFlip) {
        hasMeasuredTextWidthRef.current = true;
        window.clearTimeout(textWidthResizeTimeoutRef.current);
        applyMetrics();
      } else {
        window.clearTimeout(textWidthResizeTimeoutRef.current);
        textWidthResizeTimeoutRef.current = window.setTimeout(
          applyMetrics,
          160,
        );
      }

      const desiredMinWidth = singlePageLayout
        ? Math.max(150, Math.floor(measuredBookSize.pageWidth / 2) + 1)
        : Math.max(150, Math.min(360, measuredBookSize.pageWidth - 1));
      if (pageFlip) {
        const minimumBookHeight = Math.min(420, measuredBookSize.height);
        const desiredSettings = {
          width: singlePageLayout ? measuredBookSize.pageWidth : 620,
          height: singlePageLayout ? measuredBookSize.height : 610,
          minWidth: desiredMinWidth,
          maxWidth: singlePageLayout ? 600 : 650,
          minHeight: minimumBookHeight,
          maxHeight: measuredBookSize.height,
        };
        const settings = pageFlip.getSettings();
        const settingsChanged = Object.entries(desiredSettings).some(
          ([key, value]) => settings[key] !== value,
        );
        Object.assign(settings, desiredSettings);

        // PageFlip sets these constraints only during initialization. Keep its
        // root aligned with the live settings when the viewport crosses a
        // single-page/spread breakpoint.
        const flipBookRoot = pageFlip.getUI()?.getWrapper()?.parentElement;
        if (flipBookRoot) {
          flipBookRoot.style.minWidth = `${desiredMinWidth}px`;
          flipBookRoot.style.maxWidth = `${desiredSettings.maxWidth * 2}px`;
          flipBookRoot.style.minHeight = `${minimumBookHeight}px`;
        }

        const currentBounds = pageFlip.getBoundsRect();
        const dimensionsChanged =
          currentBounds &&
          (Math.abs(currentBounds.pageWidth - measuredBookSize.pageWidth) > 1 ||
            Math.abs(currentBounds.height - measuredBookSize.height) > 1);
        if (settingsChanged || dimensionsChanged) {
          window.clearTimeout(pageFlipResizeTimeoutRef.current);
          pageFlipResizeTimeoutRef.current = window.setTimeout(() => {
            flipBookRef.current?.pageFlip?.()?.update();
          }, 100);
        }
      }
    };

    const book = bookRef.current;
    const stage = book?.parentElement;
    const resizeObserver =
      stage && typeof ResizeObserver === "function"
        ? new ResizeObserver(updateTextWidth)
        : null;
    if (resizeObserver) resizeObserver.observe(stage);
    window.addEventListener("resize", updateTextWidth);
    if (singlePageLayoutQuery?.addEventListener) {
      singlePageLayoutQuery.addEventListener("change", updateTextWidth);
    } else {
      singlePageLayoutQuery?.addListener?.(updateTextWidth);
    }
    updateTextWidth();

    return () => {
      resizeObserver?.disconnect();
      window.clearTimeout(pageFlipResizeTimeoutRef.current);
      window.clearTimeout(textWidthResizeTimeoutRef.current);
      window.removeEventListener("resize", updateTextWidth);
      if (singlePageLayoutQuery?.removeEventListener) {
        singlePageLayoutQuery.removeEventListener("change", updateTextWidth);
      } else {
        singlePageLayoutQuery?.removeListener?.(updateTextWidth);
      }
    };
  }, [
    isSinglePageLayout,
    layoutMode,
    loadedProgressKey,
    progressLoaded,
    story.id,
  ]);

  const syncLiveTextBox = useCallback(() => {
    const book = bookRef.current;
    if (!book || !progressLoaded || layoutMode !== "pages") return;

    const textBoxes = Array.from(
      book.querySelectorAll('[data-reader-text-box="true"]'),
    );
    let measuredWidth = 0;
    let measuredHeight = 0;
    let maxOverflow = 0;

    for (const el of textBoxes) {
      const pageEl = el.closest('[data-reader-page="true"]');
      if (!pageEl) continue;
      const pageRect = pageEl.getBoundingClientRect();
      if (
        pageRect.height <= 0 ||
        Math.abs(pageRect.height - bookSize.height) > 6
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width > 100 && rect.height > 48) {
        if (!measuredWidth || rect.height < measuredHeight) {
          measuredWidth = Math.floor(rect.width);
          measuredHeight = Math.floor(rect.height);
        }
        const overflow = el.scrollHeight - el.clientHeight;
        if (overflow > maxOverflow) {
          maxOverflow = overflow;
        }
      }
    }

    if (!measuredWidth || !measuredHeight) return;
    const tier = getReaderViewportTier(window.innerWidth);
    const isCompact = tier === "compact";
    const adjustKey = `${story.id}:${storyLanguage}:${effectiveTextSize}:${readerFont}:${bookSize.pageWidth}:${bookSize.height}`;
    if (overflowAdjustRef.current.key !== adjustKey) {
      overflowAdjustRef.current = { key: adjustKey, count: 0 };
    }

    if (maxOverflow > 1 && overflowAdjustRef.current.count < 3) {
      overflowAdjustRef.current.count += 1;
      setPaginationMetrics((current) => {
        const baseHeight = Math.min(current.height, measuredHeight);
        const tightenedHeight = Math.max(
          48,
          Math.floor(baseHeight - Math.ceil(maxOverflow) - 6),
        );
        return {
          width: Math.min(current.width, measuredWidth),
          height: tightenedHeight,
          compact: isCompact,
          tier,
        };
      });
      return;
    }

    if (overflowAdjustRef.current.count === 0) {
      setPaginationMetrics((current) =>
        Math.abs(current.width - measuredWidth) < 2 &&
        Math.abs(current.height - measuredHeight) < 2 &&
        current.tier === tier
          ? current
          : {
              width: measuredWidth,
              height: measuredHeight,
              compact: isCompact,
              tier,
            },
      );
    }
  }, [
    bookSize.height,
    bookSize.pageWidth,
    effectiveTextSize,
    layoutMode,
    progressLoaded,
    readerFont,
    story.id,
    storyLanguage,
  ]);

  // Sync pagination box directly to the live rendered <p> dimensions after book layout commits in Page mode.
  useLayoutEffect(() => {
    if (!progressLoaded || layoutMode !== "pages") return undefined;
    let innerFrame = 0;
    const frame = window.requestAnimationFrame(() => {
      syncLiveTextBox();
      innerFrame = window.requestAnimationFrame(syncLiveTextBox);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(innerFrame);
    };
  }, [
    bookSize.height,
    bookSize.pageWidth,
    effectiveTextSize,
    isSinglePageLayout,
    layoutMode,
    loadedProgressKey,
    pages.length,
    progressLoaded,
    readerFont,
    story.id,
    storyLanguage,
    syncLiveTextBox,
  ]);

  useLayoutEffect(() => {
    const modelKey = `${story.id}:${storyLanguage}`;
    const previous = paginationAnchorRef.current;
    if (
      previous?.modelKey === modelKey &&
      (previous.width !== paginationMetrics.width ||
        previous.height !== paginationMetrics.height ||
        previous.textSize !== effectiveTextSize ||
        previous.font !== readerFont)
    ) {
      const previousOffset = previous.offsets[previous.currentPage] || 0;
      let matchingPage = pages.findIndex(
        (page, index) =>
          previousOffset >= pageOffsets[index] &&
          previousOffset < pageOffsets[index] + page.length,
      );
      if (matchingPage < 0 && pages.length > 0) {
        for (let index = pageOffsets.length - 1; index >= 0; index -= 1) {
          if (previousOffset >= pageOffsets[index]) {
            matchingPage = index;
            break;
          }
        }
      }
      const nextPage =
        matchingPage >= 0
          ? matchingPage
          : Math.min(currentPage, Math.max(pages.length - 1, 0));
      if (nextPage !== currentPage) {
        setCurrentPage(nextPage);
      }
    }

    paginationAnchorRef.current = {
      modelKey,
      width: paginationMetrics.width,
      height: paginationMetrics.height,
      textSize: effectiveTextSize,
      font: readerFont,
      offsets: pageOffsets,
      currentPage,
    };
  }, [
    currentPage,
    effectiveTextSize,
    pageOffsets,
    pages,
    paginationMetrics.height,
    paginationMetrics.width,
    readerFont,
    story.id,
    storyLanguage,
  ]);

  useEffect(() => {
    if (layoutMode !== "pages") return;
    const pageFlip = flipBookRef.current?.pageFlip?.();
    if (!pageFlip) return;
    const liveState = pageFlip.getState?.();
    if (
      liveState === "flipping" ||
      liveState === "user_fold" ||
      flipBookState === "flipping" ||
      flipBookState === "user_fold"
    ) {
      return;
    }
    const targetPage = isSinglePageLayout
      ? currentPage
      : Math.floor(currentPage / 2) * 2;
    if (pageFlip.getCurrentPageIndex() !== targetPage) {
      programmaticFlipTargetRef.current = targetPage;
      pageFlip.turnToPage(targetPage);
    }
  }, [
    currentPage,
    flipBookState,
    isSinglePageLayout,
    layoutMode,
    pages.length,
  ]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    lastSegmentRef.current = -1;
    updateActiveTimedHighlight(-1);
    setTimingSegments([]);
    setSeekRequest(null);

    if (!timingUrl || !timingUrl.startsWith("/")) {
      setTimingStatus(timingUrl ? "error" : "missing");
      return () => {
        active = false;
        controller.abort();
      };
    }

    setTimingStatus("loading");
    fetch(timingUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Story timing could not be loaded.");
        return response.json();
      })
      .then((timingData) => {
        const mappedSegments = mapTimingSegmentsToText(
          fullStoryText,
          timingData,
        );
        if (!active) return;
        setTimingSegments(mappedSegments);
        setTimingStatus(mappedSegments.length ? "ready" : "missing");
      })
      .catch((error) => {
        if (!active || error.name === "AbortError") return;
        setTimingStatus("error");
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [fullStoryText, story.id, timingUrl, updateActiveTimedHighlight]);

  useEffect(() => {
    let active = true;
    setProgressLoaded(false);
    setStorageError(false);

    getReadingProgress(story.id)
      .then((record) => {
        if (!active) return;
        const {
          pages: currentPages,
          pageOffsets: currentPageOffsets,
          pageSourceIndices: currentPageSourceIndices,
          totalPages: currentTotalPages,
        } = latestPaginationRef.current;
        const rawSavedPage = record?.lastPosition ?? record?.pageIndex;
        const savedPage =
          Number.isInteger(rawSavedPage) && rawSavedPage >= 0
            ? rawSavedPage
            : 0;
        const savedSourcePage = Number.isInteger(record?.sourcePageIndex)
          ? record.sourcePageIndex
          : savedPage;
        const rawTextOffset = record?.lastTextOffset ?? record?.textOffset;
        const savedOffsetPage = Number.isInteger(rawTextOffset)
          ? currentPageOffsets.findIndex(
              (pageStart, index) =>
                rawTextOffset >= pageStart &&
                rawTextOffset < pageStart + (currentPages[index]?.length ?? 0),
            )
          : -1;
        const savedIndexPage =
          record?.totalPages === currentTotalPages &&
          savedPage >= 0 &&
          savedPage < currentTotalPages &&
          currentPageSourceIndices[savedPage] === savedSourcePage
            ? savedPage
            : -1;
        const sourcePageMatch = currentPageSourceIndices.findIndex(
          (sourceIndex) => sourceIndex === savedSourcePage,
        );
        let restoredPage = Math.min(
          Math.max(savedPage, 0),
          Math.max(currentTotalPages - 1, 0),
        );
        if (sourcePageMatch >= 0) restoredPage = sourcePageMatch;
        if (savedIndexPage >= 0) restoredPage = savedIndexPage;
        if (savedOffsetPage >= 0) restoredPage = savedOffsetPage;
        if (
          record?.completed &&
          !Number.isInteger(record?.lastTextOffset) &&
          Number.isInteger(record?.totalPages) &&
          savedPage >= record.totalPages - 1
        ) {
          restoredPage = Math.max(currentTotalPages - 1, 0);
        }
        const restoredCompleted = Boolean(record?.completed);
        setShowCompletionModal(false);
        setCurrentPage(restoredPage);
        setCompleted(restoredCompleted);
        setAudioPosition(
          record?.audioLanguage === audioLanguage &&
            Number.isFinite(record?.audioPosition)
            ? record.audioPosition
            : 0,
        );
        setLoadedProgressKey(progressKey);
        setProgressLoaded(true);
      })
      .catch(() => {
        if (!active) return;
        setStorageError(true);
        setAudioPosition(0);
        setLoadedProgressKey(progressKey);
        setProgressLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [audioLanguage, progressKey, story.id]);

  useEffect(() => {
    autoRewardOutcomeRef.current = null;
    setLearningOutcome(null);
    setShowCompletionModal(false);
    setShowLearningRewardModal(false);
  }, [story.id]);

  useEffect(() => {
    setActiveMode(mode);
  }, [mode, story.id]);

  useEffect(() => {
    if (activeMode !== "readAlong") return;
    const activeEl = document.activeElement;
    if (activeEl instanceof HTMLElement && activeEl !== document.body) {
      const tag = activeEl.tagName;
      if (
        tag === "BUTTON" ||
        tag === "A" ||
        activeEl.getAttribute("role") === "button"
      ) {
        activeEl.blur();
      }
    }
  }, [activeMode, progressLoaded, story.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem(READER_FONT_KEY, readerFont);
    } catch {
      // Font choice still applies for the current session if storage is unavailable.
    }
  }, [readerFont]);

  useEffect(() => {
    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsVersion((version) => version + 1);
      });
    }
    return () => {
      active = false;
    };
  }, [readerFont, storyLanguage]);

  useEffect(() => {
    setPageJumpValue(String(currentPage + 1));
  }, [currentPage]);

  useEffect(() => {
    if (controlsCollapsed) return undefined;
    const closeOnOutsidePress = (event) => {
      if (!controlsRef.current?.contains(event.target)) {
        setControlsCollapsed(true);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setControlsCollapsed(true);
      controlsButtonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [controlsCollapsed]);

  useEffect(() => {
    if (!showCompletionModal) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setShowCompletionModal(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showCompletionModal]);

  const handleFinishStory = useCallback(async () => {
    if (savingFinishRef.current) return;
    savingFinishRef.current = true;
    setSavingFinish(true);
    setCurrentPage(Math.max(totalPages - 1, 0));
    setCompleted(true);

    try {
      const pendingAutoOutcome = autoRewardOutcomeRef.current;
      autoRewardOutcomeRef.current = null;
      const outcome = pendingAutoOutcome
        ? pendingAutoOutcome
        : !story.userCreated
          ? await recordStoryReadCompleted(story.id).catch(() => null)
          : null;
      setLearningOutcome(outcome);

      if (outcome?.newlyUnlocked && outcome?.reward) {
        setShowCompletionModal(false);
        setShowLearningRewardModal(true);
      } else {
        setShowCompletionModal(true);
      }
    } finally {
      savingFinishRef.current = false;
      setSavingFinish(false);
    }
  }, [story.id, story.userCreated, totalPages]);

  const updatePageFromScroll = useCallback(() => {
    if (layoutMode !== "scroll" || !totalScrollScenes) return;
    const marker = window.innerHeight * 0.38;
    let visibleScene = totalScrollScenes - 1;
    for (let index = 0; index < totalScrollScenes; index += 1) {
      const sceneElement = pageElementsRef.current[index];
      if (
        sceneElement &&
        sceneElement.getBoundingClientRect().bottom > marker
      ) {
        visibleScene = index;
        break;
      }
    }
    const lastSceneElement = pageElementsRef.current[totalScrollScenes - 1];
    const reachedBottom =
      lastSceneElement &&
      lastSceneElement.getBoundingClientRect().bottom <=
        window.innerHeight + 48;
    if (reachedBottom) {
      visibleScene = totalScrollScenes - 1;
    }

    setActiveScrollScene((scene) =>
      scene === visibleScene ? scene : visibleScene,
    );
    const mappedPage =
      visibleScene === totalScrollScenes - 1
        ? Math.max(totalPages - 1, 0)
        : (scrollScenes[visibleScene]?.pageIndex ?? 0);
    setCurrentPage((page) => (page === mappedPage ? page : mappedPage));
  }, [layoutMode, scrollScenes, totalPages, totalScrollScenes]);

  useEffect(() => {
    if (layoutMode !== "scroll") return undefined;
    const scheduleUpdate = () =>
      window.requestAnimationFrame(updatePageFromScroll);
    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [layoutMode, updatePageFromScroll]);

  useEffect(() => {
    if (layoutMode !== "scroll" || !totalScrollScenes) return undefined;
    const currentOffset = pageOffsets[currentPage] ?? 0;
    let targetScene = 0;
    for (let index = scrollScenes.length - 1; index >= 0; index -= 1) {
      if (currentOffset >= scrollScenes[index].startOffset) {
        targetScene = index;
        break;
      }
    }
    setActiveScrollScene(targetScene);
    const frame = window.requestAnimationFrame(() => {
      pageElementsRef.current[targetScene]?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [layoutMode]);

  const effectiveLastPosition =
    layoutMode === "pages" && !isSinglePageLayout
      ? Math.min(
          Math.floor(currentPage / 2) * 2 + 1,
          Math.max(totalPages - 1, 0),
        )
      : Math.min(Math.max(currentPage, 0), Math.max(totalPages - 1, 0));

  const hasReachedEnd =
    progressLoaded &&
    loadedProgressKey === progressKey &&
    totalPages > 0 &&
    ((layoutMode === "pages" && effectiveLastPosition >= totalPages - 1) ||
      (layoutMode === "scroll" &&
        totalScrollScenes > 0 &&
        activeScrollScene >= totalScrollScenes - 1));

  useEffect(() => {
    if (!hasReachedEnd) return;
    if (!completed) {
      setCompleted(true);
    }
    if (!story.userCreated && !completedStoryReads.includes(story.id)) {
      recordStoryReadCompleted(story.id)
        .then((outcome) => {
          if (outcome?.newlyUnlocked && outcome?.reward) {
            autoRewardOutcomeRef.current = outcome;
          }
        })
        .catch(() => {});
    }
  }, [
    completed,
    completedStoryReads,
    hasReachedEnd,
    story.id,
    story.userCreated,
  ]);

  useEffect(() => {
    if (
      !progressLoaded ||
      loadedProgressKey !== progressKey ||
      totalPages === 0
    )
      return undefined;
    let active = true;
    const isCompleted = completed || hasReachedEnd;
    const record = {
      storyId: story.id,
      lastPosition: isCompleted ? totalPages - 1 : effectiveLastPosition,
      lastTextOffset: pageOffsets[currentPage] ?? 0,
      sourcePageIndex: pageSourceIndices[currentPage] ?? currentPage,
      completed: isCompleted,
      totalPages,
      audioPosition: recordedAudio ? audioPosition : undefined,
      audioLanguage: recordedAudio ? audioLanguage : undefined,
      lastOpenedAt: new Date().toISOString(),
    };

    saveReadingProgress(record)
      .then(() => {
        if (active) setStorageError(false);
      })
      .catch(() => {
        if (active) setStorageError(true);
      });

    return () => {
      active = false;
    };
  }, [
    audioLanguage,
    audioPosition,
    completed,
    currentPage,
    effectiveLastPosition,
    hasReachedEnd,
    loadedProgressKey,
    pageOffsets,
    progressKey,
    progressLoaded,
    pageSourceIndices,
    recordedAudio,
    story.id,
    totalPages,
  ]);

  const goToScrollScene = (nextScene) => {
    if (!totalScrollScenes) return;
    const boundedScene = Math.min(
      Math.max(nextScene, 0),
      totalScrollScenes - 1,
    );
    setActiveScrollScene(boundedScene);
    const mappedPage =
      boundedScene === totalScrollScenes - 1
        ? Math.max(totalPages - 1, 0)
        : (scrollScenes[boundedScene]?.pageIndex ?? 0);
    setCurrentPage(mappedPage);
    window.requestAnimationFrame(() =>
      pageElementsRef.current[boundedScene]?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      }),
    );
  };

  const goToPage = (nextPage) => {
    const boundedPage = Math.min(
      Math.max(nextPage, 0),
      Math.max(totalPages - 1, 0),
    );
    setCurrentPage(boundedPage);
  };

  const readerInteractionRef = useRef({
    activeMode,
    layoutMode,
    recordedAudio,
    timingSegments,
  });
  readerInteractionRef.current = {
    activeMode,
    layoutMode,
    recordedAudio,
    timingSegments,
  };

  const findFirstTimingForPage = useCallback((targetPageIndex) => {
    const {
      pages: currentPages,
      pageOffsets: currentPageOffsets,
      totalPages: currentTotalPages,
    } = latestPaginationRef.current;
    const segments = readerInteractionRef.current.timingSegments;
    if (!segments.length || !currentTotalPages) return null;

    const bounded = Math.min(
      Math.max(targetPageIndex, 0),
      currentTotalPages - 1,
    );
    const pageStart = currentPageOffsets[bounded] ?? 0;
    const pageEnd = pageStart + (currentPages[bounded]?.length ?? 0);

    const insideIndex = segments.findIndex(
      (segment) =>
        segment.textStart >= pageStart && segment.textStart < pageEnd,
    );
    if (insideIndex >= 0) {
      return { segment: segments[insideIndex], segmentIndex: insideIndex };
    }
    const overlappingIndex = segments.findIndex(
      (segment) => segment.textEnd > pageStart && segment.textStart < pageEnd,
    );
    if (overlappingIndex >= 0) {
      return {
        segment: segments[overlappingIndex],
        segmentIndex: overlappingIndex,
      };
    }
    return null;
  }, []);

  const syncAudioToPage = useCallback(
    (targetPageIndex, options = {}) => {
      const match = findFirstTimingForPage(targetPageIndex);
      if (!match) return;
      lastSegmentRef.current = match.segmentIndex;
      updateActiveTimedHighlight(match.segmentIndex);
      setSeekRequest({
        seconds: match.segment.start,
        preservePlayState: options.preservePlayState !== false,
        id: `${Date.now()}-${Math.random()}`,
      });
    },
    [findFirstTimingForPage, updateActiveTimedHighlight],
  );

  const submitPageJump = (event) => {
    event.preventDefault();
    const requestedPage = Number(pageJumpValue);
    if (
      !Number.isInteger(requestedPage) ||
      requestedPage < 1 ||
      requestedPage > totalPages
    ) {
      return;
    }
    const targetPage = requestedPage - 1;
    const targetSpread = isSinglePageLayout
      ? targetPage
      : Math.floor(targetPage / 2) * 2;
    if (layoutMode === "pages" && targetSpread !== spreadStartPage) {
      triggerPageFlipSound();
    }
    goToPage(targetPage);
    if (activeMode === "readAlong" && recordedAudio) {
      syncAudioToPage(targetPage);
    }
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };

  const spreadStartPage = isSinglePageLayout
    ? currentPage
    : Math.floor(currentPage / 2) * 2;

  const goToSpread = (direction) => {
    const pageFlip = flipBookRef.current?.pageFlip?.();
    const liveState = pageFlip?.getState?.();
    if (
      pageFlip &&
      (liveState === "flipping" ||
        liveState === "user_fold" ||
        flipBookState === "flipping" ||
        flipBookState === "user_fold")
    ) {
      return;
    }

    const pageStep = isSinglePageLayout ? 1 : 2;
    const maxSpreadStart = isSinglePageLayout
      ? Math.max(totalPages - 1, 0)
      : Math.floor(Math.max(totalPages - 1, 0) / 2) * 2;
    const nextTargetPage = Math.min(
      Math.max(spreadStartPage + direction * pageStep, 0),
      maxSpreadStart,
    );
    if (nextTargetPage === spreadStartPage) return;

    if (activeMode === "readAlong" && recordedAudio) {
      syncAudioToPage(nextTargetPage);
    }

    if (pageFlip) {
      programmaticFlipTargetRef.current = nextTargetPage;
      if (direction > 0) pageFlip.flipNext("bottom");
      else pageFlip.flipPrev("bottom");
      if (pageFlip.getState?.() !== "flipping") {
        programmaticFlipTargetRef.current = null;
        if (pageFlip.getCurrentPageIndex() !== nextTargetPage) {
          programmaticFlipTargetRef.current = nextTargetPage;
          pageFlip.turnToPage(nextTargetPage);
        } else {
          setCurrentPage(nextTargetPage);
        }
      }
      return;
    }
    setCurrentPage(nextTargetPage);
  };

  const restartStory = () => {
    setShowCompletionModal(false);
    setCurrentPage(0);
    setActiveScrollScene(0);
    setPageJumpValue("1");
    if (layoutMode === "pages") {
      const pageFlip = flipBookRef.current?.pageFlip?.();
      const liveState = pageFlip?.getState?.();
      if (
        pageFlip &&
        liveState !== "flipping" &&
        liveState !== "user_fold" &&
        pageFlip.getCurrentPageIndex() !== 0
      ) {
        programmaticFlipTargetRef.current = 0;
        pageFlip.turnToPage(0);
      }
    } else {
      window.requestAnimationFrame(() =>
        pageElementsRef.current[0]?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      );
    }
    if (activeMode === "readAlong" && recordedAudio) {
      setAudioPosition(0);
      setSeekRequest({
        seconds: 0,
        pause: true,
        id: `${Date.now()}-${Math.random()}`,
      });
    }
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      if (suspendAudio || !controlsCollapsed || showCompletionModal) return;
      const target = event.target;
      const tagName = target?.tagName;
      const isRangeInput = tagName === "INPUT" && target?.type === "range";
      const isEditableTarget =
        (tagName === "INPUT" && !isRangeInput) ||
        tagName === "TEXTAREA" ||
        tagName === "SELECT" ||
        target?.isContentEditable;
      if (isEditableTarget) {
        return;
      }

      const isReadAlongWithAudio =
        activeMode === "readAlong" && Boolean(recordedAudio);

      if (
        event.shiftKey &&
        isReadAlongWithAudio &&
        (event.key === "ArrowLeft" || event.key === "ArrowRight")
      ) {
        event.preventDefault();
        setSeekRequest({
          delta: event.key === "ArrowLeft" ? -5 : 5,
          preservePlayState: true,
          id: `${Date.now()}-${Math.random()}`,
        });
        return;
      }

      if (event.shiftKey) return;

      if (event.key === "ArrowLeft" && !isRangeInput) {
        event.preventDefault();
        if (layoutMode === "pages") goToSpread(-1);
        else goToScrollScene(activeScrollScene - 1);
      } else if (event.key === "ArrowRight" && !isRangeInput) {
        event.preventDefault();
        if (layoutMode === "pages") goToSpread(1);
        else goToScrollScene(activeScrollScene + 1);
      } else if (
        (event.key === " " || event.key === "Enter") &&
        isReadAlongWithAudio
      ) {
        const isInteractiveControl =
          tagName === "BUTTON" ||
          tagName === "A" ||
          target?.getAttribute?.("role") === "button";
        if (
          isInteractiveControl &&
          typeof target?.matches === "function" &&
          target.matches(":focus-visible")
        ) {
          return;
        }
        event.preventDefault();
        setAudioToggleRequest((count) => count + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeMode,
    activeScrollScene,
    controlsCollapsed,
    currentPage,
    flipBookState,
    isSinglePageLayout,
    layoutMode,
    recordedAudio,
    showCompletionModal,
    spreadStartPage,
    suspendAudio,
    syncAudioToPage,
    totalPages,
    totalScrollScenes,
  ]);

  const handlePageFlip = useCallback(
    (event) => {
      const pageIndex = Number(event?.data);
      if (!Number.isInteger(pageIndex)) return;
      const bounded = Math.min(Math.max(pageIndex, 0), totalPages - 1);
      setCurrentPage(bounded);

      const expectedProgrammatic = programmaticFlipTargetRef.current;
      programmaticFlipTargetRef.current = null;
      if (expectedProgrammatic === bounded) return;

      if (
        readerInteractionRef.current.activeMode === "readAlong" &&
        readerInteractionRef.current.recordedAudio
      ) {
        syncAudioToPage(bounded);
      }
    },
    [syncAudioToPage, totalPages],
  );

  const handleBookInit = useCallback(
    (event) => {
      prevFlipBookStateRef.current = "read";
      setFlipBookState("read");
      const pageIndex = Number(event?.data?.page);
      if (Number.isInteger(pageIndex)) {
        setCurrentPage(Math.min(Math.max(pageIndex, 0), totalPages - 1));
      }
      window.requestAnimationFrame(syncLiveTextBox);
    },
    [syncLiveTextBox, totalPages],
  );

  const handleBookStateChange = useCallback(
    (event) => {
      const nextState = typeof event?.data === "string" ? event.data : "read";
      const previousState = prevFlipBookStateRef.current;
      prevFlipBookStateRef.current = nextState;
      setFlipBookState(nextState);
      if (nextState === "flipping" && previousState !== "flipping") {
        triggerPageFlipSound();
      }
      if (nextState === "read" && programmaticFlipTargetRef.current !== null) {
        programmaticFlipTargetRef.current = null;
      }
    },
    [triggerPageFlipSound],
  );

  const handleBookOrientation = useCallback(() => {
    window.requestAnimationFrame(() => {
      const pageIndex = flipBookRef.current
        ?.pageFlip?.()
        ?.getCurrentPageIndex();
      if (Number.isInteger(pageIndex)) {
        setCurrentPage(Math.min(Math.max(pageIndex, 0), totalPages - 1));
      }
    });
  }, [totalPages]);

  const handleRecordedAudioComplete = useCallback(() => {
    setAudioPosition(0);
    setCurrentPage(Math.max(totalPages - 1, 0));
    if (layoutMode === "scroll") {
      window.requestAnimationFrame(() =>
        pageElementsRef.current[totalScrollScenes - 1]?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      );
    }
  }, [layoutMode, totalPages, totalScrollScenes]);

  const handleRecordedAudioPosition = useCallback((nextPosition) => {
    setAudioPosition(nextPosition);
  }, []);

  const handleRecordedAudioTime = useCallback(
    (seconds) => {
      if (timingStatus !== "ready") {
        if (lastSegmentRef.current !== -1) {
          lastSegmentRef.current = -1;
          updateActiveTimedHighlight(-1);
        }
        return;
      }

      const nextSegmentIndex = findTimingSegmentAtTime(timingSegments, seconds);
      if (nextSegmentIndex === lastSegmentRef.current) return;
      lastSegmentRef.current = nextSegmentIndex;
      updateActiveTimedHighlight(nextSegmentIndex);
      const segment = timingSegments[nextSegmentIndex];
      if (!segment) return;

      const pageIndex = pageOffsets.findIndex((pageStart, index) => {
        const pageEnd = pageStart + pages[index].length;
        return segment.textStart >= pageStart && segment.textStart < pageEnd;
      });
      if (pageIndex < 0 || pageIndex === currentPage) return;

      if (layoutMode === "pages") {
        const currentSpread = isSinglePageLayout
          ? currentPage
          : Math.floor(currentPage / 2) * 2;
        const nextSpread = isSinglePageLayout
          ? pageIndex
          : Math.floor(pageIndex / 2) * 2;
        if (nextSpread !== currentSpread) {
          triggerPageFlipSound();
        }
      }
      setCurrentPage(pageIndex);
      if (layoutMode === "scroll") {
        window.requestAnimationFrame(() =>
          pageElementsRef.current[pageIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          }),
        );
      }
    },
    [
      currentPage,
      isSinglePageLayout,
      layoutMode,
      pageOffsets,
      pages,
      timingSegments,
      timingStatus,
      triggerPageFlipSound,
      updateActiveTimedHighlight,
    ],
  );

  const seekToSegment = useCallback(
    (segment, pageIndex) => {
      const segmentIndex =
        readerInteractionRef.current.timingSegments.indexOf(segment);
      lastSegmentRef.current = segmentIndex;
      setCurrentPage(pageIndex);
      updateActiveTimedHighlight(segmentIndex);
      setSeekRequest({
        seconds: segment.start,
        id: `${Date.now()}-${Math.random()}`,
      });
      if (readerInteractionRef.current.layoutMode === "scroll") {
        window.requestAnimationFrame(() =>
          pageElementsRef.current[pageIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          }),
        );
      }
    },
    [updateActiveTimedHighlight],
  );

  const textForPage = (pageText, pageIndex) => {
    if (activeMode === "readAlong" && recordedAudio) {
      return renderTimedStoryPage(
        pageText,
        pageOffsets[pageIndex] || 0,
        pageTimingSegments,
        seekToSegment,
        text.seekToSegment,
        pageIndex,
        audioLanguage === "my",
      );
    }
    return pageText;
  };

  const maxIllustrationWidth = Math.round(
    bookSize.pageHeight *
      getIllustrationMaxHeightRatio(paginationMetrics.tier) *
      ILLUSTRATION_ASPECT_RATIO,
  );

  const renderPageContent = (pageText, pageIndex) => {
    const sourcePageIndex = pageSourceIndices[pageIndex] ?? pageIndex;
    const pageImage = getStoryPageImage(story, sourcePageIndex, storyLanguage);
    return (
      <div className="flex h-full min-h-0 flex-col">
        <div className="shrink-0 px-7 pt-5 pb-1 max-wide:px-5 max-wide:pt-4 max-compact:px-4 max-compact:pt-3.5 max-compact:pb-0.5">
          <div
            className="mx-auto aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#e3d3bc] bg-[#f4eadb] shadow-[0_6px_16px_rgba(78,57,36,0.1)] warm:border-[#C6A76E]/80 warm:bg-[#E7D5B4] dark:border-[#3D362F] dark:bg-[#191613] dark:shadow-[0_6px_16px_rgba(0,0,0,0.34)] max-compact:rounded-xl"
            style={{ maxWidth: `${maxIllustrationWidth}px` }}
          >
            <img
              className="block size-full object-cover"
              style={{
                objectPosition: getIllustrationObjectPosition(pageImage),
              }}
              data-reader-page-illustration="true"
              src={pageImage}
              alt=""
            />
          </div>
        </div>
        <div className="mx-auto flex min-h-0 w-full max-w-[700px] flex-1 flex-col px-8 pt-4 pb-2 max-wide:px-6 max-wide:pt-3 max-compact:px-4 max-compact:pt-3 max-compact:pb-1.5">
          <p
            data-reader-text-box="true"
            lang={audioLanguage === "my" ? "my" : "en"}
            className="my-0 min-h-0 w-full flex-1 overflow-hidden whitespace-pre-line break-words text-[#2d221b] warm:text-[#2B2623] dark:text-reader-ink"
            style={{
              fontSize: `${effectiveTextSize}rem`,
              fontFamily: activeFontFamily,
              lineHeight: getReaderLineHeight(
                audioLanguage,
                paginationMetrics.tier,
              ),
            }}
          >
            {textForPage(pageText, pageIndex)}
          </p>
          {layoutMode === "pages" ? (
            <div
              className="mt-auto flex min-h-7 shrink-0 items-center gap-3 pt-1.5 max-compact:min-h-6 max-compact:gap-2 max-compact:pt-1"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-[#dfd0bc] warm:bg-[#C6A76E]/70 dark:bg-[#494139]" />
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f5e1c6] text-xs font-extrabold leading-none text-[#5a3f2c] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#2F2A24] dark:text-[#F5D284] max-compact:size-6 max-compact:text-[11px]">
                {pageIndex + 1}
              </span>
              <span className="h-px flex-1 bg-[#dfd0bc] warm:bg-[#C6A76E]/70 dark:bg-[#494139]" />
            </div>
          ) : (
            <div
              className="mt-auto min-h-7 shrink-0 pt-1.5 max-compact:min-h-6 max-compact:pt-1"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    );
  };

  const pageContentNodes = useMemo(
    () =>
      pages.map((pageText, pageIndex) =>
        renderPageContent(pageText, pageIndex),
      ),
    [
      activeFontFamily,
      activeMode,
      audioLanguage,
      layoutMode,
      maxIllustrationWidth,
      pageOffsets,
      pageSourceIndices,
      pages,
      pageTimingSegments,
      paginationMetrics.tier,
      recordedAudio,
      seekToSegment,
      story,
      storyLanguage,
      text.seekToSegment,
      effectiveTextSize,
    ],
  );

  const hasThankYouEndPage =
    !isSinglePageLayout && pages.length > 0 && pages.length % 2 === 1;
  const storyCopy = messages[language] || text;

  const flipBookPages = useMemo(() => {
    const storyPagesNodes = pageContentNodes.map((pageContent, index) => {
      const isLeftPage = index % 2 === 0;
      const creaseShadow = isSinglePageLayout
        ? "shadow-[inset_0_0_0_4px_rgba(195,169,140,0.12)]"
        : isLeftPage
          ? "shadow-[inset_-18px_0_22px_-14px_rgba(92,64,39,0.22),inset_0_0_0_4px_rgba(195,169,140,0.12)] dark:shadow-[inset_-18px_0_22px_-14px_rgba(0,0,0,0.48),inset_0_0_0_4px_rgba(195,169,140,0.06)]"
          : "shadow-[inset_18px_0_22px_-14px_rgba(92,64,39,0.22),inset_0_0_0_4px_rgba(195,169,140,0.12)] dark:shadow-[inset_18px_0_22px_-14px_rgba(0,0,0,0.48),inset_0_0_0_4px_rgba(195,169,140,0.06)]";
      return (
        <article
          key={`${story.id}-flip-page-${index}`}
          className={`${bookPaperClasses} ${bookPageClasses} min-h-0 overflow-hidden ${creaseShadow} ${isLeftPage ? "rounded-l-[18px]" : "rounded-r-[18px]"}`}
          data-density="soft"
          data-reader-page="true"
          aria-label={`${text.page} ${index + 1} ${text.of} ${totalPages}`}
        >
          {pageContent}
        </article>
      );
    });

    if (!hasThankYouEndPage) return storyPagesNodes;

    const storyTitle = getStoryTitle(story, storyLanguage);
    return [
      ...storyPagesNodes,
      <article
        key={`${story.id}-flip-end-page`}
        className={`${bookPaperClasses} ${bookPageClasses} min-h-0 overflow-hidden rounded-r-[18px] shadow-[inset_18px_0_22px_-14px_rgba(92,64,39,0.22),inset_0_0_0_4px_rgba(195,169,140,0.12)] dark:shadow-[inset_18px_0_22px_-14px_rgba(0,0,0,0.48),inset_0_0_0_4px_rgba(195,169,140,0.06)]`}
        data-density="soft"
        data-reader-end-page="true"
        lang={storyLanguage === "my" ? "my" : "en"}
        aria-label={storyCopy.storyEndPageLabel}
      >
        <div className="flex h-full min-h-0 flex-col px-8 pt-6 pb-2">
          <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center rounded-[22px] border border-dashed border-[#dfd0bc]/90 bg-gradient-to-b from-[#fff4da]/55 via-transparent to-[#fff4da]/35 px-6 py-6 text-center warm:border-[#C6A76E]/80 warm:from-[#E7D3A3]/45 warm:via-transparent warm:to-[#E7D3A3]/25 dark:border-[#494139]/85 dark:from-[#33291B]/45 dark:via-transparent dark:to-[#2A2319]/30">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#edd289] bg-[#fff4cf] px-3.5 py-1 text-[11px] font-extrabold tracking-[0.06em] text-[#7c5313] uppercase warm:border-[#C6A76E] warm:bg-[#E7D3A3] warm:text-[#4D3A1F] dark:border-[#6A5226] dark:bg-[#3A2D18] dark:text-[#F5D284]">
              <SparklesIcon className="size-3.5 shrink-0" />
              {storyCopy.storyEndBadge}
            </span>

            <div className="relative mt-4 mb-3 flex items-center justify-center">
              <div
                className="pointer-events-none absolute size-28 rounded-full bg-[#ffd966]/30 blur-2xl warm:bg-[#DBC282]/40 dark:bg-[#EAB952]/18"
                aria-hidden="true"
              />
              <SparklesIcon
                className="pointer-events-none absolute -top-1 -left-6 size-4.5 text-[#df9c22]/80 dark:text-[#F5D284]/75"
                aria-hidden="true"
              />
              <SparklesIcon
                className="pointer-events-none absolute -right-5 bottom-3 size-4 text-[#df9c22]/70 dark:text-[#F5D284]/65"
                aria-hidden="true"
              />
              <FoxMascot
                pose="celebrating"
                className="relative size-[clamp(92px,14vw,132px)] drop-shadow-[0_10px_18px_rgba(168,125,46,0.2)]"
              />
            </div>

            <h2 className="m-0 font-story text-[clamp(20px,2.2vw,26px)] leading-snug font-extrabold text-[#3c2a1d] my:leading-[1.55] warm:text-[#2E251C] dark:text-[#F7EFE2]">
              {storyCopy.storyEndThankYouTitle}
            </h2>

            {storyTitle && (
              <p className="mt-2 mb-0 max-w-full rounded-full border border-[#e6d5bc] bg-[#fffaf2]/90 px-3.5 py-1 text-xs font-bold text-[#6e5641] my:leading-[1.6] warm:border-[#C6A76E]/80 warm:bg-[#F2E6CE]/90 warm:text-[#4F4031] dark:border-[#494139] dark:bg-[#2A2520]/90 dark:text-[#DFD2C0]">
                {storyTitle}
              </p>
            )}

            <p className="mt-3 mb-0 max-w-[300px] text-sm leading-relaxed font-semibold text-[#6f5a47] my:leading-[1.75] warm:text-[#5F4E3B] dark:text-[#C5B8A5]">
              {storyCopy.storyEndThankYouSubtitle}
            </p>
          </div>

          <div
            className="mt-auto flex min-h-7 shrink-0 items-center gap-3 pt-1.5"
            aria-hidden="true"
          >
            <span className="h-px flex-1 bg-[#dfd0bc] warm:bg-[#C6A76E]/70 dark:bg-[#494139]" />
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f5e1c6] text-[#8a5c14] warm:bg-[#DFCA9E] warm:text-[#5B431E] dark:bg-[#2F2A24] dark:text-[#F5D284]">
              <StarIcon className="size-3.5" />
            </span>
            <span className="h-px flex-1 bg-[#dfd0bc] warm:bg-[#C6A76E]/70 dark:bg-[#494139]" />
          </div>
        </div>
      </article>,
    ];
  }, [
    hasThankYouEndPage,
    isSinglePageLayout,
    pageContentNodes,
    story,
    storyCopy,
    storyLanguage,
    text.of,
    text.page,
    totalPages,
  ]);

  useLayoutEffect(() => {
    updateActiveTimedHighlight(lastSegmentRef.current);
  }, [pageContentNodes, theme, updateActiveTimedHighlight]);

  const pageNumber = currentPage + 1;
  const spreadEndPage = isSinglePageLayout
    ? currentPage
    : Math.min(spreadStartPage + 1, totalPages - 1);
  const spreadLabel = isSinglePageLayout
    ? `${text.page} ${pageNumber} ${text.of} ${totalPages}`
    : spreadEndPage > spreadStartPage
      ? `${text.page} ${spreadStartPage + 1}\u2013${spreadEndPage + 1} ${text.of} ${totalPages}`
      : `${text.page} ${spreadStartPage + 1} ${text.of} ${totalPages}`;
  const textSizeOptionLabels = [
    text.textSizeSmall,
    text.textSizeDefault,
    text.textSizeLarge,
  ];
  const lastSpreadStart = Math.floor((totalPages - 1) / 2) * 2;
  const previousPageDisabled = isSinglePageLayout
    ? currentPage === 0
    : spreadStartPage === 0;
  const nextPageDisabled = isSinglePageLayout
    ? currentPage >= totalPages - 1
    : spreadStartPage >= lastSpreadStart;
  const progressPageNumber =
    layoutMode === "pages" && activeMode === "read"
      ? spreadEndPage + 1
      : pageNumber;
  const percent =
    layoutMode === "scroll"
      ? totalScrollScenes
        ? Math.round(((activeScrollScene + 1) / totalScrollScenes) * 100)
        : 0
      : totalPages
        ? Math.round((progressPageNumber / totalPages) * 100)
        : 0;
  const readAlongTimingNotice =
    timingStatus === "loading"
      ? text.readAlongTimingLoading
      : timingStatus === "error"
        ? text.readAlongTimingInvalid
        : timingStatus !== "ready"
          ? text.readAlongTimingUnavailable
          : "";

  if (!totalPages) {
    return (
      <section className={readerPageClasses}>
        <BackButton label={text.back} onClick={onBack} />
        <p>{text.readerUnavailable}</p>
      </section>
    );
  }

  if (!progressLoaded || loadedProgressKey !== progressKey) {
    return (
      <section className={readerPageClasses}>
        <BackButton label={text.back} onClick={onBack} />
        <PageLoader label={text.progressLoading} compact />
      </section>
    );
  }

  const activeBookWidth =
    layoutMode === "scroll" ? bookSize.pageWidth : bookSize.width;
  const bookAlignedStyle =
    isSinglePageLayout && layoutMode === "pages"
      ? {
          width: `${activeBookWidth + (paginationMetrics.compact ? 92 : 116)}px`,
          maxWidth: "100%",
          marginInline: "auto",
        }
      : {
          width: `${activeBookWidth}px`,
          maxWidth: "100%",
          marginInline: "auto",
        };

  const renderControlsAside = (inTopBar = false) => (
    <aside
      ref={controlsRef}
      className={
        inTopBar
          ? "relative z-30 shrink-0"
          : `${layoutMode === "scroll" ? "sticky top-3 z-30 col-span-full row-start-1 mr-2.5 justify-self-end self-start" : "absolute top-3 -right-6 z-30"} grid justify-items-end gap-2.5`
      }
      aria-label={text.readerControls}
    >
      <button
        ref={controlsButtonRef}
        className={`grid cursor-pointer place-items-center rounded-full border-2 shadow-[0_5px_0_rgba(36,61,120,0.28),0_10px_22px_rgba(24,52,92,0.28)] transition-[transform,background,border-color,color,box-shadow] duration-150 hover:-translate-y-0.5 hover:scale-105 active:translate-y-0.5 active:scale-95 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus ${inTopBar ? "size-[clamp(34px,5.2vw,44px)]" : "size-[clamp(42px,4.4vw,48px)]"} ${!controlsCollapsed ? "border-white bg-[#22459c] text-white ring-4 ring-[#315fce]/30 warm:border-[#FAF1DE] warm:bg-[#8C6621] warm:text-white warm:ring-[#B88B36]/35 dark:border-[#171513] dark:bg-[#F2C666] dark:text-[#1D1710] dark:ring-[#EAB952]/35" : "border-white bg-[#315fce] text-white hover:bg-[#264eaf] warm:border-[#F2E6CE] warm:bg-[#B88B36] warm:text-white warm:shadow-[0_5px_0_#8C6621,0_10px_22px_rgba(84,65,40,0.28)] warm:hover:bg-[#a3792c] dark:border-[#171513] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_5px_0_#A87B22,0_10px_24px_rgba(0,0,0,0.5)] dark:hover:bg-[#F2C666]"}`}
        type="button"
        onClick={() => setControlsCollapsed((collapsed) => !collapsed)}
        aria-label={
          controlsCollapsed ? text.expandControls : text.minimizeControls
        }
        title={text.readerControls}
        aria-expanded={!controlsCollapsed}
        aria-controls="reader-controls-panel"
      >
        <SlidersIcon
          className={
            inTopBar
              ? "size-[clamp(15px,2.2vw,20px)]"
              : "size-[clamp(20px,2.2vw,24px)]"
          }
        />
      </button>
      {!controlsCollapsed && (
        <div
          id="reader-controls-panel"
          className={`${inTopBar ? "absolute top-[calc(100%+10px)] right-0 z-40" : ""} grid max-h-[min(70vh,520px)] w-[min(308px,calc(100vw-32px))] gap-1 overflow-y-auto rounded-[20px] border border-[#dfcfb9] bg-[#fffaf2]/98 p-4 text-[#2c221b] shadow-[0_14px_34px_rgba(31,42,68,0.22)] backdrop-blur-md warm:border-[#C6A76E] warm:bg-[#F2E6CE]/98 warm:text-[#3E3226] dark:border-line dark:bg-[#221F1C]/98 dark:text-[#F3ECE1] dark:shadow-[0_16px_38px_rgba(0,0,0,0.5)] max-compact:p-3`}
          aria-label={text.readerControls}
        >
          <section className={sidebarGroupClasses}>
            <span className={sidebarLabelClasses}>{text.textSize}</span>
            <div
              className="grid grid-cols-3 gap-1.5"
              role="group"
              aria-label={text.textSize}
            >
              {TEXT_SIZE_OPTIONS.map((size, index) => (
                <button
                  className={`grid min-h-10 cursor-pointer place-items-center rounded-xl border font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${textSize === size ? sidebarOptionActiveClasses : sidebarOptionIdleClasses}`}
                  key={size}
                  type="button"
                  onClick={() => {
                    setTextSize(size);
                    setControlsCollapsed(true);
                  }}
                  aria-label={textSizeOptionLabels[index]}
                  aria-pressed={textSize === size}
                  title={textSizeOptionLabels[index]}
                >
                  <span style={{ fontSize: `${0.9 + index * 0.14}rem` }}>
                    A
                  </span>
                </button>
              ))}
            </div>
          </section>
          <section className={sidebarGroupClasses}>
            <span className={sidebarLabelClasses}>{text.readingFont}</span>
            <div
              className="grid grid-cols-2 gap-1.5"
              role="group"
              aria-label={text.readingFont}
            >
              <button
                className={`${sidebarButtonClasses} ${readerFont === "sans" ? sidebarOptionActiveClasses : sidebarOptionIdleClasses}`}
                style={{ fontFamily: READER_FONT_FAMILIES.sans }}
                type="button"
                onClick={() => setReaderFont("sans")}
                aria-pressed={readerFont === "sans"}
              >
                {text.fontSans}
              </button>
              <button
                className={`${sidebarButtonClasses} ${readerFont === "serif" ? sidebarOptionActiveClasses : sidebarOptionIdleClasses}`}
                style={{ fontFamily: READER_FONT_FAMILIES.serif }}
                type="button"
                onClick={() => setReaderFont("serif")}
                aria-pressed={readerFont === "serif"}
              >
                {text.fontSerif}
              </button>
            </div>
          </section>
          {activeMode !== "readAlong" && (
            <section className={sidebarGroupClasses}>
              <span className={sidebarLabelClasses}>{text.readingLayout}</span>
              <div
                className="grid grid-cols-2 gap-1.5"
                role="group"
                aria-label={text.readingLayout}
              >
                <button
                  className={`inline-flex items-center justify-center gap-1.5 ${sidebarButtonClasses} ${layoutMode === "pages" ? sidebarOptionActiveClasses : sidebarOptionIdleClasses}`}
                  type="button"
                  onClick={() => setPreferredLayoutMode("pages")}
                  aria-pressed={layoutMode === "pages"}
                >
                  <PagesIcon className="size-4" />
                  {text.layoutPages}
                </button>
                <button
                  className={`inline-flex items-center justify-center gap-1.5 ${sidebarButtonClasses} ${layoutMode === "scroll" ? sidebarOptionActiveClasses : sidebarOptionIdleClasses}`}
                  type="button"
                  onClick={() => setPreferredLayoutMode("scroll")}
                  aria-pressed={layoutMode === "scroll"}
                >
                  <ScrollIcon className="size-4" />
                  {text.layoutScroll}
                </button>
              </div>
            </section>
          )}
          {layoutMode === "pages" && (
            <section className={sidebarGroupClasses}>
              <span className={sidebarLabelClasses}>{text.pageFlipSound}</span>
              <div
                className="grid grid-cols-2 gap-1.5"
                role="group"
                aria-label={text.pageFlipSound}
              >
                <button
                  className={`inline-flex items-center justify-center gap-1.5 ${sidebarButtonClasses} ${pageFlipSoundEnabled ? sidebarOptionActiveClasses : sidebarOptionIdleClasses}`}
                  type="button"
                  onClick={() => {
                    const wasOff = !pageFlipSoundEnabled;
                    setPageFlipSoundEnabled(true);
                    savePageFlipSoundEnabled(true);
                    if (wasOff && !suspendAudio) {
                      playPageFlipSound();
                    }
                  }}
                  aria-pressed={pageFlipSoundEnabled}
                >
                  <VolumeOnIcon className="size-4" />
                  {text.soundOn}
                </button>
                <button
                  className={`inline-flex items-center justify-center gap-1.5 ${sidebarButtonClasses} ${!pageFlipSoundEnabled ? sidebarOptionActiveClasses : sidebarOptionIdleClasses}`}
                  type="button"
                  onClick={() => {
                    setPageFlipSoundEnabled(false);
                    savePageFlipSoundEnabled(false);
                  }}
                  aria-pressed={!pageFlipSoundEnabled}
                >
                  <VolumeOffIcon className="size-4" />
                  {text.soundOff}
                </button>
              </div>
            </section>
          )}
        </div>
      )}
    </aside>
  );

  return (
    <section className={readerPageClasses} aria-labelledby="reader-title">
      <div
        className="mb-3 flex flex-nowrap items-center justify-between gap-[clamp(6px,1.5vw,10px)] max-compact:mb-2"
        style={bookAlignedStyle}
      >
        <div className="flex min-w-0 flex-1 items-center gap-[clamp(6px,1.4vw,10px)]">
          <BackButton label={text.back} onClick={onBack} className="shrink-0" />
          <h1
            id="reader-title"
            className="m-0 min-w-0 truncate font-story text-[clamp(13px,2.2vw,18px)] font-bold text-green-dark my:py-0.5 my:leading-[1.5]"
          >
            {getStoryTitle(story, storyLanguage)}
          </h1>
          {story.userCreated && (
            <span className="shrink-0 rounded-full bg-[#eef3eb] px-2.5 py-1 text-[11px] font-extrabold text-[#456f51] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#26382E] dark:text-[#A9DFBA] max-compact:hidden">
              {text.writtenByYou}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-[clamp(6px,1.2vw,8px)]">
          {hasRecordedAudio && (
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.blur();
                if (activeMode !== "readAlong") {
                  if (timingSegments.length > 0) {
                    const currentTimingIndex = findTimingSegmentAtTime(
                      timingSegments,
                      audioPosition,
                    );
                    const currentTimingSeg = timingSegments[currentTimingIndex];
                    const spreadStartOffset = pageOffsets[spreadStartPage] ?? 0;
                    const spreadEndOffset =
                      (pageOffsets[spreadEndPage] ?? 0) +
                      (pages[spreadEndPage]?.length ?? 0);
                    const audioIsOnCurrentSpread =
                      Boolean(currentTimingSeg) &&
                      currentTimingSeg.textStart >= spreadStartOffset &&
                      currentTimingSeg.textStart < spreadEndOffset;
                    if (!audioIsOnCurrentSpread) {
                      const match = findFirstTimingForPage(spreadStartPage);
                      if (match) {
                        lastSegmentRef.current = match.segmentIndex;
                        setAudioPosition(match.segment.start);
                      }
                    }
                  }
                  setSeekRequest(null);
                  setActiveMode("readAlong");
                } else {
                  setSeekRequest(null);
                  setActiveMode("read");
                }
              }}
              className={`inline-flex min-h-[clamp(34px,5.2vw,40px)] shrink-0 cursor-pointer items-center gap-[clamp(4px,0.9vw,6px)] whitespace-nowrap rounded-full border px-[clamp(9px,1.8vw,14px)] py-[clamp(4px,0.8vw,6px)] text-[clamp(11px,1.6vw,12px)] font-extrabold shadow-[0_3px_0_rgba(36,61,120,0.12)] transition-[transform,background,border-color,color] hover:-translate-y-px active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                activeMode === "readAlong"
                  ? "border-[#315fce] bg-[#e6eeff] text-[#22459c] hover:bg-[#dbe7ff] warm:border-[#8FA97E] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:hover:bg-[#b9cea9] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F] dark:hover:bg-[#493b22]"
                  : "border-[#d6e0f0] bg-white text-[#253b69] hover:border-[#315fce]/50 hover:bg-[#f2f6ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-card dark:text-[#F3ECE1] dark:hover:border-[#EAB952]/50 dark:hover:bg-[#312B25]"
              }`}
            >
              {activeMode === "readAlong" ? (
                <>
                  <BookOpenIcon className="size-[clamp(13px,1.9vw,16px)] shrink-0" />
                  <span>{text.switchToReadOnly}</span>
                </>
              ) : (
                <>
                  <HeadphonesIcon className="size-[clamp(13px,1.9vw,16px)] shrink-0" />
                  <span>{text.switchToReadAlong}</span>
                </>
              )}
            </button>
          )}
          {isSinglePageLayout && renderControlsAside(true)}
        </div>
      </div>
      <div className="relative mt-2 max-tablet:grid max-tablet:grid-cols-[minmax(0,1fr)] max-tablet:gap-3">
        <div className="min-w-0">
          <div
            className={
              layoutMode === "pages"
                ? `relative [perspective:1500px] pt-1 pb-4 max-compact:[perspective:1000px] max-compact:pt-1 max-compact:pb-3 ${isSinglePageLayout ? "px-[58px] max-compact:px-[46px]" : "px-[5px] max-compact:px-0"}`
                : "relative px-[5px] pt-1 pb-4 max-compact:px-0 max-compact:pt-1 max-compact:pb-3"
            }
          >
            <div
              ref={bookRef}
              data-reader-single-page={isSinglePageLayout ? "true" : "false"}
              className={
                layoutMode === "pages"
                  ? `reader-book-frame ${bookClasses} ${pageBookLayoutClasses}`
                  : `reader-book-frame ${scrollSheetClasses}`
              }
              style={{
                gridTemplateColumns: "minmax(0, 1fr)",
                width: `${activeBookWidth}px`,
                height:
                  layoutMode === "scroll" ? undefined : `${bookSize.height}px`,
                maxWidth: "100%",
                marginInline: "auto",
              }}
            >
              {layoutMode === "pages" ? (
                <HTMLFlipBook
                  key={`${story.id}-${storyLanguage}-${activeMode === "readAlong" ? "readAlong" : "read"}-${isSinglePageLayout ? "single" : "spread"}-${pages.length}-${hasThankYouEndPage ? "end" : "exact"}`}
                  ref={flipBookRef}
                  className="h-full w-full"
                  style={flipBookStyle}
                  width={isSinglePageLayout ? bookSize.pageWidth : 620}
                  height={isSinglePageLayout ? bookSize.height : 610}
                  size="stretch"
                  minWidth={flipBookMinWidth}
                  maxWidth={isSinglePageLayout ? 600 : 650}
                  minHeight={Math.min(420, bookSize.height)}
                  maxHeight={bookSize.height}
                  drawShadow
                  flippingTime={950}
                  usePortrait
                  startPage={spreadStartPage}
                  autoSize
                  maxShadowOpacity={0.28}
                  showCover={false}
                  mobileScrollSupport={false}
                  useMouseEvents={activeMode !== "readAlong"}
                  showPageCorners={activeMode !== "readAlong"}
                  disableFlipByClick={activeMode === "readAlong"}
                  swipeDistance={24}
                  onFlip={handlePageFlip}
                  onInit={handleBookInit}
                  onChangeState={handleBookStateChange}
                  onChangeOrientation={handleBookOrientation}
                >
                  {flipBookPages}
                </HTMLFlipBook>
              ) : (
                <article
                  className="relative col-span-full row-start-1 min-h-0 min-w-0 overflow-hidden rounded-[inherit]"
                  style={{ padding: 0 }}
                  aria-label={getStoryTitle(story, storyLanguage)}
                >
                  <div className="grid max-w-none gap-0">
                    {scrollScenes.map((scene, index) => (
                      <section
                        ref={(element) => {
                          pageElementsRef.current[index] = element;
                        }}
                        className={`min-h-0 scroll-mt-28 max-compact:scroll-mt-[110px] ${index > 0 ? "border-t border-[#eadcc8]/85 warm:border-[#C6A76E]/60 dark:border-line/70" : ""}`}
                        key={scene.id}
                        aria-label={`${text.page} ${index + 1} ${text.of} ${totalScrollScenes}`}
                        aria-current={
                          index === activeScrollScene ? "true" : undefined
                        }
                      >
                        <div className="px-7 pt-6 pb-1 max-wide:px-5 max-wide:pt-5 max-compact:px-4 max-compact:pt-4 max-compact:pb-0.5">
                          <div
                            className="mx-auto aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#e3d3bc] bg-[#f4eadb] shadow-[0_6px_16px_rgba(78,57,36,0.1)] warm:border-[#C6A76E]/80 warm:bg-[#E7D5B4] dark:border-[#3D362F] dark:bg-[#191613] dark:shadow-[0_6px_16px_rgba(0,0,0,0.34)] max-compact:rounded-xl"
                            style={{ maxWidth: `${maxIllustrationWidth}px` }}
                          >
                            <img
                              className="block size-full object-cover"
                              style={{
                                objectPosition: getIllustrationObjectPosition(
                                  scene.image,
                                ),
                              }}
                              data-reader-page-illustration="true"
                              src={scene.image}
                              alt=""
                            />
                          </div>
                        </div>
                        <div className="mx-auto flex w-full max-w-[700px] flex-col gap-4 px-8 pt-4 pb-7 max-wide:px-6 max-wide:pt-3 max-compact:gap-3 max-compact:px-4 max-compact:pt-3 max-compact:pb-5">
                          {scene.paragraphs.map((paragraph, pIndex) => (
                            <p
                              key={`${scene.id}-p-${pIndex}`}
                              lang={audioLanguage === "my" ? "my" : "en"}
                              className="my-0 w-full whitespace-pre-line break-words text-[#2d221b] warm:text-[#2B2623] dark:text-reader-ink"
                              style={{
                                fontSize: `${effectiveTextSize}rem`,
                                fontFamily: activeFontFamily,
                                lineHeight: getReaderLineHeight(
                                  audioLanguage,
                                  paginationMetrics.tier,
                                ),
                              }}
                            >
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </article>
              )}
              {!isSinglePageLayout && renderControlsAside(false)}
              {layoutMode === "pages" && (
                <>
                  <button
                    className={`absolute top-1/2 z-20 grid -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-[#dfcfb9] bg-[#fffaf2]/95 text-[#2b3c5e] shadow-[0_4px_0_rgba(92,64,39,0.16),0_8px_18px_rgba(36,52,82,0.16)] backdrop-blur-sm transition-[transform,background,border-color,box-shadow] hover:scale-105 hover:border-[#315fce]/55 hover:bg-[#f2f6ff] active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:scale-100 warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 warm:text-[#3E3226] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C]/95 dark:text-[#F5D284] dark:shadow-[0_4px_0_rgba(0,0,0,0.4)] dark:hover:border-[#EAB952]/55 dark:hover:bg-[#312B25] ${
                      isSinglePageLayout
                        ? "-left-[56px] size-11 max-compact:-left-[44px] max-compact:size-9"
                        : "-left-7 size-12"
                    }`}
                    type="button"
                    onClick={(event) => {
                      if (event.detail > 0) event.currentTarget.blur();
                      goToSpread(-1);
                    }}
                    disabled={previousPageDisabled}
                    aria-label={text.previousPage}
                  >
                    <ChevronLeftIcon
                      className={
                        isSinglePageLayout
                          ? "size-5 max-compact:size-4.5"
                          : "size-6"
                      }
                    />
                  </button>
                  <button
                    className={`absolute top-1/2 z-20 grid -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-[#dfcfb9] bg-[#fffaf2]/95 text-[#2b3c5e] shadow-[0_4px_0_rgba(92,64,39,0.16),0_8px_18px_rgba(36,52,82,0.16)] backdrop-blur-sm transition-[transform,background,border-color,box-shadow] hover:scale-105 hover:border-[#315fce]/55 hover:bg-[#f2f6ff] active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:scale-100 warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 warm:text-[#3E3226] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C]/95 dark:text-[#F5D284] dark:shadow-[0_4px_0_rgba(0,0,0,0.4)] dark:hover:border-[#EAB952]/55 dark:hover:bg-[#312B25] ${
                      isSinglePageLayout
                        ? "-right-[56px] size-11 max-compact:-right-[44px] max-compact:size-9"
                        : "-right-7 size-12"
                    }`}
                    type="button"
                    onClick={(event) => {
                      if (event.detail > 0) event.currentTarget.blur();
                      goToSpread(1);
                    }}
                    disabled={nextPageDisabled}
                    aria-label={text.nextPage}
                  >
                    <ChevronRightIcon
                      className={
                        isSinglePageLayout
                          ? "size-5 max-compact:size-4.5"
                          : "size-6"
                      }
                    />
                  </button>
                </>
              )}
            </div>
          </div>

          <div style={bookAlignedStyle}>
            {((layoutMode === "pages" && spreadEndPage === totalPages - 1) ||
              (layoutMode === "scroll" &&
                activeScrollScene === totalScrollScenes - 1)) && (
              <div className="mb-3 flex flex-wrap items-center justify-center gap-[clamp(8px,1.5vw,10px)]">
                <button
                  className={`inline-flex min-h-[clamp(38px,6vw,48px)] cursor-pointer items-center justify-center gap-[clamp(6px,1.2vw,8px)] rounded-full px-[clamp(14px,3vw,24px)] py-[clamp(7px,1.4vw,10px)] text-[clamp(12px,1.8vw,14px)] font-extrabold transition-[transform,background,border-color,color,box-shadow] active:translate-y-0.5 active:shadow-none disabled:cursor-wait disabled:opacity-75 ${
                    storyReadDone
                      ? "border border-[#b9e1c4] bg-[#eefaf1] text-[#1f623a] shadow-[0_3px_0_rgba(38,118,68,0.14)] hover:-translate-y-0.5 hover:bg-[#e1f5e7] warm:border-[#8BA879] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] warm:hover:bg-[#B8CCA9] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA] dark:hover:bg-[#2B4234]"
                      : "border-0 bg-[#2f8f5b] text-white shadow-[0_4px_0_#206941,0_8px_18px_rgba(47,143,91,0.24)] hover:-translate-y-0.5 hover:bg-[#277b4d] warm:bg-[#3A7D56] warm:shadow-[0_4px_0_#26563B] warm:hover:bg-[#316B49] dark:bg-[#358A5B] dark:shadow-[0_4px_0_#1F5A39] dark:hover:bg-[#409E69]"
                  }`}
                  type="button"
                  disabled={savingFinish}
                  onClick={handleFinishStory}
                >
                  {storyReadDone ? (
                    <CheckCircleIcon className="size-[clamp(16px,2.2vw,20px)] shrink-0" />
                  ) : (
                    <SparklesIcon className="size-[clamp(16px,2.2vw,20px)] shrink-0" />
                  )}
                  <span>
                    {storyReadDone
                      ? text.storyFinishedButtonDone
                      : text.storyFinishReadingButton}
                  </span>
                </button>
                {hasStoryQuiz && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompleted(true);
                      if (totalPages > 0) {
                        saveReadingProgress({
                          storyId: story.id,
                          lastPosition: totalPages - 1,
                          lastTextOffset: pageOffsets[currentPage] ?? 0,
                          sourcePageIndex:
                            pageSourceIndices[currentPage] ?? currentPage,
                          completed: true,
                          totalPages,
                          audioPosition: recordedAudio
                            ? audioPosition
                            : undefined,
                          audioLanguage: recordedAudio
                            ? audioLanguage
                            : undefined,
                          lastOpenedAt: new Date().toISOString(),
                        }).catch(() => {});
                      }
                      if (!story.userCreated) {
                        recordStoryReadCompleted(story.id).catch(() => {});
                      }
                      onStartQuiz(story);
                    }}
                    className="inline-flex min-h-[clamp(38px,6vw,48px)] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-[#315fce] px-[clamp(14px,2.6vw,22px)] py-[clamp(7px,1.4vw,10px)] text-[clamp(12px,1.8vw,14px)] font-extrabold text-white shadow-[0_4px_0_#224499,0_8px_18px_rgba(49,95,206,0.2)] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#264eaf] active:translate-y-0.5 active:shadow-none warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666]"
                  >
                    <HelpCircleIcon className="size-[clamp(15px,2.1vw,18px)] shrink-0" />
                    <span>{text.startQuiz}</span>
                  </button>
                )}
              </div>
            )}

            {layoutMode === "pages" ? (
              <div
                className="flex flex-wrap items-center justify-center gap-2.5"
                aria-live="polite"
              >
                <span className="sr-only">{spreadLabel}</span>
                <form
                  className="inline-flex min-h-[clamp(34px,5vw,40px)] items-center gap-1.5 rounded-full border border-[#dfcfb9] bg-[#fffaf2] py-1 pr-1.5 pl-2.5 shadow-[0_3px_10px_rgba(62,45,31,0.07)] transition-[border-color,box-shadow] focus-within:border-[#315fce] focus-within:ring-2 focus-within:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:focus-within:border-[#B3934E] warm:focus-within:ring-[#DBC282]/50 dark:border-line dark:bg-[#221F1C] dark:focus-within:border-[#EAB952] dark:focus-within:ring-[#EAB952]/22"
                  onSubmit={submitPageJump}
                  aria-label={text.pageNavigation}
                >
                  <label className="sr-only" htmlFor="reader-page-jump">
                    {text.goToPage}
                  </label>
                  <input
                    id="reader-page-jump"
                    className="h-[clamp(24px,3.8vw,28px)] w-[clamp(40px,6vw,48px)] rounded-full border border-[#e3d5c3] bg-white px-2 text-center text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#253b69] outline-none focus:outline-none focus-visible:outline-none warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:border-line dark:bg-[#171513] dark:text-[#F3ECE1]"
                    type="number"
                    min="1"
                    max={totalPages}
                    step="1"
                    required
                    inputMode="numeric"
                    value={pageJumpValue}
                    onChange={(event) => setPageJumpValue(event.target.value)}
                  />
                  <span className="text-[clamp(11px,1.6vw,12px)] font-bold text-[#7c6550] warm:text-[#73624E] dark:text-[#B9AEA0]">
                    / {totalPages}
                  </span>
                  <button
                    className="min-h-[clamp(26px,4vw,28px)] cursor-pointer rounded-full border-0 bg-[#315fce] px-[clamp(10px,1.8vw,12px)] text-[clamp(11px,1.6vw,12px)] font-extrabold text-white transition-colors hover:bg-[#264eaf] warm:bg-[#DBC282] warm:text-[#3E3226] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666]"
                    type="submit"
                  >
                    {text.go}
                  </button>
                </form>
              </div>
            ) : (
              <div
                className="flex items-center justify-between gap-4 rounded-full border border-[#dfcfb9] bg-[#fffaf2] px-2 py-1.5 shadow-[0_4px_12px_rgba(62,45,31,0.08)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C]"
                role="group"
                aria-label={text.pageNavigation}
              >
                <button
                  className="grid size-[clamp(34px,5.2vw,40px)] shrink-0 cursor-pointer place-items-center rounded-full border border-[#dfcfb9] bg-white text-[#2b3c5e] shadow-[0_2px_0_rgba(92,64,39,0.12)] transition-[transform,background] hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none disabled:cursor-default disabled:opacity-40 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F5D284] dark:hover:bg-[#37312A]"
                  type="button"
                  onClick={() => goToScrollScene(activeScrollScene - 1)}
                  disabled={activeScrollScene === 0}
                  aria-label={text.previousPage}
                >
                  <ChevronLeftIcon className="size-[clamp(16px,2.2vw,20px)]" />
                </button>
                <span
                  className="text-center text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#5d4b3c] warm:text-[#3E3226] dark:text-[#E5DAC9]"
                  aria-live="polite"
                >
                  {`${text.page} ${activeScrollScene + 1} ${text.of} ${totalScrollScenes}`}
                </span>
                <button
                  className="grid size-[clamp(34px,5.2vw,40px)] shrink-0 cursor-pointer place-items-center rounded-full border border-[#dfcfb9] bg-white text-[#2b3c5e] shadow-[0_2px_0_rgba(92,64,39,0.12)] transition-[transform,background] hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none disabled:cursor-default disabled:opacity-40 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F5D284] dark:hover:bg-[#37312A]"
                  type="button"
                  onClick={() => goToScrollScene(activeScrollScene + 1)}
                  disabled={activeScrollScene >= totalScrollScenes - 1}
                  aria-label={text.nextPage}
                >
                  <ChevronRightIcon className="size-[clamp(16px,2.2vw,20px)]" />
                </button>
              </div>
            )}

            <div
              className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#e6dfd3] warm:bg-[#DFCA9E] dark:bg-[#2E2924]"
              role="progressbar"
              aria-label={text.progressTitle}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={percent}
            >
              <span
                className="block h-full rounded-[inherit] bg-[#315fce] transition-[width] duration-200 warm:bg-[#B3934E] dark:bg-[#EAB952]"
                style={{ width: `${percent}%` }}
              />
            </div>

            {activeMode === "readAlong" &&
              (recordedAudio ? (
                <RecordedAudioControls
                  key={`${story.id}-${audioLanguage}-${activeMode}`}
                  src={recordedAudio}
                  labels={text}
                  initialPosition={audioPosition}
                  onPositionChange={handleRecordedAudioPosition}
                  onPlaybackTime={handleRecordedAudioTime}
                  onComplete={handleRecordedAudioComplete}
                  onReadInstead={() => setActiveMode("read")}
                  suspendAudio={suspendAudio}
                  seekRequest={seekRequest}
                  toggleRequest={audioToggleRequest}
                  timingNotice={readAlongTimingNotice}
                />
              ) : (
                <p
                  className="mt-3 rounded-xl border border-[#dfcfb9] bg-[#fffaf2] px-4 py-3 text-center text-sm text-muted warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C]"
                  role="status"
                >
                  {text.storyReadAlongUnavailableHelp}
                </p>
              ))}
          </div>
        </div>
      </div>
      {storageError && (
        <p
          className="mt-3 mb-0 text-center text-xs text-[#9d5847]"
          role="status"
        >
          {text.saveProgressError}
        </p>
      )}

      {showCompletionModal && (
        <div
          className="dialog-backdrop-in fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(17,31,58,0.58)] p-4 backdrop-blur-[6px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-complete-heading"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCompletionModal(false);
            }
          }}
        >
          <div className="dialog-panel-in relative w-full max-w-[460px] overflow-hidden rounded-[28px] border-2 border-[#ebd6a5] bg-[#fffcf5] shadow-[0_28px_64px_rgba(24,18,10,0.34)] warm:border-[#C6A76E] warm:bg-[#F5EBD6] dark:border-[#5C492C] dark:bg-[#221D17]">
            <button
              type="button"
              onClick={() => setShowCompletionModal(false)}
              aria-label={text.cancel}
              className="absolute top-3.5 right-3.5 z-10 grid size-9 cursor-pointer place-items-center rounded-full border border-[#e6d3a5] bg-white/85 text-[#5b4728] transition-colors hover:bg-white warm:border-[#C6A76E] warm:bg-[#F2E6CE]/90 warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-[#564428] dark:bg-[#2E261D]/90 dark:text-[#EADBC1] dark:hover:bg-[#3A3024]"
            >
              <CloseIcon className="size-4.5" />
            </button>

            <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-[#fff0c2] via-[#fff7df] to-[#fffcf5] px-6 pt-7 pb-3 warm:from-[#EBD7A7] warm:via-[#F1E2BE] warm:to-[#F5EBD6] dark:from-[#3B2F1A] dark:via-[#2C2418] dark:to-[#221D17]">
              <CelebrationBurst />
              <div
                className="pointer-events-none absolute top-4 size-32 rounded-full bg-[#ffd966]/35 blur-2xl warm:bg-[#DBC282]/45 dark:bg-[#EAB952]/20"
                aria-hidden="true"
              />
              <FoxMascot
                pose={
                  hasStoryQuiz && !storyQuizRewarded
                    ? "encouraging"
                    : "celebrating"
                }
                className="relative mx-auto size-28 drop-shadow-[0_10px_18px_rgba(168,125,46,0.22)] max-compact:size-24"
                loading="eager"
              />
            </div>

            <div className="px-6 pt-1 pb-6 text-center max-compact:px-5 max-compact:pb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef0c3] px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#8a5c14] uppercase warm:bg-[#E7D3A3] warm:text-[#5B431E] dark:bg-[#3F3119] dark:text-[#F5D284]">
                <CheckCircleIcon className="size-3.5 shrink-0" />
                {text.completed}
              </span>

              <h2
                id="story-complete-heading"
                className="mt-2.5 mb-0 font-story text-2xl leading-snug font-extrabold text-[#2a2219] my:leading-[1.55] warm:text-[#2E251C] dark:text-[#F7EFE2] max-compact:text-xl"
              >
                {text.storyFinishedHeading}
              </h2>

              <p className="mt-1 mb-0 text-sm font-semibold text-[#6e5d4b] warm:text-[#6B5A45] dark:text-[#C5B8A5]">
                {getStoryTitle(story, storyLanguage)}
              </p>

              <div className="mt-3.5 rounded-2xl border border-[#cde6d1] bg-[#eefaf1] px-4 py-3 text-left text-xs leading-relaxed font-semibold text-[#234d33] my:leading-[1.75] warm:border-[#8BA879] warm:bg-[#E7D5B4]/80 warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#1E2C22] dark:text-[#DCECE0]">
                <span className="block text-[10.5px] font-extrabold tracking-wide text-[#1f6a3c] uppercase warm:text-[#6B5028] dark:text-[#EAB952]">
                  {text.companionName}
                </span>
                <p className="mt-0.5 mb-0">
                  “
                  {hasStoryQuiz && !storyQuizRewarded
                    ? text.companionStoryFinishQuiz
                    : text.companionStoryFinishDone}
                  ”
                </p>
                {!story.userCreated && (
                  <p className="mt-1.5 mb-0 text-[11.5px] opacity-90">
                    {learningOutcome?.maxStageReached
                      ? text.gardenMaxStageReachedNote
                      : hasStoryQuiz && !storyQuizRewarded
                        ? text.storyReadAlreadyEarnedTryQuiz
                        : text.storyReadRewardAlreadyEarned}
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                {typeof onOpenGarden === "function" && !story.userCreated && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCompletionModal(false);
                      onOpenGarden();
                    }}
                    className="inline-flex min-h-[clamp(36px,5.4vw,44px)] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#95c9a3] bg-[#eaf9ee] px-[clamp(14px,2.4vw,20px)] py-2 text-[clamp(11.5px,1.7vw,12px)] font-extrabold text-[#1f623a] shadow-[0_3px_0_rgba(38,118,68,0.16)] transition-[transform,background] hover:-translate-y-px hover:bg-[#daf3e1] active:translate-y-0 warm:border-[#8BA879] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] warm:hover:bg-[#B8CCA9] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA] dark:hover:bg-[#2B4234]"
                  >
                    <SproutIcon className="size-4 shrink-0" />
                    <span>{text.visitYourGarden}</span>
                    <ArrowRightIcon className="size-3.5 shrink-0" />
                  </button>
                )}
                {hasStoryQuiz ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCompletionModal(false);
                        onStartQuiz(story);
                      }}
                      className="inline-flex min-h-[clamp(38px,5.8vw,48px)] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#315fce] px-[clamp(14px,2.6vw,20px)] py-2 text-[clamp(12px,1.8vw,14px)] font-extrabold text-white shadow-[0_4px_0_#224499,0_10px_20px_rgba(49,95,206,0.22)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#264eaf] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666]"
                    >
                      <HelpCircleIcon className="size-[clamp(15px,2.1vw,18px)] shrink-0" />
                      <span>{text.startQuiz}</span>
                      <ArrowRightIcon className="size-4 shrink-0" />
                    </button>
                    <div className="grid grid-cols-2 gap-[clamp(8px,1.5vw,10px)]">
                      <button
                        type="button"
                        onClick={restartStory}
                        className="inline-flex min-h-[clamp(36px,5.4vw,44px)] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#e3cfa2] bg-white px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#5a4424] shadow-[0_2px_0_rgba(145,112,50,0.12)] transition-[transform,background] hover:-translate-y-px hover:bg-[#fff7e2] active:translate-y-px active:shadow-none warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-[#564428] dark:bg-[#2E261D] dark:text-[#EADBC1] dark:hover:bg-[#3A3024]"
                      >
                        <RewindIcon className="size-3.5 shrink-0" />
                        <span>{text.readAgain}</span>
                      </button>
                      <button
                        type="button"
                        onClick={onBack}
                        className="inline-flex min-h-[clamp(36px,5.4vw,44px)] cursor-pointer items-center justify-center rounded-full border border-[#e6d6b5] bg-[#fff9ec] px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-bold text-[#6e5a3e] transition-colors hover:bg-[#fff2d2] warm:border-[#C6A76E]/80 warm:bg-[#F2E6CE] warm:text-[#4F4031] warm:hover:bg-[#E7D5B4] dark:border-[#4A3C26] dark:bg-[#282119] dark:text-[#CFC0A7] dark:hover:bg-[#342B20]"
                      >
                        {text.backToStories}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onBack}
                      className="inline-flex min-h-[clamp(38px,5.8vw,48px)] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#315fce] px-[clamp(14px,2.6vw,20px)] py-2 text-[clamp(12px,1.8vw,14px)] font-extrabold text-white shadow-[0_4px_0_#224499,0_10px_20px_rgba(49,95,206,0.22)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#264eaf] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666]"
                    >
                      <span>{text.backToStories}</span>
                    </button>
                    <button
                      type="button"
                      onClick={restartStory}
                      className="inline-flex min-h-[clamp(36px,5.4vw,44px)] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#e3cfa2] bg-white px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#5a4424] shadow-[0_2px_0_rgba(145,112,50,0.12)] transition-[transform,background] hover:-translate-y-px hover:bg-[#fff7e2] active:translate-y-px active:shadow-none warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-[#564428] dark:bg-[#2E261D] dark:text-[#EADBC1] dark:hover:bg-[#3A3024]"
                    >
                      <RewindIcon className="size-3.5 shrink-0" />
                      <span>{text.readAgain}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <LearningRewardModal
        open={showLearningRewardModal}
        reward={learningOutcome?.reward}
        companion={learningOutcome?.companion}
        completedLearningCount={
          learningOutcome?.reward?.learningNumber ||
          learningOutcome?.unlockedStageCount ||
          completedLearningCount
        }
        story={story}
        activityType="read"
        language={language}
        text={text}
        onVisitGarden={onOpenGarden}
        onStartQuiz={hasStoryQuiz ? () => onStartQuiz(story) : undefined}
        onClose={() => setShowLearningRewardModal(false)}
      />
    </section>
  );
}
