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
import RecordedAudioControls from "../components/RecordedAudioControls.jsx";
import LanguageSwitcher from "../components/LanguageSwitcher.jsx";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeadphonesIcon,
  PagesIcon,
  ScrollIcon,
  SlidersIcon,
  SparklesIcon,
} from "../components/Icons.jsx";
import {
  getReadingProgress,
  saveReadingProgress,
} from "../lib/readingProgress.js";
import { awardStoryCompletionPoints, STORY_COMPLETION_POINTS } from "../lib/points.js";
import {
  findTimingSegmentAtTime,
  mapTimingSegmentsToText,
} from "../lib/readAlongTiming.js";
import {
  getStoryPageImage,
  getStoryPages,
  getStoryTitle,
} from "../lib/storyContent.js";

const MIN_TEXT_SIZE = 1.2;
const DEFAULT_TEXT_SIZE = 1.35;
const MAX_TEXT_SIZE = 1.5;
const TEXT_SIZE_OPTIONS = [MIN_TEXT_SIZE, DEFAULT_TEXT_SIZE, MAX_TEXT_SIZE];
const READER_FONT_KEY = "story-library-reader-font";
const READER_FONT_FAMILIES = {
  sans: '"Nunito", "Noto Sans Myanmar", system-ui, -apple-system, "Segoe UI", "Myanmar Text", "Pyidaungsu", sans-serif',
  serif: '"Lora", "Noto Serif Myanmar", Georgia, "Myanmar Text", "Pyidaungsu", serif',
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
const backButtonClasses =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-start gap-2 rounded-full border border-[#d6e0f0] bg-white px-4 py-2 text-sm font-extrabold leading-[1.4] text-[#253b69] shadow-[0_3px_0_rgba(38,65,120,0.1)] transition-[transform,background,border-color,box-shadow] hover:-translate-y-px hover:border-[#315fce]/45 hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:shadow-[0_3px_0_rgba(133,116,95,0.16)] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-card dark:text-green-dark dark:hover:bg-[#28334e] max-compact:px-3.5 max-compact:text-[13px]";
const bookClasses = [
  "relative isolate grid min-h-0 grid-cols-[minmax(0,1fr)_12px_minmax(0,1fr)] items-stretch [transform-style:preserve-3d] rounded-[20px] ring-[5px] ring-[#d6c7b8] drop-shadow-[0_16px_26px_rgba(68,54,41,0.18)] warm:ring-[#D9BC83] dark:ring-[#29343e]",
  "before:pointer-events-none before:absolute before:-z-10 before:inset-[5px_1px_0] before:rounded-[16px_19px_19px_16px] before:border before:border-[#b7a391] before:bg-[#d6c7b8] before:shadow-[0_7px_12px_rgba(67,52,38,0.14)] before:content-[''] warm:before:border-[#D9BC83] warm:before:bg-[#E8D39A]",
  "after:pointer-events-none after:absolute after:-z-10 after:right-[6px] after:bottom-1 after:left-[6px] after:h-[14px] after:rounded-[0_0_12px_12px] after:bg-[repeating-linear-gradient(to_bottom,_#fffaf2_0_2px,_#ded2c4_2px_3px)] after:content-[''] warm:after:bg-[repeating-linear-gradient(to_bottom,_#FFF8E9_0_2px,_#D9BC83_2px_3px)]",
  "dark:before:border-[#56616d] dark:before:bg-[#29343e] dark:after:bg-[repeating-linear-gradient(to_bottom,_#26313b_0_2px,_#18212a_2px_3px)]",
  "max-compact:grid-cols-1",
].join(" ");
const bookPaperClasses =
  "relative min-w-0 border border-[rgba(130,100,75,0.2)] bg-[#fffaf2] warm:border-[#D9BC83] warm:bg-[#FFF8E9] dark:border-line dark:bg-reader-paper";
const bookPageClasses = "min-h-0";
const flipBookStyle = { height: "100%", width: "100%" };
const sidebarGroupClasses =
  "grid gap-2 border-t border-[#e5d9ca] px-1 py-3 first:border-t-0 first:pt-0 warm:border-[#D9BC83] dark:border-line max-compact:px-0.5 max-compact:py-[10px]";
const sidebarLabelClasses =
  "text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#7c6550] warm:text-[#85745F] dark:text-[#a8b6d1]";
const sidebarOptionActiveClasses =
  "border-[#315fce] bg-[#e6eeff] text-[#22459c] warm:border-[#A5C096] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#83a9ff] dark:bg-[#2f4575] dark:text-[#eef3ff]";
const sidebarOptionIdleClasses =
  "border-[#dfcfb9] bg-white text-[#57473a] hover:border-[#315fce]/45 hover:bg-[#f5f8ff] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#26324a] dark:text-[#cad6ee] dark:hover:border-[#83a9ff]/45 dark:hover:bg-[#303f5d]";
const sidebarButtonClasses =
  "min-w-0 min-h-10 flex-1 cursor-pointer rounded-xl border px-2 py-2 text-xs font-bold transition-[transform,background,border-color,color] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] disabled:cursor-default disabled:opacity-50 max-compact:px-1";

const MAX_LINES_PER_PAGE = 4;
const PAGINATION_FONT_SIZE = MAX_TEXT_SIZE * 16;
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
      if (
        previous &&
        !segment.isWordLike &&
        !/^\s/u.test(segment.segment)
      ) {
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

function createStoryTextMeasurer(language, fontFamily) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.font = `${PAGINATION_FONT_SIZE}px ${fontFamily || READER_FONT_FAMILIES.sans}`;
  return (value) => context.measureText(value).width;
}

function paginateStoryPages(sourcePages, contentWidth, language, fontFamily) {
  const normalizedPages = sourcePages.map((page) =>
    page.replace(/\s+/gu, " ").trim(),
  );
  const sourceRanges = [];
  let fullText = "";

  normalizedPages.forEach((page, sourceIndex) => {
    if (sourceIndex > 0) fullText += " ";
    const start = fullText.length;
    fullText += page;
    sourceRanges.push({ start, end: fullText.length, sourceIndex });
  });

  if (!fullText) return { fullText, pages: [], pageOffsets: [], sourceIndices: [] };

  const availableWidth = Math.max((contentWidth || 280) * 0.88, 140);
  const measure = createStoryTextMeasurer(language, fontFamily);
  const tokens = getStoryLineTokens(fullText, language);
  const pageRanges = [];
  let pageStart = 0;
  let lineCount = 1;
  let lineWidth = 0;

  const addPage = (end) => {
    let start = pageStart;
    let trimmedEnd = end;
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

  tokens.forEach((token) => {
    const isWhitespace = /^\s+$/u.test(token.segment);
    const tokenWidth = measure
      ? measure(token.segment)
      : token.segment.length * PAGINATION_FONT_SIZE * (language === "my" ? 0.9 : 0.55);
    const wraps =
      !isWhitespace && lineWidth > 0 && lineWidth + tokenWidth > availableWidth;

    if (wraps) {
      if (lineCount >= MAX_LINES_PER_PAGE) {
        addPage(token.index);
        pageStart = token.index;
        lineCount = 1;
        lineWidth = 0;
      } else {
        lineCount += 1;
        lineWidth = 0;
      }
    }

    lineWidth += tokenWidth;
  });

  addPage(fullText.length);
  return {
    fullText,
    pages: pageRanges.map((range) => range.text),
    pageOffsets: pageRanges.map((range) => range.start),
    sourceIndices: pageRanges.map((range) => range.sourceIndex),
  };
}

function getInitialReaderTextWidth() {
  if (typeof window === "undefined") return 280;
  const viewportWidth = window.innerWidth;
  const singlePageLayout =
    typeof window.matchMedia === "function" &&
    window.matchMedia(SINGLE_PAGE_LAYOUT_QUERY).matches;
  const initialBookSize = getReaderBookSize(
    Math.max(180, viewportWidth - 48),
    window.innerHeight,
    singlePageLayout,
  );
  const textInset = Math.min(44, Math.max(22, viewportWidth * 0.07));
  return Math.max(140, initialBookSize.pageWidth - textInset * 2);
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
    : { pageWidth: 620, pageHeight: 610, maxPageWidth: 650, maxPageHeight: 610 };
  const pageRatio = design.pageWidth / design.pageHeight;
  const maxPageHeight = Math.min(
    design.maxPageHeight,
    Math.max(420, viewportHeight * 0.68),
  );
  const widthLimit = singlePageLayout ? availableWidth : availableWidth / 2;
  const pageWidth = Math.floor(
    Math.max(
      180,
      Math.min(design.maxPageWidth, widthLimit, maxPageHeight * pageRatio),
    ),
  );
  const pageHeight = Math.round(pageWidth / pageRatio);

  return {
    pageWidth,
    pageHeight,
    width: pageWidth * (singlePageLayout ? 1 : 2),
    height: pageHeight,
  };
}

function getInitialReaderBookSize() {
  if (typeof window === "undefined") {
    return getReaderBookSize(360, 720, true);
  }
  return getReaderBookSize(
    Math.max(180, window.innerWidth - 48),
    window.innerHeight,
    getIsSinglePageLayout(),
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
  const seek = () => onSeek(segment, pageIndex);
  const wordSpacing = isBurmese ? "" : "-mx-[0.14em] px-[0.14em]";

  return (
    <button
      className="inline cursor-pointer appearance-none rounded-[0.15em] border-0 bg-transparent p-0 font-[inherit] leading-[inherit] text-left text-inherit underline decoration-transparent underline-offset-2 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      type="button"
      data-reader-timing-segment={segmentIndex}
      aria-label={`${seekLabel}: ${text}`}
      onClick={seek}
    >
      <mark
        data-reader-timing-mark="true"
        className={`${wordSpacing} [box-decoration-break:clone] [-webkit-box-decoration-break:clone] transition-colors duration-[120ms] ease-out motion-reduce:transition-none rounded-[0.16em] bg-transparent text-inherit`}
      >
        {text}
      </mark>
    </button>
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
  onLanguageChange,
  onThemeChange,
  onBack,
  suspendAudio = false,
}) {
  const [storyLanguage, setStoryLanguage] = useState(language);
  useEffect(() => {
    setStoryLanguage(language);
  }, [language]);
  const sourcePages = useMemo(
    () => getStoryPages(story, storyLanguage),
    [story, storyLanguage],
  );
  const audioLanguage = story.userCreated
    ? story.language || storyLanguage
    : storyLanguage;
  const [pageTextWidth, setPageTextWidth] = useState(
    getInitialReaderTextWidth,
  );
  const [isSinglePageLayout, setIsSinglePageLayout] = useState(
    getIsSinglePageLayout,
  );
  const [readerFont, setReaderFont] = useState(readSavedReaderFont);
  const [fontsVersion, setFontsVersion] = useState(0);
  const activeFontFamily = READER_FONT_FAMILIES[readerFont] || READER_FONT_FAMILIES.sans;
  const pagination = useMemo(
    () =>
      paginateStoryPages(
        sourcePages,
        pageTextWidth,
        audioLanguage,
        activeFontFamily,
      ),
    [activeFontFamily, audioLanguage, fontsVersion, pageTextWidth, sourcePages],
  );
  const { fullText: fullStoryText, pages, pageOffsets, sourceIndices } =
    pagination;
  const totalPages = pages.length;
  const pageSourceIndices = sourceIndices;
  const recordedAudio = story.audioFiles?.[audioLanguage];
  const timingUrl = story.timingFiles?.[audioLanguage];
  const [currentPage, setCurrentPage] = useState(0);
  const [pageJumpValue, setPageJumpValue] = useState("1");
  const [textSize, setTextSize] = useState(DEFAULT_TEXT_SIZE);
  const [completed, setCompleted] = useState(false);
  const [activeMode, setActiveMode] = useState(mode);
  const [preferredLayoutMode, setPreferredLayoutMode] = useState("pages");
  const layoutMode =
    activeMode === "readAlong" ? "pages" : preferredLayoutMode;
  const [controlsCollapsed, setControlsCollapsed] = useState(true);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [loadedProgressKey, setLoadedProgressKey] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [completionPoints, setCompletionPoints] = useState(null);
  const [timingSegments, setTimingSegments] = useState([]);
  const [timingStatus, setTimingStatus] = useState("missing");
  const [seekRequest, setSeekRequest] = useState(null);
  const [audioPosition, setAudioPosition] = useState(0);
  const [bookSize, setBookSize] = useState(getInitialReaderBookSize);
  const bookRef = useRef(null);
  const flipBookRef = useRef(null);
  const controlsRef = useRef(null);
  const controlsButtonRef = useRef(null);
  const pageFlipResizeTimeoutRef = useRef(0);
  const textWidthResizeTimeoutRef = useRef(0);
  const hasMeasuredTextWidthRef = useRef(false);
  const pageElementsRef = useRef([]);
  const lastSegmentRef = useRef(-1);
  const paginationAnchorRef = useRef(null);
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
    marks.forEach((mark) => {
      mark.style.backgroundColor = "transparent";
      mark.style.backgroundImage = `linear-gradient(to bottom, transparent 0.1em, ${isDark ? "#f2cf5e" : "#f4d574"} 0.1em calc(100% - 0.1em), transparent calc(100% - 0.1em))`;
      mark.style.backgroundRepeat = "no-repeat";
      mark.style.backgroundSize = "100% 100%";
      mark.style.color = isDark ? "#202819" : "#27311f";
    });
    activeTimedMarksRef.current = marks;
  }, []);
  const progressKey = `${story.id}:${audioLanguage}`;
  const pageBookLayoutClasses =
    layoutMode === "pages"
      ? isSinglePageLayout
        ? "grid-rows-1"
        : ""
      : "";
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
      const horizontalTextInset = Math.min(44, Math.max(22, window.innerWidth * 0.07));
      const measuredTextWidth = Math.max(
        140,
        Math.floor(measuredBookSize.pageWidth - horizontalTextInset * 2),
      );
      if (!hasMeasuredTextWidthRef.current || !pageFlip) {
        hasMeasuredTextWidthRef.current = true;
        window.clearTimeout(textWidthResizeTimeoutRef.current);
        setPageTextWidth((width) =>
          width === measuredTextWidth ? width : measuredTextWidth,
        );
      } else {
        window.clearTimeout(textWidthResizeTimeoutRef.current);
        textWidthResizeTimeoutRef.current = window.setTimeout(() => {
          setPageTextWidth((width) =>
            width === measuredTextWidth ? width : measuredTextWidth,
          );
        }, 160);
      }

      const desiredMinWidth = singlePageLayout
        ? Math.max(150, Math.floor(measuredBookSize.pageWidth / 2) + 1)
        : Math.max(150, Math.min(360, measuredBookSize.pageWidth - 1));
      if (pageFlip) {
        const minimumBookHeight = Math.min(420, measuredBookSize.height);
        const desiredSettings = {
          width: singlePageLayout ? 430 : 620,
          height: singlePageLayout ? 540 : 610,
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

  useLayoutEffect(() => {
    const modelKey = `${story.id}:${storyLanguage}`;
    const previous = paginationAnchorRef.current;
    if (
      previous?.modelKey === modelKey &&
      (previous.width !== pageTextWidth || previous.font !== readerFont)
    ) {
      const previousOffset = previous.offsets[previous.currentPage] || 0;
      const matchingPage = pages.findIndex(
        (page, index) =>
          previousOffset >= pageOffsets[index] &&
          previousOffset < pageOffsets[index] + page.length,
      );
      if (matchingPage >= 0 && matchingPage !== currentPage) {
        setCurrentPage(matchingPage);
      }
    }

    paginationAnchorRef.current = {
      modelKey,
      width: pageTextWidth,
      font: readerFont,
      offsets: pageOffsets,
      currentPage,
    };
  }, [currentPage, pageOffsets, pageTextWidth, pages, readerFont, story.id, storyLanguage]);

  useEffect(() => {
    if (layoutMode !== "pages") return;
    const pageFlip = flipBookRef.current?.pageFlip?.();
    if (!pageFlip) return;
    const targetPage = isSinglePageLayout
      ? currentPage
      : Math.floor(currentPage / 2) * 2;
    if (pageFlip.getCurrentPageIndex() !== targetPage) {
      pageFlip.turnToPage(targetPage);
    }
  }, [currentPage, isSinglePageLayout, layoutMode, pages.length]);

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
        const savedPage = Number.isInteger(record?.lastPosition)
          ? record.lastPosition
          : 0;
        const savedSourcePage = Number.isInteger(record?.sourcePageIndex)
          ? record.sourcePageIndex
          : savedPage;
        const savedOffsetPage = Number.isInteger(record?.lastTextOffset)
          ? pageOffsets.findIndex(
              (pageStart, index) =>
                record.lastTextOffset >= pageStart &&
                record.lastTextOffset < pageStart + pages[index].length,
            )
          : -1;
        const savedIndexPage =
          record?.totalPages === totalPages &&
          savedPage >= 0 &&
          savedPage < totalPages &&
          pageSourceIndices[savedPage] === savedSourcePage
            ? savedPage
            : -1;
        const sourcePageMatch = pageSourceIndices.findIndex(
          (sourceIndex) => sourceIndex === savedSourcePage,
        );
        let restoredPage = Math.min(
          Math.max(savedPage, 0),
          Math.max(totalPages - 1, 0),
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
          restoredPage = totalPages - 1;
        }
        setCurrentPage(restoredPage);
        setCompleted(
          Boolean(record?.completed && restoredPage >= totalPages - 1),
        );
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
  }, [
    audioLanguage,
    pageOffsets,
    pageSourceIndices,
    pages,
    progressKey,
    story.id,
    totalPages,
  ]);

  useEffect(() => {
    if (
      !completed ||
      !progressLoaded ||
      loadedProgressKey !== progressKey ||
      totalPages === 0
    ) return undefined;

    let active = true;
    awardStoryCompletionPoints(story.id)
      .then((result) => {
        if (active) setCompletionPoints({ storyId: story.id, ...result });
      })
      .catch(() => {
        if (active) setCompletionPoints({ storyId: story.id, error: true });
      });

    return () => {
      active = false;
    };
  }, [completed, loadedProgressKey, progressKey, progressLoaded, story.id, totalPages]);

  useEffect(() => {
    setActiveMode(mode);
  }, [mode, story.id]);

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

  const updatePageFromScroll = useCallback(() => {
    if (layoutMode !== "scroll") return;
    const marker = window.innerHeight * 0.38;
    let visiblePage = totalPages - 1;
    for (let index = 0; index < pageElementsRef.current.length; index += 1) {
      const pageElement = pageElementsRef.current[index];
      if (pageElement && pageElement.getBoundingClientRect().bottom > marker) {
        visiblePage = index;
        break;
      }
    }
    setCurrentPage((page) => (page === visiblePage ? page : visiblePage));
    if (visiblePage === totalPages - 1) setCompleted(true);
  }, [layoutMode, totalPages]);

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
    if (layoutMode !== "scroll") return undefined;
    const frame = window.requestAnimationFrame(() => {
      pageElementsRef.current[currentPage]?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [layoutMode]);

  useEffect(() => {
    if (
      !progressLoaded ||
      loadedProgressKey !== progressKey ||
      totalPages === 0
    )
      return undefined;
    let active = true;
    const record = {
      storyId: story.id,
      lastPosition: completed ? totalPages - 1 : currentPage,
      lastTextOffset: pageOffsets[currentPage] ?? 0,
      sourcePageIndex: pageSourceIndices[currentPage] ?? currentPage,
      completed,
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
    loadedProgressKey,
    pageOffsets,
    progressKey,
    progressLoaded,
    pageSourceIndices,
    recordedAudio,
    story.id,
    totalPages,
  ]);

  const goToPage = (nextPage) => {
    const boundedPage = Math.min(
      Math.max(nextPage, 0),
      Math.max(totalPages - 1, 0),
    );
    setCurrentPage(boundedPage);
    if (boundedPage === totalPages - 1) setCompleted(true);
    if (layoutMode === "scroll") {
      window.requestAnimationFrame(() =>
        pageElementsRef.current[boundedPage]?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      );
    }
  };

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
    goToPage(requestedPage - 1);
  };

  const spreadStartPage = isSinglePageLayout
    ? currentPage
    : Math.floor(currentPage / 2) * 2;

  const goToSpread = (direction) => {
    const pageFlip = flipBookRef.current?.pageFlip?.();
    if (pageFlip) {
      if (direction > 0) pageFlip.flipNext("bottom");
      else pageFlip.flipPrev("bottom");
      return;
    }
    const pageStep = isSinglePageLayout ? 1 : 2;
    setCurrentPage((page) =>
      Math.min(
        Math.max(page + direction * pageStep, 0),
        Math.max(totalPages - 1, 0),
      ),
    );
  };

  const handlePageFlip = useCallback(
    (event) => {
      const pageIndex = Number(event?.data);
      if (Number.isInteger(pageIndex)) {
        setCurrentPage(Math.min(Math.max(pageIndex, 0), totalPages - 1));
      }
    },
    [totalPages],
  );

  const handleBookInit = useCallback(
    (event) => {
      const pageIndex = Number(event?.data?.page);
      if (Number.isInteger(pageIndex)) {
        setCurrentPage(Math.min(Math.max(pageIndex, 0), totalPages - 1));
      }
    },
    [totalPages],
  );

  const handleBookOrientation = useCallback(() => {
    window.requestAnimationFrame(() => {
      const pageIndex = flipBookRef.current?.pageFlip?.()?.getCurrentPageIndex();
      if (Number.isInteger(pageIndex)) {
        setCurrentPage(Math.min(Math.max(pageIndex, 0), totalPages - 1));
      }
    });
  }, [totalPages]);

  const handleRecordedAudioComplete = useCallback(() => {
    setAudioPosition(0);
    setCurrentPage(totalPages - 1);
    setCompleted(true);
    if (layoutMode === "scroll") {
      window.requestAnimationFrame(() =>
        pageElementsRef.current[totalPages - 1]?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      );
    }
  }, [layoutMode, totalPages]);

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
      layoutMode,
      pageOffsets,
      pages,
      timingSegments,
      timingStatus,
      updateActiveTimedHighlight,
    ],
  );

  const readerInteractionRef = useRef({ layoutMode, timingSegments });
  readerInteractionRef.current = { layoutMode, timingSegments };
  const seekToSegment = useCallback(
    (segment, pageIndex) => {
      const segmentIndex = readerInteractionRef.current.timingSegments.indexOf(segment);
      lastSegmentRef.current = segmentIndex;
      setCurrentPage(pageIndex);
      updateActiveTimedHighlight(segmentIndex);
      setSeekRequest({ seconds: segment.start, requestedAt: Date.now() });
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

  const renderPageContent = (pageText, pageIndex) => {
    const sourcePageIndex = pageSourceIndices[pageIndex] ?? pageIndex;
    const pageImage = getStoryPageImage(story, sourcePageIndex, storyLanguage);
    return (
      <div className="grid h-full min-h-0 grid-rows-[1fr_1fr]">
        <div className="grid min-h-0 place-items-stretch overflow-hidden border-b border-[#eadcc8]/85 dark:border-line/70">
          <img
            className="h-full max-h-full w-full max-w-none rounded-none object-cover"
            data-reader-page-illustration="true"
            src={pageImage}
            alt=""
          />
        </div>
        <div className="mx-auto flex min-h-0 w-full max-w-[700px] flex-col px-[clamp(22px,6vw,44px)] pt-8 pb-3 max-compact:pt-5 max-compact:pb-1.5">
          <p
            lang={audioLanguage === "my" ? "my" : "en"}
            className={`my-0 min-h-0 w-full flex-1 overflow-hidden whitespace-pre-line text-[#2d221b] warm:text-[#2B2623] dark:text-reader-ink ${audioLanguage === "my" ? "leading-[1.52] max-compact:leading-[1.42]" : "leading-[1.42] max-compact:leading-[1.34]"}`}
            style={{
              fontSize: `${textSize}rem`,
              fontFamily: activeFontFamily,
            }}
          >
            {textForPage(pageText, pageIndex)}
          </p>
          {layoutMode === "pages" && (
            <div
              className="mt-auto flex min-h-8 shrink-0 items-center gap-3 pt-2 max-compact:min-h-6 max-compact:gap-2 max-compact:pt-1"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-[#dfd0bc] dark:bg-[#495368]" />
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f5e1c6] text-xs font-extrabold leading-none text-[#5a3f2c] dark:bg-[#2d3952] dark:text-[#dce6ff] max-compact:size-6 max-compact:text-[11px]">
                {pageIndex + 1}
              </span>
              <span className="h-px flex-1 bg-[#dfd0bc] dark:bg-[#495368]" />
            </div>
          )}
        </div>
      </div>
    );
  };

  const pageContentNodes = useMemo(
    () => pages.map((pageText, pageIndex) => renderPageContent(pageText, pageIndex)),
    [
      activeFontFamily,
      activeMode,
      audioLanguage,
      layoutMode,
      pageOffsets,
      pageSourceIndices,
      pages,
      pageTimingSegments,
      recordedAudio,
      seekToSegment,
      story,
      storyLanguage,
      text.seekToSegment,
      textSize,
    ],
  );

  const flipBookPages = useMemo(
    () =>
      pageContentNodes.map((pageContent, index) => {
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
      }),
    [isSinglePageLayout, pageContentNodes, story.id, text.of, text.page, totalPages],
  );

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
  const percent = totalPages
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
        <button className={backButtonClasses} type="button" onClick={onBack}>
          {"\u2190"} {text.backToStories}
        </button>
        <p>{text.readerUnavailable}</p>
      </section>
    );
  }

  if (!progressLoaded || loadedProgressKey !== progressKey) {
    return (
      <section className={readerPageClasses}>
        <button className={backButtonClasses} type="button" onClick={onBack}>
          {"\u2190"} {text.backToStories}
        </button>
        <p
          className="grid min-h-[350px] place-content-center text-center text-muted"
          role="status"
        >
          {text.progressLoading}
        </p>
      </section>
    );
  }

  const activeBookWidth =
    layoutMode === "scroll" ? bookSize.pageWidth : bookSize.width;
  const bookAlignedStyle = {
    width: `${activeBookWidth}px`,
    maxWidth: "100%",
    marginInline: "auto",
  };

  return (
    <section className={readerPageClasses} aria-labelledby="reader-title">
      <div
        className="mb-3 flex flex-wrap items-center justify-between gap-3 max-compact:mb-2.5"
        style={bookAlignedStyle}
      >
        <button className={backButtonClasses} type="button" onClick={onBack}>
          <ArrowLeftIcon className="size-4" /> {text.backToStories}
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5 max-compact:justify-start">
          <h1
            id="reader-title"
            className="m-0 truncate font-story text-lg font-bold text-green-dark max-compact:text-base"
          >
            {getStoryTitle(story, storyLanguage)}
          </h1>
          {activeMode === "readAlong" && (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e6eeff] px-2.5 py-1 text-[11px] font-extrabold text-[#22459c] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:bg-[#2a3b61] dark:text-[#dce6ff]">
              <HeadphonesIcon className="size-3.5" />
              {text.storyModeReadAlong}
            </span>
          )}
          {story.userCreated && (
            <span className="shrink-0 rounded-full bg-[#eef3eb] px-2.5 py-1 text-[11px] font-extrabold text-[#456f51] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:bg-[#284230] dark:text-[#d6ebd8]">
              {text.writtenByYou}
            </span>
          )}
        </div>
      </div>
      <div className="relative mt-2 max-tablet:grid max-tablet:grid-cols-[minmax(0,1fr)] max-tablet:gap-3">
        <div className="min-w-0">
          <div className="relative [perspective:1500px] px-[5px] pt-1 pb-5 max-compact:[perspective:1000px] max-compact:px-0 max-compact:pt-1 max-compact:pb-4">
            <div
              ref={bookRef}
              data-reader-single-page={isSinglePageLayout ? "true" : "false"}
              className={`reader-book-frame ${bookClasses} ${pageBookLayoutClasses}`}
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
                  ref={flipBookRef}
                  className="h-full w-full"
                  style={flipBookStyle}
                  width={isSinglePageLayout ? 430 : 620}
                  height={isSinglePageLayout ? 540 : 610}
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
                  swipeDistance={24}
                  onFlip={handlePageFlip}
                  onInit={handleBookInit}
                  onChangeOrientation={handleBookOrientation}
                >
                  {flipBookPages}
                </HTMLFlipBook>
              ) : (
                <article
                  className={`${bookPaperClasses} ${bookPageClasses} col-span-full row-start-1 min-h-0 rounded-[18px] shadow-[inset_0_0_0_4px_rgba(195,169,140,0.12)] max-compact:rounded-[14px]`}
                  style={{ padding: 0, overflow: "hidden" }}
                  aria-label={getStoryTitle(story, storyLanguage)}
                >
                  <div
                    className="grid max-w-none gap-0"
                  >
                    {pageContentNodes.map((pageContent, index) => (
                      <section
                        ref={(element) => {
                          pageElementsRef.current[index] = element;
                        }}
                        className="min-h-0 scroll-mt-28 max-compact:scroll-mt-[110px]"
                        style={{ height: `${bookSize.pageHeight}px` }}
                        key={`${story.id}-page-${index}`}
                        aria-label={`${text.page} ${index + 1} ${text.of} ${totalPages}`}
                        aria-current={
                          index === currentPage ? "true" : undefined
                        }
                      >
                        {pageContent}
                      </section>
                    ))}
                  </div>
                </article>
              )}
              <aside
                ref={controlsRef}
                className={`${layoutMode === "scroll" ? "sticky top-3 z-30 col-span-full row-start-1 mr-2 justify-self-end self-start" : "absolute top-3 -right-5 z-30 max-tablet:top-2 max-tablet:right-2"} grid justify-items-end gap-2`}
                aria-label={text.readerControls}
              >
                <button
                  ref={controlsButtonRef}
                  className={`grid size-10 cursor-pointer place-items-center rounded-full border text-lg shadow-[0_6px_16px_rgba(36,52,82,0.18)] backdrop-blur-sm transition-[transform,background,border-color,color] duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${!controlsCollapsed ? "border-[#315fce] bg-[#315fce] text-white warm:border-[#A5C096] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#83a9ff] dark:bg-[#416fda]" : "border-[#dfcfb9] bg-[#fffaf2]/95 text-[#3b4b6b] hover:border-[#315fce]/50 hover:bg-[#f2f6ff] warm:border-[#D9BC83] warm:bg-[#FFF8E9]/95 warm:text-[#3E3226] warm:hover:border-[#C7AA63] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#1e273c]/95 dark:text-[#eef3ff] dark:hover:bg-[#2a3652]"}`}
                  type="button"
                  onClick={() => setControlsCollapsed((collapsed) => !collapsed)}
                  aria-label={
                    controlsCollapsed ? text.expandControls : text.minimizeControls
                  }
                  title={text.readerControls}
                  aria-expanded={!controlsCollapsed}
                  aria-controls="reader-controls-panel"
                >
                  <SlidersIcon className="size-5" />
                </button>
                {!controlsCollapsed && (
                  <div
                    id="reader-controls-panel"
                    className="grid max-h-[min(70vh,520px)] w-[min(308px,calc(100vw-32px))] gap-1 overflow-y-auto rounded-[20px] border border-[#dfcfb9] bg-[#fffaf2]/98 p-4 text-[#2c221b] shadow-[0_14px_34px_rgba(31,42,68,0.22)] backdrop-blur-md warm:border-[#D9BC83] warm:bg-[#FFF8E9]/98 warm:text-[#3E3226] dark:border-line dark:bg-[#1e273c]/98 dark:text-[#eef3ff] max-compact:p-3"
                    aria-label={text.readerControls}
                  >
                    <section className={sidebarGroupClasses}>
                      <span className={sidebarLabelClasses}>{text.language}</span>
                      <LanguageSwitcher
                        text={text}
                        language={storyLanguage}
                        onChange={setStoryLanguage}
                        large
                      />
                    </section>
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
                            onClick={() => setTextSize(size)}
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
                  </div>
                )}
              </aside>
              {layoutMode === "pages" && (
                <>
                  <button
                    className="absolute -left-7 top-1/2 z-20 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-[#dfcfb9] bg-[#fffaf2]/95 text-[#2b3c5e] shadow-[0_4px_0_rgba(92,64,39,0.16),0_8px_18px_rgba(36,52,82,0.16)] backdrop-blur-sm transition-[transform,background,border-color,box-shadow] hover:scale-105 hover:border-[#315fce]/55 hover:bg-[#f2f6ff] active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:scale-100 warm:border-[#D9BC83] warm:bg-[#FFF8E9]/95 warm:text-[#3E3226] warm:hover:border-[#C7AA63] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#1e273c]/95 dark:text-[#eef3ff] dark:shadow-[0_4px_0_rgba(0,0,0,0.35)] dark:hover:border-[#83a9ff]/55 dark:hover:bg-[#2a3652] max-tablet:left-2 max-tablet:size-11"
                    type="button"
                    onClick={() => goToSpread(-1)}
                    disabled={previousPageDisabled}
                    aria-label={text.previousPage}
                  >
                    <ChevronLeftIcon className="size-6" />
                  </button>
                  <button
                    className="absolute -right-7 top-1/2 z-20 grid size-12 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-2 border-[#dfcfb9] bg-[#fffaf2]/95 text-[#2b3c5e] shadow-[0_4px_0_rgba(92,64,39,0.16),0_8px_18px_rgba(36,52,82,0.16)] backdrop-blur-sm transition-[transform,background,border-color,box-shadow] hover:scale-105 hover:border-[#315fce]/55 hover:bg-[#f2f6ff] active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:scale-100 warm:border-[#D9BC83] warm:bg-[#FFF8E9]/95 warm:text-[#3E3226] warm:hover:border-[#C7AA63] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#1e273c]/95 dark:text-[#eef3ff] dark:shadow-[0_4px_0_rgba(0,0,0,0.35)] dark:hover:border-[#83a9ff]/55 dark:hover:bg-[#2a3652] max-tablet:right-2 max-tablet:size-11"
                    type="button"
                    onClick={() => goToSpread(1)}
                    disabled={nextPageDisabled}
                    aria-label={text.nextPage}
                  >
                    <ChevronRightIcon className="size-6" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div style={bookAlignedStyle}>
            {layoutMode === "pages" &&
              activeMode === "read" &&
              spreadEndPage === totalPages - 1 &&
              !completed && (
                <div className="mb-3 flex justify-center">
                  <button
                    className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-0 bg-[#2f8f5b] px-6 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#206941,0_8px_18px_rgba(47,143,91,0.24)] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#277b4d] active:translate-y-0.5"
                    type="button"
                    onClick={() => {
                      setCurrentPage(totalPages - 1);
                      setCompleted(true);
                    }}
                  >
                    <CheckCircleIcon className="size-5" />
                    {text.markComplete}
                  </button>
                </div>
              )}

            {completed &&
              (layoutMode === "pages"
                ? spreadEndPage === totalPages - 1
                : currentPage === totalPages - 1) && (
                <div className="mb-3 flex justify-center">
                  <p
                    className="m-0 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#bfe0c9] bg-[#ebf7ef] px-4 py-2 text-xs font-extrabold text-[#236943] dark:border-[#375c46] dark:bg-[#1f3b2e] dark:text-[#a6e0b8]"
                    role="status"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <SparklesIcon className="size-4" />
                      {text.readerComplete}
                    </span>
                    {completionPoints?.storyId === story.id && (
                      <span className="rounded-full bg-[#ffdc62] px-2.5 py-0.5 text-[11px] font-extrabold text-[#253b69]">
                        {completionPoints.error
                          ? text.pointsSaveError
                          : `${completionPoints.awarded ? `${text.pointsEarned.replace("{points}", String(STORY_COMPLETION_POINTS))} · ` : ""}${text.pointsTotal.replace("{points}", String(completionPoints.totalPoints))}`}
                      </span>
                    )}
                  </p>
                </div>
              )}

            {layoutMode === "pages" ? (
              <div
                className="flex flex-wrap items-center justify-center gap-3"
                aria-live="polite"
              >
                <span className="text-xs font-extrabold text-[#6c5b4b] dark:text-[#b4c0d8]">
                  {spreadLabel}
                </span>
                <form
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#dfcfb9] bg-[#fffaf2] py-1 pr-1.5 pl-2.5 shadow-[0_3px_10px_rgba(62,45,31,0.07)] transition-[border-color,box-shadow] focus-within:border-[#315fce] focus-within:ring-2 focus-within:ring-[#315fce]/20 warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:focus-within:border-[#C7AA63] warm:focus-within:ring-[#E8D39A]/50 dark:border-line dark:bg-[#1e273c] dark:focus-within:border-[#83a9ff]"
                  onSubmit={submitPageJump}
                  aria-label={text.pageNavigation}
                >
                  <label className="sr-only" htmlFor="reader-page-jump">
                    {text.goToPage}
                  </label>
                  <input
                    id="reader-page-jump"
                    className="h-7 w-12 rounded-full border border-[#e3d5c3] bg-white px-2 text-center text-xs font-extrabold text-[#253b69] outline-none focus:outline-none focus-visible:outline-none warm:border-[#D9BC83] warm:bg-[#F5E6C8] warm:text-[#3E3226] dark:border-line dark:bg-[#141c2e] dark:text-[#eef3ff]"
                    type="number"
                    min="1"
                    max={totalPages}
                    step="1"
                    required
                    inputMode="numeric"
                    value={pageJumpValue}
                    onChange={(event) => setPageJumpValue(event.target.value)}
                  />
                  <span className="text-xs font-bold text-[#7c6550] dark:text-[#a8b6d1]">
                    / {totalPages}
                  </span>
                  <button
                    className="min-h-7 cursor-pointer rounded-full border-0 bg-[#315fce] px-3 text-xs font-extrabold text-white transition-colors hover:bg-[#264eaf] warm:bg-[#E8D39A] warm:text-[#3E3226] warm:hover:bg-[#DFC684] dark:bg-[#416fda] dark:hover:bg-[#527fe6]"
                    type="submit"
                  >
                    {text.go}
                  </button>
                </form>
              </div>
            ) : (
              <div
                className="flex items-center justify-between gap-4 rounded-full border border-[#dfcfb9] bg-[#fffaf2] px-2 py-1.5 shadow-[0_4px_12px_rgba(62,45,31,0.08)] dark:border-line dark:bg-[#1e273c]"
                role="group"
                aria-label={text.pageNavigation}
              >
                <button
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[#dfcfb9] bg-white text-[#2b3c5e] shadow-[0_2px_0_rgba(92,64,39,0.12)] transition-[transform,background] hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none disabled:cursor-default disabled:opacity-40 dark:border-line dark:bg-[#26324a] dark:text-[#eef3ff]"
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 0}
                  aria-label={text.previousPage}
                >
                  <ChevronLeftIcon className="size-5" />
                </button>
                <span
                  className="text-center text-xs font-extrabold text-[#5d4b3c] dark:text-[#cad6ee]"
                  aria-live="polite"
                >
                  {`${text.page} ${pageNumber} ${text.of} ${totalPages}`}
                </span>
                <button
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[#dfcfb9] bg-white text-[#2b3c5e] shadow-[0_2px_0_rgba(92,64,39,0.12)] transition-[transform,background] hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none disabled:cursor-default disabled:opacity-40 dark:border-line dark:bg-[#26324a] dark:text-[#eef3ff]"
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages - 1}
                  aria-label={text.nextPage}
                >
                  <ChevronRightIcon className="size-5" />
                </button>
              </div>
            )}

            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-[#e6dfd3] warm:bg-[#F0DFAE] dark:bg-[#28334a]"
              role="progressbar"
              aria-label={text.progressTitle}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={percent}
            >
              <span
                className="block h-full rounded-[inherit] bg-[#315fce] transition-[width] duration-200 warm:bg-[#E8D39A] dark:bg-[#83a9ff]"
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
                  timingNotice={readAlongTimingNotice}
                />
              ) : (
                <p
                  className="mt-3 rounded-xl border border-[#dfcfb9] bg-[#fffaf2] px-4 py-3 text-center text-sm text-muted dark:border-line dark:bg-[#1e273c]"
                  role="status"
                >
                  {text.storyReadAlongUnavailableHelp}
                </p>
              ))}
          </div>
        </div>
      </div>
      {storageError && (
        <p className="mt-3 mb-0 text-center text-xs text-[#9d5847]" role="status">
          {text.saveProgressError}
        </p>
      )}
    </section>
  );
}
