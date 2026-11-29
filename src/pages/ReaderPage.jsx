import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import RecordedAudioControls from "../components/RecordedAudioControls.jsx";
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
const MAX_TEXT_SIZE = 1.5;
const TEXT_SIZE_STEP = 0.1;
const readerPageClasses = "mx-auto max-w-[1440px] pt-[5px] pb-[25px]";
const backButtonClasses =
  "inline-flex min-h-[46px] cursor-pointer items-center justify-start gap-[9px] rounded-[13px] border border-line bg-card px-4 py-2 text-sm font-[750] leading-[1.4] text-green shadow-[0_3px_10px_rgba(33,50,39,0.04)] transition-colors hover:border-green hover:bg-soft-surface max-compact:px-[13px] max-compact:text-[13px]";
const bookClasses =
  "relative isolate grid min-h-[470px] grid-cols-[minmax(0,1fr)_25px_minmax(0,1fr)] items-stretch [transform:rotateX(1deg)_rotateY(-1deg)] [transform-style:preserve-3d] drop-shadow-[0_17px_15px_rgba(40,46,36,0.16)] before:pointer-events-none before:absolute before:-z-10 before:inset-[8px_1px_0] before:rounded-[15px_18px_18px_15px] before:bg-[linear-gradient(135deg,_#8c6042,_#68442f_52%,_#80563c)] before:shadow-[0_11px_17px_rgba(45,35,25,0.2)] before:content-[''] before:[transform:translateZ(-18px)_translateY(8px)] after:pointer-events-none after:absolute after:-z-10 after:right-[6px] after:bottom-1 after:left-[7px] after:h-[14px] after:rounded-[0_0_12px_12px] after:bg-[repeating-linear-gradient(to_bottom,_#fffaf0_0_2px,_#d9cfbc_2px_3px)] after:content-[''] after:[transform:translateZ(-7px)_translateY(5px)] dark:before:bg-[linear-gradient(135deg,_#4d392b,_#30271f_52%,_#493628)] dark:after:bg-[repeating-linear-gradient(to_bottom,_#26332b_0_2px,_#111915_2px_3px)] max-compact:min-h-0 max-compact:grid-cols-1 max-compact:[transform:rotateX(0.6deg)]";
const bookPaperClasses =
  "relative min-w-0 border border-[rgba(87,72,50,0.15)] bg-reader-paper dark:border-line";
const bookPageClasses =
  "min-h-[470px] px-[clamp(18px,3vw,42px)] pt-7 pb-[30px] shadow-[inset_0_0_0_6px_rgba(181,159,119,0.06)] max-compact:min-h-[310px] max-compact:px-[18px] max-compact:pt-[22px] max-compact:pb-6";
const storyTextClasses =
  "mx-auto mt-[33px] mb-5 max-w-[700px] whitespace-pre-line font-story text-reader-ink max-compact:mt-[23px]";
const readerSidebarClasses =
  "fixed top-[108px] right-0 z-30 grid w-[190px] gap-1 rounded-[17px] border border-line bg-card p-[10px] shadow-[0_7px_22px_rgba(39,54,43,0.06)] transition-[width,right] duration-[180ms] max-tablet:static max-tablet:order-first max-tablet:w-auto max-tablet:right-auto max-tablet:rounded-[17px] max-tablet:shadow-[0_7px_22px_rgba(39,54,43,0.06)]";
const sidebarToggleClasses =
  "flex min-w-0 min-h-10 cursor-pointer items-center justify-start gap-2 rounded-[10px] border-0 bg-transparent px-[9px] py-[7px] text-left text-[11px] font-[750] text-muted hover:bg-soft-surface hover:text-green-dark";
const sidebarGroupClasses =
  "grid gap-2 border-t border-line px-[3px] py-3 max-compact:px-0.5 max-compact:py-[10px]";
