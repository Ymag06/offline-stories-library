import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import RecordedAudioControls from "../components/RecordedAudioControls.jsx";
import LanguageSwitcher from "../components/LanguageSwitcher.jsx";
import {
  getReadingProgress,
  saveReadingProgress,
} from "../lib/readingProgress.js";
import {
  findTimingSegmentAtTime,
  mapTimingSegmentsToText,
} from "../lib/readAlongTiming.js";
import {
  getStoryPageImage,
  getStoryPages,
  getStoryTitle,
} from "../lib/storyContent.js";

const MIN_TEXT_SIZE = 1;
const MAX_TEXT_SIZE = 1.3;
const TEXT_SIZE_STEP = 0.1;
const DEFAULT_TEXT_SIZE = 1.2;
const TEXT_SIZE_OPTIONS = [
  MIN_TEXT_SIZE,
  Number((MIN_TEXT_SIZE + TEXT_SIZE_STEP).toFixed(1)),
  DEFAULT_TEXT_SIZE,
  MAX_TEXT_SIZE,
];
const readerPageClasses = "mx-auto max-w-[1440px] pt-[5px] pb-[25px]";
const backButtonClasses =
  "inline-flex min-h-[46px] cursor-pointer items-center justify-start gap-[9px] rounded-[13px] border border-line bg-card px-4 py-2 text-sm font-[750] leading-[1.4] text-green shadow-[0_3px_10px_rgba(33,50,39,0.04)] transition-colors hover:border-green hover:bg-soft-surface max-compact:px-[13px] max-compact:text-[13px]";
const bookClasses = [
  "relative isolate grid min-h-0 grid-cols-[minmax(0,1fr)_12px_minmax(0,1fr)] items-stretch [transform-style:preserve-3d] rounded-[20px] ring-[5px] ring-[#d6c7b8] drop-shadow-[0_16px_26px_rgba(68,54,41,0.18)] dark:ring-[#29343e]",
  "before:pointer-events-none before:absolute before:-z-10 before:inset-[5px_1px_0] before:rounded-[16px_19px_19px_16px] before:border before:border-[#b7a391] before:bg-[#d6c7b8] before:shadow-[0_7px_12px_rgba(67,52,38,0.14)] before:content-['']",
  "after:pointer-events-none after:absolute after:-z-10 after:right-[6px] after:bottom-1 after:left-[6px] after:h-[14px] after:rounded-[0_0_12px_12px] after:bg-[repeating-linear-gradient(to_bottom,_#fffaf2_0_2px,_#ded2c4_2px_3px)] after:content-['']",
  "dark:before:border-[#56616d] dark:before:bg-[#29343e] dark:after:bg-[repeating-linear-gradient(to_bottom,_#26313b_0_2px,_#18212a_2px_3px)]",
  "max-compact:grid-cols-1",
].join(" ");
const bookPaperClasses =
  "relative min-w-0 border border-[rgba(130,100,75,0.2)] bg-[#fffaf2] dark:border-line dark:bg-reader-paper";
const bookPageClasses = "min-h-0";
const bookSpineClasses =
  "relative z-[1] bg-[linear-gradient(90deg,_rgba(154,126,97,0.08),_#e7d9c8_28%,_#b09b86_50%,_#fffaf2_74%,_rgba(154,126,97,0.08))] shadow-[inset_1px_0_rgba(255,255,255,0.55),inset_-1px_0_rgba(97,73,51,0.18)] dark:bg-[linear-gradient(90deg,_#26313b,_#34404c_35%,_#141d27_50%,_#34404c_70%,_#26313b)] max-compact:h-3 max-compact:bg-[linear-gradient(180deg,_rgba(154,126,97,0.08),_#e7d9c8_28%,_#b09b86_50%,_#fffaf2_74%,_rgba(154,126,97,0.08))] dark:max-compact:bg-[linear-gradient(180deg,_#26313b,_#34404c_35%,_#141d27_50%,_#34404c_70%,_#26313b)]";
const sidebarGroupClasses =
  "grid gap-2 border-t border-[#e5d9ca] px-1 py-3 first:border-t-0 first:pt-0 dark:border-line max-compact:px-0.5 max-compact:py-[10px]";
const sidebarLabelClasses = "text-[11px] font-extrabold text-muted";
const sidebarButtonClasses =
  "min-w-0 min-h-11 flex-1 cursor-pointer rounded-[10px] border border-line bg-card px-2 py-2 text-[13px] font-bold text-green-dark transition-[transform,background,box-shadow] duration-150 hover:bg-soft-surface active:scale-[0.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-default disabled:opacity-50 disabled:text-muted max-compact:min-h-11 max-compact:px-1";

const MAX_LINES_PER_PAGE = 4;
const PAGINATION_FONT_SIZE = MAX_TEXT_SIZE * 16;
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

function createStoryTextMeasurer(language) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.font = `${PAGINATION_FONT_SIZE}px "Noto Sans Myanmar", "Myanmar Text", "Pyidaungsu", "Nirmala UI", system-ui, sans-serif`;
  return (value) => context.measureText(value).width;
}

function paginateStoryPages(sourcePages, contentWidth, language) {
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

  const availableWidth = Math.max((contentWidth || 280) * 0.92, 140);
  const measure = createStoryTextMeasurer(language);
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
  if (singlePageLayout) {
    return Math.min(700, Math.max(180, viewportWidth - 44));
  }
  return Math.max(180, (Math.min(viewportWidth, 1440) - 25) / 2 - 56);
}