const sidebarLabelClasses = "text-[11px] font-extrabold text-muted";
const sidebarControlGroupClasses = "flex gap-[6px]";
const sidebarButtonClasses =
  "min-w-0 min-h-11 flex-1 cursor-pointer rounded-[10px] border border-line bg-card px-2 py-2 text-[13px] font-bold text-green-dark transition-[transform,background,box-shadow] duration-150 hover:bg-soft-surface active:scale-[0.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-default disabled:opacity-50 disabled:text-muted max-compact:min-h-11 max-compact:px-1";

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
}) {
  const seek = () => onSeek(segment, pageIndex);
  const transitionDuration = isActive
    ? "duration-[120ms]"
    : "duration-0";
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
        className={`${wordSpacing} [box-decoration-break:clone] [-webkit-box-decoration-break:clone] transition-colors ${transitionDuration} ease-out motion-reduce:transition-none rounded-[0.16em] ${isActive ? "bg-[#f4d574] text-[#27311f] dark:bg-[#f2cf5e] dark:text-[#202819]" : "bg-transparent text-inherit"}`}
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
    const isActive = activeSegmentIndex >= 0 && segmentIndex === activeSegmentIndex;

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
  onBack,
  suspendAudio = false,
}) {
  const pages = useMemo(
    () => getStoryPages(story, language),
    [language, story],
  );
  const totalPages = pages.length;
  const isIllustratedSpread = story.readerLayout === "image-left-text-right";
  const isCompactEnglishStory =
    story.id === "ma-pu-choi-and-the-little-snail" && language === "en";
  const storyTextFlowClasses = isCompactEnglishStory
    ? "leading-[1.65] max-compact:leading-[1.45]"
    : "leading-[2.05] max-compact:leading-[1.95]";
  const pageImageSizeClasses = isCompactEnglishStory
    ? "max-h-[160px] max-compact:max-h-[90px]"
    : "max-h-[190px] max-compact:max-h-[145px]";
  const audioLanguage = story.userCreated
    ? story.language || language
    : language;
  const recordedAudio = story.audioFiles?.[audioLanguage];
  const timingUrl = story.timingFiles?.[audioLanguage];
  const fullStoryText = useMemo(() => pages.join("\n\n"), [pages]);
  const pageOffsets = useMemo(() => {
    let offset = 0;
    return pages.map((page) => {
      const pageStart = offset;
      offset += page.length + 2;
      return pageStart;
    });
  }, [pages]);
  const [currentPage, setCurrentPage] = useState(0);
  const [textSize, setTextSize] = useState(1.2);
  const [completed, setCompleted] = useState(false);
  const [activeMode, setActiveMode] = useState(mode);
  const [layoutMode, setLayoutMode] = useState("pages");
  const [controlsCollapsed, setControlsCollapsed] = useState(false);
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [loadedProgressKey, setLoadedProgressKey] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [timingSegments, setTimingSegments] = useState([]);
  const [timingStatus, setTimingStatus] = useState("missing");
  const [activeTimingSegmentIndex, setActiveTimingSegmentIndex] = useState(-1);
  const [seekRequest, setSeekRequest] = useState(null);
  const [audioPosition, setAudioPosition] = useState(0);
  const [turningSheet, setTurningSheet] = useState(null);
  const pageElementsRef = useRef([]);
  const lastSegmentRef = useRef(-1);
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
      ? `h-[min(84vh,820px)] min-h-[700px] ${isIllustratedSpread ? "max-compact:h-[min(190vh,1350px)] max-compact:min-h-[1020px]" : "max-compact:h-[min(170vh,1200px)] max-compact:min-h-[900px]"} max-compact:grid-rows-[minmax(0,1fr)_12px_minmax(0,1fr)]`
      : "";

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
        const restoredPage = Math.min(
          Math.max(savedPage, 0),
          Math.max(totalPages - 1, 0),
        );
        setCurrentPage(restoredPage);
        setCompleted(Boolean(record?.completed && savedPage >= totalPages - 1));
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
  }, [audioLanguage, progressKey, story.id, totalPages]);

  useEffect(() => {
    setActiveMode(mode);
  }, [mode, story.id]);

  const updatePageFromScroll = useCallback(() => {
    if (layoutMode !== "scroll" || activeMode !== "read") return;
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
  }, [activeMode, layoutMode, totalPages]);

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
    progressKey,
    progressLoaded,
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

  const renderSheetFace = (pageIndex) => {
    if (isIllustratedSpread) {
      return (
        <div
          className={`${bookPageClasses} grid h-full place-items-center overflow-hidden`}
        >
          {pages[pageIndex] ? renderSpreadText(pages[pageIndex], pageIndex) : null}
        </div>
      );
    }

    const pageImage = getStoryPageImage(story, pageIndex, language);
    return (
      <div className={`${bookPageClasses} h-full overflow-hidden`}>
        <p
          className={`${storyTextClasses} ${storyTextFlowClasses}`}
          style={{ fontSize: `${textSize}rem` }}
        >
          {pages[pageIndex]}
        </p>
        {pageImage && (
          <img
            className={`mx-auto mt-3 block w-full max-w-[520px] rounded-xl object-contain ${pageImageSizeClasses}`}
            src={pageImage}
            alt=""
          />
        )}
      </div>
    );
  };

  const spreadStartPage = isIllustratedSpread
    ? currentPage
    : Math.floor(currentPage / 2) * 2;

  const goToSpread = (direction) => {
    if (turningSheet) return;
    const spreadStart = isIllustratedSpread
      ? currentPage
      : Math.floor(currentPage / 2) * 2;
    const lastSpreadStart = isIllustratedSpread
      ? totalPages - 1
      : Math.floor((totalPages - 1) / 2) * 2;
    const nextSpreadStart = Math.min(
      Math.max(spreadStart + direction * (isIllustratedSpread ? 1 : 2), 0),
      lastSpreadStart,
    );
    if (nextSpreadStart === spreadStart) return;
    const isForward = direction > 0;
    setTurningSheet({
      direction: isForward ? "next" : "previous",
      frontPage: isIllustratedSpread
        ? spreadStartPage
        : isForward
          ? spreadStartPage + 1
          : spreadStartPage,
      backPage: isIllustratedSpread
        ? nextSpreadStart
        : isForward
          ? nextSpreadStart
          : nextSpreadStart + 1,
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
      );
    }
    return pageText;
  };

  const renderPageContent = (pageText, pageIndex) => {
    const pageImage = getStoryPageImage(story, pageIndex, language);
    return (
      <>
        <p
          className={`${storyTextClasses} ${storyTextFlowClasses}`}
          style={{ fontSize: `${textSize}rem` }}
        >
          {textForPage(pageText, pageIndex)}
        </p>
        {pageImage && (
          <img
            className={`mx-auto mt-3 block w-full max-w-[520px] rounded-xl object-contain ${pageImageSizeClasses}`}
            src={pageImage}
            alt=""
          />
        )}
      </>
    );
  };

  const renderSpreadImage = (spreadIndex) => {
    const image = getStoryPageImage(story, spreadIndex, language);
    return image ? (
      <div className="grid h-full w-full place-items-center">
        <img
          className="max-h-full max-w-full rounded-xl border-[3px] border-white/80 object-contain shadow-[0_5px_15px_rgba(56,45,35,0.15)]"
          src={image}
          alt=""
        />
      </div>
    ) : null;
  };

  const renderSpreadText = (pageText, pageIndex) => (
    <p
      className={`m-0 w-full max-w-[700px] whitespace-pre-line font-story ${storyTextFlowClasses} text-reader-ink`}
      style={{ fontSize: `${textSize}rem` }}
    >
      {textForPage(pageText, pageIndex)}
    </p>
  );

  const pageNumber = currentPage + 1;
  const spreadEndPage = isIllustratedSpread
    ? spreadStartPage
    : Math.min(spreadStartPage + 1, totalPages - 1);
  const spreadLabel = isIllustratedSpread
    ? `${text.page} ${spreadStartPage + 1} ${text.of} ${totalPages}`
    : spreadEndPage > spreadStartPage
      ? `${text.page} ${spreadStartPage + 1}–${spreadEndPage + 1} ${text.of} ${totalPages}`
      : `${text.page} ${spreadStartPage + 1} ${text.of} ${totalPages}`;
  const lastSpreadStart = isIllustratedSpread
    ? totalPages - 1
    : Math.floor((totalPages - 1) / 2) * 2;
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
          ← {text.backToStories}
        </button>
        <p>{text.readerUnavailable}</p>
      </section>
    );
  }

  if (!progressLoaded || loadedProgressKey !== progressKey) {
    return (
      <section className={readerPageClasses}>
        <button className={backButtonClasses} type="button" onClick={onBack}>
          ← {text.backToStories}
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
          ← {text.backToStories}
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
              className={`${bookClasses} ${pageBookLayoutClasses}`}
            >
              {layoutMode === "pages" ? (
                <>
                  <article
                    className={`${bookPaperClasses} ${bookPageClasses} min-h-0 ${isIllustratedSpread ? "grid place-items-center" : ""} border-r-0 rounded-[14px_3px_3px_13px] shadow-[inset_-11px_0_18px_rgba(80,66,47,0.09),inset_0_0_0_6px_rgba(181,159,119,0.06)] max-compact:border-r max-compact:border-b-0 max-compact:rounded-[10px_10px_2px_2px] max-compact:shadow-[inset_0_-11px_18px_rgba(80,66,47,0.09),inset_0_0_0_6px_rgba(181,159,119,0.06)]`}
                    style={{ height: "100%", minHeight: 0 }}
                    aria-label={`${text.page} ${spreadStartPage + 1} ${text.of} ${totalPages}`}
                    aria-hidden={isIllustratedSpread || undefined}
                  >
                    {isIllustratedSpread
                      ? renderSpreadImage(spreadStartPage)
                      : renderPageContent(pages[spreadStartPage], spreadStartPage)}
                  </article>
                  <div
                    className="relative z-[1] bg-[linear-gradient(90deg,_rgba(76,54,37,0.12),_#967252_36%,_#705139_52%,_#b18a64_76%,_rgba(76,54,37,0.16))] shadow-[inset_1px_0_rgba(255,255,255,0.24),inset_-1px_0_rgba(48,32,21,0.28)] dark:bg-[linear-gradient(90deg,_#202921,_#596a58_36%,_#334337_52%,_#748368_76%,_#202921)] max-compact:h-3 max-compact:bg-[linear-gradient(180deg,_rgba(76,54,37,0.12),_#967252_36%,_#705139_52%,_#b18a64_76%,_rgba(76,54,37,0.16))] max-compact:shadow-[inset_0_1px_rgba(255,255,255,0.24),inset_0_-1px_rgba(48,32,21,0.28)] dark:max-compact:bg-[linear-gradient(180deg,_#202921,_#596a58_36%,_#334337_52%,_#748368_76%,_#202921)]"
                    aria-hidden="true"
                  />
                  <article
                    className={`${bookPaperClasses} ${bookPageClasses} min-h-0 ${isIllustratedSpread ? "grid place-items-center" : ""} border-l-0 rounded-[3px_14px_13px_3px] shadow-[inset_12px_0_19px_rgba(80,66,47,0.08),inset_0_0_0_6px_rgba(181,159,119,0.06)] max-compact:border-t-0 max-compact:border-l max-compact:rounded-[2px_2px_10px_10px] max-compact:shadow-[inset_0_11px_19px_rgba(80,66,47,0.08),inset_0_0_0_6px_rgba(181,159,119,0.06)]`}
                    style={{ height: "100%", minHeight: 0 }}
                    aria-label={
                      isIllustratedSpread
                        ? `${text.page} ${spreadStartPage + 1} ${text.of} ${totalPages}`
                        : spreadStartPage + 1 < totalPages
                          ? `${text.page} ${spreadStartPage + 2} ${text.of} ${totalPages}`
                          : undefined
                    }
                    aria-hidden={!isIllustratedSpread && spreadStartPage + 1 >= totalPages}
                  >
                    {isIllustratedSpread
                      ? renderSpreadText(
                          pages[spreadStartPage],
                          spreadStartPage,
                        )
                      : spreadStartPage + 1 < totalPages
                        ? renderPageContent(
                            pages[spreadStartPage + 1],
                            spreadStartPage + 1,
                          )
                        : null}
                  </article>
                  {turningSheet && (
                    <div
                      className={`absolute bottom-0 top-0 z-10 w-[calc((100%-25px)/2)] [transform-style:preserve-3d] will-change-transform ${turningSheet.direction === "next" ? "right-0 origin-left animate-[real-page-turn-forward_1100ms_cubic-bezier(.42,0,.25,1)_forwards] max-compact:top-1/2 max-compact:w-full max-compact:origin-top" : "left-0 origin-right animate-[real-page-turn-backward_1100ms_cubic-bezier(.42,0,.25,1)_forwards] max-compact:bottom-1/2 max-compact:top-0 max-compact:origin-bottom"}`}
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
              ) : (
                <article
                  className={`${bookPaperClasses} ${bookPageClasses} col-span-full min-h-[450px] rounded-[14px] shadow-[inset_0_0_0_6px_rgba(181,159,119,0.06)] max-compact:rounded-[10px]`}
                  aria-label={getStoryTitle(story, language)}
                >
                  <div className="mx-auto mt-[26px] grid max-w-[700px] gap-5 max-compact:mt-[22px] max-compact:gap-[18px]">
                    {pages.map((pageText, index) => (
                      <section
                        ref={(element) => {
                          pageElementsRef.current[index] = element;
                        }}
                        className="scroll-mt-28 max-compact:scroll-mt-[110px]"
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
            </div>
            {layoutMode === "pages" && (
              <>
                <button
                  className="absolute left-[-24px] top-1/2 z-20 grid size-[52px] -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-card text-[25px] font-bold text-green-dark shadow-[0_5px_15px_rgba(39,54,43,0.18)] transition-[transform,background,box-shadow] hover:scale-105 hover:bg-soft-surface hover:shadow-[0_7px_18px_rgba(39,54,43,0.22)] active:scale-95 disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100 max-tablet:left-1 max-tablet:size-12 max-compact:top-1/4 max-compact:left-1"
                  type="button"
                  onClick={() => goToSpread(-1)}
                  disabled={spreadStartPage === 0}
                  aria-label={text.previousPage}
                >
                  ←
                </button>
                <button
                  className="absolute right-[-24px] top-1/2 z-20 grid size-[52px] -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-card text-[25px] font-bold text-green-dark shadow-[0_5px_15px_rgba(39,54,43,0.18)] transition-[transform,background,box-shadow] hover:scale-105 hover:bg-soft-surface hover:shadow-[0_7px_18px_rgba(39,54,43,0.22)] active:scale-95 disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100 max-tablet:right-1 max-tablet:size-12 max-compact:top-3/4 max-compact:right-1"
                  type="button"
                  onClick={() => goToSpread(1)}
                  disabled={spreadStartPage >= lastSpreadStart}
                  aria-label={text.nextPage}
                >
                  →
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
                <span aria-hidden="true">✦</span>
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
                ✦ {text.readerComplete}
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
            <div className="mt-1 mb-1 flex justify-center" aria-live="polite">
              <span className="text-center text-xs font-extrabold text-muted">
                {spreadLabel}
              </span>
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
                ←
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
                →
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

        <aside
          className={`${readerSidebarClasses} ${controlsCollapsed ? "right-[136px] w-[54px] p-[6px] max-tablet:right-auto max-tablet:w-full" : "max-tablet:grid-cols-2 max-tablet:gap-x-3 max-compact:gap-x-[9px] max-compact:gap-y-0 max-compact:p-2"}`}
          aria-label={text.readerControls}
        >
          <button
            className={`${sidebarToggleClasses} ${controlsCollapsed ? "w-10 justify-center p-0 max-tablet:w-full max-tablet:justify-start max-tablet:px-[9px] max-tablet:py-[7px]" : "max-tablet:col-span-full"}`}
            type="button"
            onClick={() => setControlsCollapsed((collapsed) => !collapsed)}
            aria-label={
              controlsCollapsed ? text.expandControls : text.minimizeControls
            }
            aria-expanded={!controlsCollapsed}
          >
            <span aria-hidden="true">{controlsCollapsed ? "›" : "‹"}</span>
            {!controlsCollapsed && <span>{text.minimizeControls}</span>}
          </button>
          {!controlsCollapsed && (
            <>
              <div className={sidebarGroupClasses}>
                <span className={sidebarLabelClasses}>{text.textSize}</span>
                <div
                  className={sidebarControlGroupClasses}
                  role="group"
                  aria-label={text.textSize}
                >
                  <button
                    className={sidebarButtonClasses}
                    type="button"
                    onClick={() =>
                      setTextSize((size) =>
                        Math.max(
                          MIN_TEXT_SIZE,
                          Number((size - TEXT_SIZE_STEP).toFixed(1)),
                        ),
                      )
                    }
                    disabled={textSize <= MIN_TEXT_SIZE}
                    aria-label={text.smallerText}
                  >
                    A−
                  </button>
                  <button
                    className={sidebarButtonClasses}
                    type="button"
                    onClick={() =>
                      setTextSize((size) =>
                        Math.min(
                          MAX_TEXT_SIZE,
                          Number((size + TEXT_SIZE_STEP).toFixed(1)),
                        ),
                      )
                    }
                    disabled={textSize >= MAX_TEXT_SIZE}
                    aria-label={text.largerText}
                  >
                    A+
                  </button>
                </div>
              </div>
              <div className={sidebarGroupClasses}>
                <span className={sidebarLabelClasses}>
                  {text.readingLayout}
                </span>
                <div
                  className={sidebarControlGroupClasses}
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
              </div>
            </>
          )}
        </aside>
      </div>
      {storageError && (
        <p className="mt-3 mb-0 text-xs text-[#9d5847]" role="status">
          {text.saveProgressError}
        </p>
      )}
    </section>
  );
}