function getIsSinglePageLayout() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(SINGLE_PAGE_LAYOUT_QUERY).matches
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
  pageIndex,
  text,
  onSeek,
  seekLabel,
  isActive,
  isBurmese,
  theme,
}) {
  const seek = () => onSeek(segment, pageIndex);
  const transitionDuration = isActive ? "duration-[120ms]" : "duration-0";
  const wordSpacing = isBurmese ? "" : "-mx-[0.14em] px-[0.14em]";

  return (
    <span
      className="cursor-pointer rounded-[0.15em] underline decoration-transparent underline-offset-2 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      role="button"
      tabIndex={0}
      aria-label={`${seekLabel}: ${text}`}
      onClick={seek}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          seek();
        }
      }}
    >
      <mark
        className={`${wordSpacing} [box-decoration-break:clone] [-webkit-box-decoration-break:clone] transition-colors ${transitionDuration} ease-out motion-reduce:transition-none rounded-[0.16em] ${isActive ? "text-[#27311f] dark:text-[#202819]" : "bg-transparent text-inherit"}`}
        style={
          isActive
            ? {
                backgroundColor: "transparent",
                backgroundImage: `linear-gradient(to bottom, transparent 0.1em, ${theme === "dark" ? "#f2cf5e" : "#f4d574"} 0.1em calc(100% - 0.1em), transparent calc(100% - 0.1em))`,
                backgroundRepeat: "no-repeat",
                backgroundSize: "100% 100%",
              }
            : undefined
        }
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
  activeSegmentIndex,
  onSeek,
  seekLabel,
  pageIndex,
  isBurmese,
  theme,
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
    const isActive =
      activeSegmentIndex >= 0 && segmentIndex === activeSegmentIndex;

    fragments.push(
      <TimedStorySegment
        key={`segment-${segmentIndex}-${pageIndex}`}
        segment={segment.seekSegment || segment}
        pageIndex={pageIndex}
        text={text}
        onSeek={onSeek}
        seekLabel={seekLabel}
        isActive={isActive}
        isBurmese={isBurmese}
        theme={theme}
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
  const sourcePages = useMemo(
    () => getStoryPages(story, language),
    [language, story],
  );
  const audioLanguage = story.userCreated
    ? story.language || language
    : language;
  const [pageTextWidth, setPageTextWidth] = useState(
    getInitialReaderTextWidth,
  );
  const [isSinglePageLayout, setIsSinglePageLayout] = useState(
    getIsSinglePageLayout,
  );
  const pagination = useMemo(
    () => paginateStoryPages(sourcePages, pageTextWidth, audioLanguage),
    [audioLanguage, pageTextWidth, sourcePages],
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
  const [layoutMode, setLayoutMode] = useState("pages");
  const [controlsCollapsed, setControlsCollapsed] = useState(true);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [loadedProgressKey, setLoadedProgressKey] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [timingSegments, setTimingSegments] = useState([]);
  const [timingStatus, setTimingStatus] = useState("missing");
  const [activeTimingSegmentIndex, setActiveTimingSegmentIndex] = useState(-1);
  const [seekRequest, setSeekRequest] = useState(null);
  const [audioPosition, setAudioPosition] = useState(0);
  const [turningSheet, setTurningSheet] = useState(null);
  const bookRef = useRef(null);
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
  const activeDisplaySegmentIndex = useMemo(() => {
    if (activeTimingSegmentIndex < 0) return -1;
    return displayTimingSegments.findIndex(
      (segment) =>
        segment.firstTimingIndex <= activeTimingSegmentIndex &&
        segment.lastTimingIndex >= activeTimingSegmentIndex,
    );
  }, [activeTimingSegmentIndex, displayTimingSegments]);
  const progressKey = `${story.id}:${audioLanguage}`;
  const pageBookLayoutClasses =
    layoutMode === "pages"
      ? isSinglePageLayout
        ? "h-[min(70vh,540px)] min-h-[420px] grid-rows-1"
        : "h-[min(70vh,610px)] min-h-[420px]"
      : "";
  const scrollPageHeightClasses = isSinglePageLayout
    ? "h-[min(70vh,540px)] min-h-[420px]"
    : "h-[min(70vh,610px)] min-h-[420px]";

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
      if (!book) return;
      const textElement = book.querySelector("[data-reader-text-measure]");
      if (!textElement) return;
      const textStyle = window.getComputedStyle(textElement);
      const horizontalPadding =
        Number.parseFloat(textStyle.paddingLeft) +
        Number.parseFloat(textStyle.paddingRight);
      const measuredWidth = Math.floor(
        textElement.clientWidth - horizontalPadding,
      );
      if (measuredWidth > 0) {
        setPageTextWidth((width) =>
          width === measuredWidth ? width : measuredWidth,
        );
      }
    };

    const book = bookRef.current;
    const resizeObserver =
      book && typeof ResizeObserver === "function"
        ? new ResizeObserver(updateTextWidth)
        : null;
    if (resizeObserver) resizeObserver.observe(book);
    window.addEventListener("resize", updateTextWidth);
    if (singlePageLayoutQuery?.addEventListener) {
      singlePageLayoutQuery.addEventListener("change", updateTextWidth);
    } else {
      singlePageLayoutQuery?.addListener?.(updateTextWidth);
    }
    updateTextWidth();

    return () => {
      resizeObserver?.disconnect();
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
    const modelKey = `${story.id}:${language}`;
    const previous = paginationAnchorRef.current;
    if (previous?.modelKey === modelKey && previous.width !== pageTextWidth) {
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
      offsets: pageOffsets,
      currentPage,
    };
  }, [currentPage, language, pageOffsets, pageTextWidth, pages, story.id]);

  useEffect(() => {
    if (!isSinglePageLayout || !turningSheet) return;
    setCurrentPage(turningSheet.targetPage);
    setTurningSheet(null);
  }, [isSinglePageLayout, turningSheet]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    lastSegmentRef.current = -1;
    setTimingSegments([]);
    setActiveTimingSegmentIndex(-1);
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
  }, [fullStoryText, story.id, timingUrl]);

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
    setActiveMode(mode);
  }, [mode, story.id]);

  useEffect(() => {
    setPageJumpValue(String(currentPage + 1));
  }, [currentPage]);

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
    if (turningSheet) return;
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

  const renderSheetFace = (pageIndex) => {
    return (
      <div
        className={`${bookPageClasses} h-full overflow-hidden`}
        style={{ padding: 0 }}
      >
        {renderPageContent(pages[pageIndex] || "", pageIndex)}
      </div>
    );
  };

  const spreadStartPage = isSinglePageLayout
    ? currentPage
    : Math.floor(currentPage / 2) * 2;

  const goToSpread = (direction) => {
    if (turningSheet) return;
    const spreadStart = spreadStartPage;
    const lastSpreadStart = isSinglePageLayout
      ? totalPages - 1
      : Math.floor((totalPages - 1) / 2) * 2;
    const pageStep = isSinglePageLayout ? 1 : 2;
    const nextSpreadStart = Math.min(
      Math.max(spreadStart + direction * pageStep, 0),
      lastSpreadStart,
    );
    if (nextSpreadStart === spreadStart) return;
    if (isSinglePageLayout) {
      setCurrentPage(nextSpreadStart);
      return;
    }
    const isForward = direction > 0;
    setTurningSheet({
      direction: isForward ? "next" : "previous",
      frontPage: isForward ? spreadStartPage + 1 : spreadStartPage,
      backPage: isForward ? nextSpreadStart : nextSpreadStart + 1,
      targetPage: nextSpreadStart,
    });
  };

  const finishPageTurn = () => {
    if (!turningSheet) return;
    setCurrentPage(turningSheet.targetPage);
    setTurningSheet(null);
  };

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
          setActiveTimingSegmentIndex(-1);
        }
        return;
      }

      const nextSegmentIndex = findTimingSegmentAtTime(timingSegments, seconds);
      if (nextSegmentIndex === lastSegmentRef.current) return;
      lastSegmentRef.current = nextSegmentIndex;
      setActiveTimingSegmentIndex(nextSegmentIndex);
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
    [currentPage, layoutMode, pageOffsets, pages, timingSegments, timingStatus],
  );

  const seekToSegment = useCallback(
    (segment, pageIndex) => {
      lastSegmentRef.current = -1;
      setCurrentPage(pageIndex);
      setActiveTimingSegmentIndex(timingSegments.indexOf(segment));
      setSeekRequest({ seconds: segment.start, requestedAt: Date.now() });
      if (layoutMode === "scroll") {
        window.requestAnimationFrame(() =>
          pageElementsRef.current[pageIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          }),
        );
      }
    },
    [layoutMode, timingSegments],
  );

  const textForPage = (pageText, pageIndex) => {
    if (activeMode === "readAlong" && recordedAudio) {
      return renderTimedStoryPage(
        pageText,
        pageOffsets[pageIndex] || 0,
        displayTimingSegments,
        activeDisplaySegmentIndex,
        seekToSegment,
        text.seekToSegment,
        pageIndex,
        audioLanguage === "my",
        theme,
      );
    }
    return pageText;
  };

  const renderPageContent = (pageText, pageIndex) => {
    const sourcePageIndex = pageSourceIndices[pageIndex] ?? pageIndex;
    const pageImage = getStoryPageImage(story, sourcePageIndex, language);
    return (
      <div className="grid h-full min-h-0 grid-rows-[1fr_1fr]">
        <div className="grid min-h-0 place-items-stretch overflow-hidden">
          <img
            className={`h-full max-h-full w-full max-w-none rounded-none ${isSinglePageLayout ? "object-contain" : "object-cover"}`}
            src={pageImage}
            alt=""
          />
        </div>
        <div className="mx-auto flex min-h-0 w-full max-w-[700px] flex-col px-[clamp(22px,7vw,44px)] pt-5 pb-3">
          <p
            data-reader-text-measure="true"
            className="my-0 min-h-0 w-full flex-1 overflow-hidden whitespace-pre-line font-sans leading-[1.35] text-[#312620] dark:text-reader-ink max-compact:leading-[1.3]"
            style={{ fontSize: `${textSize}rem` }}
          >
            {textForPage(pageText, pageIndex)}
          </p>
          {layoutMode === "pages" && (
            <div
              className="mt-auto flex min-h-8 shrink-0 items-center gap-3 pt-2"
              aria-hidden="true"
            >
              <span className="h-px flex-1 bg-[#d7c5ae] dark:bg-[#51483d]" />
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f3dcc0] text-sm font-bold leading-none text-[#533a2b] dark:bg-[#43382d] dark:text-[#f2d8b6]">
                {pageIndex + 1}
              </span>
              <span className="h-px flex-1 bg-[#d7c5ae] dark:bg-[#51483d]" />
            </div>
          )}
        </div>
      </div>
    );
  };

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
    text.textSizeSmallest,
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

  return (
    <section className={readerPageClasses} aria-labelledby="reader-title">
      <div className="mb-[19px] flex items-center justify-between max-compact:mb-3">
        <button className={backButtonClasses} type="button" onClick={onBack}>
          {"\u2190"} {text.backToStories}
        </button>
        {story.userCreated && (
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#577065] dark:text-[#b7cbbd]">
            {text.writtenByYou}
          </span>
        )}
      </div>
      <h1 id="reader-title" className="sr-only">
        {getStoryTitle(story, language)}
      </h1>
      <div className="relative mt-5 max-tablet:grid max-tablet:grid-cols-[minmax(0,1fr)] max-tablet:gap-3">
        <div className="min-w-0">
          <div className="relative [perspective:1500px] px-[5px] pt-2 pb-5 max-compact:[perspective:1000px] max-compact:px-0 max-compact:pt-[5px] max-compact:pb-4">
            <div
              ref={bookRef}
              className={`${bookClasses} ${pageBookLayoutClasses}`}
              style={{
                gridTemplateColumns:
                  layoutMode === "scroll" || isSinglePageLayout
                    ? "minmax(0, 1fr)"
                    : "minmax(0, 1fr) 12px minmax(0, 1fr)",
                width:
                  layoutMode === "scroll" && !isSinglePageLayout
                    ? "calc((100% - 12px) / 2)"
                    : undefined,
                marginInline:
                  layoutMode === "scroll" && !isSinglePageLayout
                    ? "auto"
                    : undefined,
              }}
            >
              {layoutMode === "pages" ? (
                isSinglePageLayout ? (
                  <article
                    className={`${bookPaperClasses} ${bookPageClasses} min-h-0 rounded-[18px] shadow-[inset_0_0_0_4px_rgba(195,169,140,0.12)]`}
                    style={{
                      height: "100%",
                      minHeight: 0,
                      padding: 0,
                      overflow: "hidden",
                    }}
                    aria-label={`${text.page} ${currentPage + 1} ${text.of} ${totalPages}`}
                  >
                    {renderPageContent(pages[currentPage], currentPage)}
                  </article>
                ) : (
                  <>
                  <article
                    className={`${bookPaperClasses} ${bookPageClasses} min-h-0 border-r-0 rounded-[18px_2px_2px_16px] shadow-[inset_-10px_0_18px_rgba(154,126,97,0.11),inset_0_0_0_4px_rgba(195,169,140,0.1)] max-compact:border-r max-compact:border-b-0 max-compact:rounded-[15px_15px_2px_2px] max-compact:shadow-[inset_0_-8px_14px_rgba(154,126,97,0.1),inset_0_0_0_4px_rgba(195,169,140,0.1)]`}
                    style={{
                      height: "100%",
                      minHeight: 0,
                      padding: 0,
                      overflow: "hidden",
                    }}
                    aria-label={`${text.page} ${spreadStartPage + 1} ${text.of} ${totalPages}`}
                  >
                    {renderPageContent(pages[spreadStartPage], spreadStartPage)}
                  </article>
                  <div
                    className={bookSpineClasses}
                    aria-hidden="true"
                  />
                  <article
                    className={`${bookPaperClasses} ${bookPageClasses} min-h-0 border-l-0 rounded-[2px_18px_16px_2px] shadow-[inset_10px_0_18px_rgba(154,126,97,0.1),inset_0_0_0_4px_rgba(195,169,140,0.1)] max-compact:border-t-0 max-compact:border-l max-compact:rounded-[2px_2px_15px_15px] max-compact:shadow-[inset_0_8px_14px_rgba(154,126,97,0.1),inset_0_0_0_4px_rgba(195,169,140,0.1)]`}
                    style={{
                      height: "100%",
                      minHeight: 0,
                      padding: 0,
                      overflow: "hidden",
                    }}
                    aria-label={
                      spreadStartPage + 1 < totalPages
                        ? `${text.page} ${spreadStartPage + 2} ${text.of} ${totalPages}`
                        : undefined
                    }
                    aria-hidden={
                      spreadStartPage + 1 >= totalPages
                    }
                  >
                    {spreadStartPage + 1 < totalPages
                      ? renderPageContent(
                          pages[spreadStartPage + 1],
                          spreadStartPage + 1,
                        )
                      : null}
                  </article>
                  {turningSheet && !isSinglePageLayout && (
                    <div
                      className={`absolute bottom-0 top-0 z-10 w-[calc((100%-12px)/2)] [transform-style:preserve-3d] will-change-transform ${turningSheet.direction === "next" ? "right-0 origin-left animate-[real-page-turn-forward_1100ms_cubic-bezier(.42,0,.25,1)_forwards] max-compact:top-1/2 max-compact:w-full max-compact:origin-top" : "left-0 origin-right animate-[real-page-turn-backward_1100ms_cubic-bezier(.42,0,.25,1)_forwards] max-compact:bottom-1/2 max-compact:top-0 max-compact:origin-bottom"}`}
                      onAnimationEnd={finishPageTurn}
                      aria-hidden="true"
                    >
                      <div className="absolute inset-0 overflow-hidden rounded-[inherit] shadow-[0_8px_18px_rgba(52,43,31,0.28)] [backface-visibility:hidden]">
                        {renderSheetFace(turningSheet.frontPage)}
                      </div>
                      <div className="absolute inset-0 overflow-hidden rounded-[inherit] shadow-[0_8px_18px_rgba(52,43,31,0.28)] [transform:rotateY(180deg)] [backface-visibility:hidden] max-compact:[transform:rotateX(180deg)]">
                        {renderSheetFace(turningSheet.backPage)}
                      </div>
                    </div>
                  )}
                  </>
                )
              ) : (
                <article
                  className={`${bookPaperClasses} ${bookPageClasses} col-span-full row-start-1 min-h-0 rounded-[18px] shadow-[inset_0_0_0_4px_rgba(195,169,140,0.12)] max-compact:rounded-[14px]`}
                  style={{ padding: 0, overflow: "hidden" }}
                  aria-label={getStoryTitle(story, language)}
                >
                  <div
                    className="grid max-w-none gap-0"
                  >
                    {pages.map((pageText, index) => (
                      <section
                        ref={(element) => {
                          pageElementsRef.current[index] = element;
                        }}
                        className={`${scrollPageHeightClasses} scroll-mt-28 max-compact:scroll-mt-[110px]`}
                        key={`${story.id}-page-${index}`}
                        aria-label={`${text.page} ${index + 1} ${text.of} ${totalPages}`}
                        aria-current={
                          index === currentPage ? "true" : undefined
                        }
                      >
                        {renderPageContent(pageText, index)}
                      </section>
                    ))}
                  </div>
                </article>
              )}
              <aside
                className={`${layoutMode === "scroll" ? "sticky top-2 z-30 col-span-full row-start-1 mr-2 justify-self-end self-start" : "absolute top-2 right-2 z-30"} grid justify-items-end gap-2 max-compact:top-1`}
                aria-label={text.readerControls}
              >
                <button
                  className="grid size-10 cursor-pointer place-items-center rounded-full border border-[#d7c5ae] bg-[#fffaf2]/95 text-xl text-ink shadow-[0_4px_14px_rgba(62,45,31,0.16)] backdrop-blur-sm transition-colors hover:bg-[#f1ecff] focus-visible:outline-2 focus-visible:outline-focus dark:border-line dark:bg-reader-paper/95 dark:hover:bg-[#343047]"
                  type="button"
                  onClick={() => setControlsCollapsed((collapsed) => !collapsed)}
                  aria-label={
                    controlsCollapsed ? text.expandControls : text.minimizeControls
                  }
                  title={text.readerControls}
                  aria-expanded={!controlsCollapsed}
                  aria-controls="reader-controls-panel"
                >
                  <span aria-hidden="true">{"\u2699"}</span>
                </button>
                {!controlsCollapsed && (
                  <div
                    id="reader-controls-panel"
                    className="grid max-h-[min(70vh,520px)] w-[min(300px,calc(100vw-32px))] gap-1 overflow-y-auto rounded-[18px] border border-[#d7c5ae] bg-[#fffaf2]/95 p-[15px] text-[#312620] shadow-[0_9px_28px_rgba(62,45,31,0.2)] backdrop-blur-sm dark:border-line dark:bg-reader-paper/95 dark:text-reader-ink max-compact:p-3"
                    aria-label={text.readerControls}
                  >
                    <section className={sidebarGroupClasses}>
                      <span className={sidebarLabelClasses}>{text.language}</span>
                      <LanguageSwitcher
                        text={text}
                        language={language}
                        onChange={onLanguageChange}
                        large
                      />
                    </section>
                    <section className={sidebarGroupClasses}>
                      <span className={sidebarLabelClasses}>{text.textSize}</span>
                      <div
                        className="grid grid-cols-4 gap-[6px]"
                        role="group"
                        aria-label={text.textSize}
                      >
                        {TEXT_SIZE_OPTIONS.map((size, index) => (
                          <button
                            className={`grid min-h-10 cursor-pointer place-items-center rounded-[10px] border text-ink transition-colors focus-visible:outline-2 focus-visible:outline-focus ${textSize === size ? "border-[#c9bdff] bg-[#ece8ff] text-[#352b78] dark:border-[#675a92] dark:bg-[#3a3358] dark:text-[#f0ebff]" : "border-line bg-card text-muted hover:bg-soft-surface"}`}
                            key={size}
                            type="button"
                            onClick={() => setTextSize(size)}
                            aria-label={textSizeOptionLabels[index]}
                            aria-pressed={textSize === size}
                            title={textSizeOptionLabels[index]}
                          >
                            <span style={{ fontSize: `${0.85 + index * 0.08}rem` }}>
                              A
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                    <section className={sidebarGroupClasses}>
                      <span className={sidebarLabelClasses}>{text.theme}</span>
                      <div
                        className="grid grid-cols-2 gap-[6px]"
                        role="group"
                        aria-label={text.theme}
                      >
                        <button
                          className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border px-3 text-xs font-bold transition-colors ${theme === "light" ? "border-[#c9bdff] bg-[#ece8ff] text-[#352b78] dark:border-[#675a92] dark:bg-[#3a3358] dark:text-[#f0ebff]" : "border-line bg-card text-muted hover:bg-soft-surface"}`}
                          type="button"
                          onClick={() => onThemeChange("light")}
                          aria-pressed={theme === "light"}
                        >
                          <span aria-hidden="true">☼</span>
                          {text.lightTheme}
                        </button>
                        <button
                          className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border px-3 text-xs font-bold transition-colors ${theme === "dark" ? "border-[#c9bdff] bg-[#ece8ff] text-[#352b78] dark:border-[#675a92] dark:bg-[#3a3358] dark:text-[#f0ebff]" : "border-line bg-card text-muted hover:bg-soft-surface"}`}
                          type="button"
                          onClick={() => onThemeChange("dark")}
                          aria-pressed={theme === "dark"}
                        >
                          <span aria-hidden="true">☾</span>
                          {text.darkTheme}
                        </button>
                      </div>
                    </section>
                    <section className={sidebarGroupClasses}>
                      <span className={sidebarLabelClasses}>{text.readingLayout}</span>
                      <div
                        className="grid grid-cols-2 gap-[6px]"
                        role="group"
                        aria-label={text.readingLayout}
                      >
                        <button
                          className={`${sidebarButtonClasses} text-[10px] ${layoutMode === "pages" ? "border-selected-bg bg-selected-bg text-selected-ink dark:text-selected-ink" : ""}`}
                          type="button"
                          onClick={() => setLayoutMode("pages")}
                          aria-pressed={layoutMode === "pages"}
                        >
                          {text.layoutPages}
                        </button>
                        <button
                          className={`${sidebarButtonClasses} text-[10px] ${layoutMode === "scroll" ? "border-selected-bg bg-selected-bg text-selected-ink dark:text-selected-ink" : ""}`}
                          type="button"
                          onClick={() => setLayoutMode("scroll")}
                          aria-pressed={layoutMode === "scroll"}
                        >
                          {text.layoutScroll}
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </aside>

            </div>
            {layoutMode === "pages" && (
              <>
                <button
                  className="absolute left-[-24px] top-1/2 z-20 grid size-[52px] -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-card text-[25px] font-bold text-green-dark shadow-[0_5px_15px_rgba(39,54,43,0.18)] transition-[transform,background,box-shadow] hover:scale-105 hover:bg-soft-surface hover:shadow-[0_7px_18px_rgba(39,54,43,0.22)] active:scale-95 disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100 max-tablet:left-1 max-tablet:size-12 max-compact:left-1"
                  type="button"
                  onClick={() => goToSpread(-1)}
                  disabled={previousPageDisabled}
                  aria-label={text.previousPage}
                >
                  {"\u2190"}
                </button>
                <button
                  className="absolute right-[-24px] top-1/2 z-20 grid size-[52px] -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-card text-[25px] font-bold text-green-dark shadow-[0_5px_15px_rgba(39,54,43,0.18)] transition-[transform,background,box-shadow] hover:scale-105 hover:bg-soft-surface hover:shadow-[0_7px_18px_rgba(39,54,43,0.22)] active:scale-95 disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100 max-tablet:right-1 max-tablet:size-12 max-compact:right-1"
                  type="button"
                  onClick={() => goToSpread(1)}
                  disabled={nextPageDisabled}
                  aria-label={text.nextPage}
                >
                  {"\u2192"}
                </button>
              </>
            )}
          </div>
          {layoutMode === "pages" &&
            activeMode === "read" &&
            spreadEndPage === totalPages - 1 &&
            !completed && (
              <button
                className="mt-5 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-0 bg-[#58a36d] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_#36784c] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
                type="button"
                onClick={() => {
                  setCurrentPage(totalPages - 1);
                  setCompleted(true);
                }}
              >
                <span aria-hidden="true">{"\u2726"}</span>
                {text.markComplete}
              </button>
            )}
          {completed &&
            (layoutMode === "pages"
              ? spreadEndPage === totalPages - 1
              : currentPage === totalPages - 1) && (
              <p
                className="mt-[25px] mb-0 flex items-center gap-2 text-sm font-extrabold text-[#538061] dark:text-[#a6d9b0]"
                role="status"
              >
                {"\u2726"} {text.readerComplete}
              </p>
            )}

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
                className="mt-4 rounded-xl bg-soft-surface px-4 py-3 text-sm text-muted"
                role="status"
              >
                {text.storyReadAlongUnavailableHelp}
              </p>
            ))}

          {layoutMode === "pages" ? (
            <div
              className="mt-1 mb-1 flex flex-col items-center gap-2"
              aria-live="polite"
            >
              <form
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#d7c5ae] bg-[#fffaf2] px-2 py-1 shadow-[0_3px_9px_rgba(62,45,31,0.08)] dark:border-line dark:bg-reader-paper"
                onSubmit={submitPageJump}
                aria-label={text.pageNavigation}
              >
                <label className="sr-only" htmlFor="reader-page-jump">
                  {text.goToPage}
                </label>
                <input
                  id="reader-page-jump"
                  className="h-8 w-14 rounded-lg border border-line bg-card px-2 text-center text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-focus"
                  type="number"
                  min="1"
                  max={totalPages}
                  step="1"
                  required
                  inputMode="numeric"
                  value={pageJumpValue}
                  onChange={(event) => setPageJumpValue(event.target.value)}
                />
                <span className="text-xs font-bold text-muted">
                  / {totalPages}
                </span>
                <button
                  className="min-h-8 cursor-pointer rounded-lg border-0 bg-[#f3dcc0] px-3 text-xs font-extrabold text-[#533a2b] hover:bg-[#ebcfac] dark:bg-[#43382d] dark:text-[#f2d8b6]"
                  type="submit"
                >
                  {text.go}
                </button>
              </form>
            </div>
          ) : (
            <div
              className="mt-3 mb-1 flex items-center justify-between gap-4 px-[clamp(4px,2vw,28px)]"
              role="group"
              aria-label={text.pageNavigation}
            >
              <button
                className="grid size-[52px] shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-card text-[25px] font-bold text-green-dark shadow-[0_4px_12px_rgba(39,54,43,0.09)] transition-[transform,background] hover:bg-soft-surface active:scale-[0.96] disabled:cursor-default disabled:opacity-40 max-compact:size-12"
                type="button"
                onClick={() =>
                  layoutMode === "pages"
                    ? goToSpread(-1)
                    : goToPage(currentPage - 1)
                }
                disabled={
                  layoutMode === "pages"
                    ? spreadStartPage === 0
                    : currentPage === 0
                }
                aria-label={text.previousPage}
              >
                {"\u2190"}
              </button>
              <span
                className="text-center text-xs font-extrabold text-muted"
                aria-live="polite"
              >
                {layoutMode === "pages"
                  ? spreadLabel
                  : `${text.page} ${pageNumber} ${text.of} ${totalPages}`}
              </span>
              <button
                className="grid size-[52px] shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-card text-[25px] font-bold text-green-dark shadow-[0_4px_12px_rgba(39,54,43,0.09)] transition-[transform,background] hover:bg-soft-surface active:scale-[0.96] disabled:cursor-default disabled:opacity-40 max-compact:size-12"
                type="button"
                onClick={() =>
                  layoutMode === "pages"
                    ? goToSpread(1)
                    : goToPage(currentPage + 1)
                }
                disabled={
                  layoutMode === "pages"
                    ? spreadStartPage >= lastSpreadStart
                    : currentPage === totalPages - 1
                }
                aria-label={text.nextPage}
              >
                {"\u2192"}
              </button>
            </div>
          )}

          <div
            className="mt-[19px] h-[7px] overflow-hidden rounded-full bg-[#e8ece3] dark:bg-[#344139]"
            role="progressbar"
            aria-label={text.progressTitle}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={percent}
          >
            <span
              className="block h-full rounded-[inherit] bg-[#75a783] transition-[width] duration-200"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>


      </div>
      {storageError && (
        <p className="mt-3 mb-0 text-xs text-[#9d5847]" role="status">
          {text.saveProgressError}
        </p>
      )}
    </section>
  );
}
