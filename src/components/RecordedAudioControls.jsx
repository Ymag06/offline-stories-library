import { useEffect, useRef, useState } from "react";
import {
  ForwardIcon,
  PauseIcon,
  PlayIcon,
  RewindIcon,
} from "./Icons.jsx";

const skipButtonClasses =
  "inline-flex min-h-[clamp(32px,4.8vw,36px)] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#dfcfb9] bg-white px-[clamp(7px,1.5vw,10px)] text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#384b6b] shadow-[0_2px_0_rgba(62,45,31,0.1)] transition-[transform,background,border-color,box-shadow] hover:-translate-y-px hover:border-[#315fce]/45 hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none disabled:cursor-default disabled:opacity-45 disabled:hover:translate-y-0 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#E7DDD0] dark:shadow-[0_2px_0_rgba(0,0,0,0.34)] dark:hover:border-[#EAB952]/50 dark:hover:bg-[#37312A]";
const speedOptions = [0.75, 1, 1.25, 1.5];
const AUDIO_SPEED_KEY = "story-library-audio-speed";

function readSavedPlaybackRate() {
  try {
    const saved = Number(window.localStorage.getItem(AUDIO_SPEED_KEY));
    return speedOptions.includes(saved) ? saved : 1;
  } catch {
    return 1;
  }
}

function blurIfPointerClick(event) {
  if (event.detail > 0) event.currentTarget.blur();
}

function formatTime(seconds) {
  const bounded = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(bounded / 60)}:${String(bounded % 60).padStart(2, "0")}`;
}

export default function RecordedAudioControls({
  src,
  labels,
  initialPosition = 0,
  onPositionChange,
  onPlaybackTime,
  onComplete,
  onReadInstead,
  suspendAudio = false,
  seekRequest,
  toggleRequest = 0,
  timingNotice,
}) {
  const audioRef = useRef(null);
  const onPlaybackTimeRef = useRef(onPlaybackTime);
  const initialPositionRef = useRef(initialPosition);
  const lastSavedPositionRef = useRef(initialPosition);
  const lastToggleRef = useRef(toggleRequest);
  const lastSeekKeyRef = useRef(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [position, setPosition] = useState(initialPosition);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(readSavedPlaybackRate);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    onPlaybackTimeRef.current = onPlaybackTime;
  }, [onPlaybackTime]);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";

    setAudioUrl("");
    setStatus("loading");
    fetch(src, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Narration could not be loaded");
        return response.blob();
      })
      .then((audioFile) => {
        objectUrl = URL.createObjectURL(audioFile);
        setAudioUrl(objectUrl);
      })
      .catch((error) => {
        if (error.name !== "AbortError") setStatus("error");
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) return undefined;

    let active = true;
    const prepareAudio = () => {
      if (!active) return;
      const total = Number.isFinite(audio.duration) ? audio.duration : 0;
      setDuration(total);
      const resumeAt = Math.min(
        Math.max(0, initialPositionRef.current),
        Math.max(0, total - 0.25),
      );
      audio.currentTime = resumeAt;
      audio.playbackRate = playbackRate;
      setPosition(resumeAt);
      lastSavedPositionRef.current = resumeAt;
      onPlaybackTimeRef.current?.(resumeAt);
      setStatus("paused");
    };

    if (audio.readyState >= 1) prepareAudio();
    else audio.addEventListener("loadedmetadata", prepareAudio, { once: true });

    return () => {
      active = false;
      audio.pause();
      audio.removeEventListener("loadedmetadata", prepareAudio);
    };
  }, [audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl || status !== "playing") return undefined;

    let frameId = 0;
    const tick = () => {
      if (audio.paused || audio.ended) return;
      onPlaybackTimeRef.current?.(audio.currentTime + 0.05);
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [audioUrl, status]);

  useEffect(() => {
    if (suspendAudio) audioRef.current?.pause();
  }, [suspendAudio]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [audioUrl, playbackRate]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUDIO_SPEED_KEY, String(playbackRate));
    } catch {
      // Keep the selected playback speed for this session if storage is unavailable.
    }
  }, [playbackRate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !seekRequest || !duration) return;

    const requestKey = seekRequest.id ?? seekRequest.requestedAt ?? seekRequest;
    if (lastSeekKeyRef.current === requestKey) return;
    lastSeekKeyRef.current = requestKey;

    const wasPlaying = !audio.paused && !audio.ended;
    const rawTarget = Number.isFinite(seekRequest.delta)
      ? audio.currentTime + seekRequest.delta
      : Number(seekRequest.seconds);
    if (!Number.isFinite(rawTarget)) return;

    const nextPosition = Math.max(0, Math.min(duration, rawTarget));
    audio.currentTime = nextPosition;
    setPosition(nextPosition);
    onPlaybackTimeRef.current?.(nextPosition);
    savePosition(nextPosition, true);

    if (seekRequest.pause) {
      audio.pause();
      setStatus("paused");
    } else if (seekRequest.preservePlayState) {
      if (wasPlaying) {
        audio.play().catch(() => setStatus("error"));
      } else {
        setStatus((current) => (current === "ended" ? "paused" : current));
      }
    } else {
      audio.play().catch(() => setStatus("error"));
    }
  }, [duration, seekRequest]);

  useEffect(() => {
    if (toggleRequest === lastToggleRef.current) return;
    lastToggleRef.current = toggleRequest;
    const audio = audioRef.current;
    if (!audio || status === "loading" || status === "error") return;
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      audio.play().catch(() => setStatus("error"));
    } else {
      audio.pause();
    }
  }, [status, toggleRequest]);

  const savePosition = (seconds, force = false) => {
    if (force || Math.abs(seconds - lastSavedPositionRef.current) >= 5) {
      lastSavedPositionRef.current = seconds;
      onPositionChange?.(seconds);
    }
  };

  const updatePosition = (seconds) => {
    setPosition(seconds);
    onPlaybackTime?.(seconds);
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setPosition(audio.currentTime);
    savePosition(audio.currentTime);
  };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      audio.play().catch(() => setStatus("error"));
    } else {
      audio.pause();
    }
  };

  const seekBy = (amount) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const nextPosition = Math.max(
      0,
      Math.min(duration, audio.currentTime + amount),
    );
    audio.currentTime = nextPosition;
    updatePosition(nextPosition);
    savePosition(nextPosition, true);
    if (audio.paused) {
      setStatus((current) => (current === "ended" ? "paused" : current));
    }
  };

  const handleSeek = (value) => {
    const audio = audioRef.current;
    const nextPosition = Math.max(0, Math.min(duration, Number(value)));
    if (audio) audio.currentTime = nextPosition;
    updatePosition(nextPosition);
    savePosition(nextPosition, true);
    if (!audio || audio.paused) {
      setStatus((current) => (current === "ended" ? "paused" : current));
    }
  };

  const handleEnded = () => {
    setStatus("ended");
    updatePosition(duration);
    savePosition(0, true);
    onComplete?.();
  };

  const unavailable = status === "error";
  const statusLabel =
    status === "loading"
      ? labels.speechChecking
      : status === "error"
        ? labels.speechError
        : status === "playing"
          ? labels.audioPlaying
          : status === "ended"
            ? labels.recordingFinished
            : labels.audioPaused;

  return (
    <section
      className="mt-2.5 rounded-[18px] border border-[#dfcfb9] bg-[#fffaf2] px-3.5 py-2.5 text-[#2c221b] shadow-[0_6px_18px_rgba(62,45,31,0.08)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#221F1C] dark:text-[#F3ECE1] max-compact:px-3 max-compact:py-2.5"
      aria-label={labels.listenControls}
    >
      <audio
        ref={audioRef}
        src={audioUrl || undefined}
        preload="auto"
        onPlay={() => {
          setStatus("playing");
          if (audioRef.current) onPlaybackTime?.(audioRef.current.currentTime);
        }}
        onPause={() => {
          if (audioRef.current && !audioRef.current.ended) {
            setStatus("paused");
            updatePosition(audioRef.current.currentTime);
            savePosition(audioRef.current.currentTime, true);
          }
        }}
        onTimeUpdate={handleTimeUpdate}
        onSeeked={() => {
          if (audioRef.current) updatePosition(audioRef.current.currentTime);
        }}
        onDurationChange={() => {
          const total = audioRef.current?.duration;
          if (Number.isFinite(total)) setDuration(total);
        }}
        onEnded={handleEnded}
        onError={() => setStatus("error")}
        className="sr-only"
      />

      {unavailable ? (
        <div className="flex items-center justify-between gap-2.5 rounded-xl bg-[#fff2ee] px-3.5 py-2.5 dark:bg-[#3A2322] max-compact:px-3">
          <div className="min-w-0">
            <strong className="block text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#7d3b34] dark:text-[#ffd2cc]" role="status">
              {labels.speechError}
            </strong>
            <p className="mt-0.5 mb-0 text-[clamp(11px,1.5vw,12px)] leading-[1.45] text-[#7d3b34] dark:text-[#ffd2cc]">
              {labels.speechErrorHelp}
            </p>
          </div>
          <button
            className="inline-flex min-h-[clamp(34px,5vw,40px)] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border-0 bg-[#315fce] px-[clamp(10px,2vw,16px)] text-[clamp(11px,1.6vw,12px)] font-extrabold text-white hover:bg-[#264eaf] warm:bg-[#DBC282] warm:text-[#3E3226] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666]"
            type="button"
            onClick={onReadInstead}
          >
            {labels.readInstead}
          </button>
        </div>
      ) : (
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-[clamp(6px,1.4vw,10px)] max-compact:grid max-compact:grid-cols-[auto_1fr] max-compact:gap-2">
            {/* Play / Pause primary control */}
            <button
              className="inline-flex min-h-[clamp(34px,5.2vw,40px)] shrink-0 cursor-pointer items-center justify-center gap-[clamp(4px,0.9vw,6px)] whitespace-nowrap rounded-full border-0 bg-[#315fce] px-[clamp(10px,2vw,16px)] text-[clamp(11px,1.7vw,12px)] font-extrabold text-white shadow-[0_3px_0_#224499,0_6px_14px_rgba(49,95,206,0.2)] transition-[transform,background,box-shadow] hover:-translate-y-px hover:bg-[#264eaf] active:translate-y-px active:shadow-none disabled:cursor-wait disabled:opacity-60 warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_3px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] dark:hover:bg-[#F2C666]"
              type="button"
              onClick={(event) => {
                blurIfPointerClick(event);
                togglePlayback();
              }}
              disabled={status === "loading"}
              aria-label={
                status === "playing" ? labels.pauseAudio : labels.playAudio
              }
            >
              {status === "playing" ? <PauseIcon className="size-[clamp(13px,1.9vw,16px)]" /> : <PlayIcon className="size-[clamp(13px,1.9vw,16px)]" />}
              <span>{status === "playing" ? labels.pauseAudio : labels.playAudio}</span>
            </button>

            {/* Skip -5s, Scrubber, Skip +5s */}
            <div className="flex min-w-[200px] flex-1 items-center gap-[clamp(6px,1.2vw,8px)] max-compact:col-span-full max-compact:min-w-0">
              <button
                className={skipButtonClasses}
                type="button"
                onClick={(event) => {
                  blurIfPointerClick(event);
                  seekBy(-5);
                }}
                disabled={!duration}
                aria-label={labels.seekBackward}
              >
                <RewindIcon className="size-[clamp(12px,1.7vw,14px)]" />
                <span>5s</span>
              </button>

              <div className="min-w-0 flex-1">
                <label className="sr-only" htmlFor="recorded-audio-position">
                  {labels.recordingPositionSlider}
                </label>
                <input
                  className="m-0 block min-h-6 w-full cursor-pointer accent-[#315fce] focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-wait warm:accent-[#B3934E] dark:accent-[#EAB952]"
                  id="recorded-audio-position"
                  type="range"
                  min="0"
                  max={duration || 0}
                  step="0.1"
                  value={Math.min(position, duration || 0)}
                  disabled={!duration}
                  onChange={(event) => handleSeek(event.target.value)}
                  onPointerUp={(event) => event.currentTarget.blur()}
                />
                <div
                  className="flex items-center justify-between text-[10px] font-bold tabular-nums text-[#7c6550] warm:text-[#73624E] dark:text-[#B9AEA0]"
                  aria-live="off"
                >
                  <span>{formatTime(position)}</span>
                  <span className="truncate px-2 font-semibold" role="status" aria-live="polite">
                    {statusLabel}
                  </span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              <button
                className={skipButtonClasses}
                type="button"
                onClick={(event) => {
                  blurIfPointerClick(event);
                  seekBy(5);
                }}
                disabled={!duration}
                aria-label={labels.seekForward}
              >
                <span>5s</span>
                <ForwardIcon className="size-[clamp(12px,1.7vw,14px)]" />
              </button>
            </div>

            {/* One-tap Speed Pills */}
            <div
              className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#dfcfb9] bg-white p-0.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#1B1815] max-compact:col-start-2 max-compact:row-start-1 max-compact:justify-self-end"
              role="group"
              aria-label={labels.playbackSpeed}
            >
              {speedOptions.map((rate) => {
                const active = playbackRate === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    aria-pressed={active}
                    onClick={(event) => {
                      blurIfPointerClick(event);
                      setPlaybackRate(rate);
                    }}
                    className={`min-h-[clamp(28px,4.2vw,32px)] cursor-pointer rounded-full border-0 px-[clamp(6px,1.2vw,8px)] text-[clamp(10.5px,1.5vw,11px)] font-extrabold transition-colors ${
                      active
                        ? "bg-[#315fce] text-white warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]"
                        : "bg-transparent text-[#5d4b3c] hover:bg-[#f2f6ff] warm:text-[#5B4631] warm:hover:bg-[#DFCA9E] dark:text-[#C5B9A8] dark:hover:bg-[#2B2723]"
                    }`}
                  >
                    {rate}×
                  </button>
                );
              })}
            </div>
          </div>

          {labels.readAlongKeyboardHint && (
            <p className="m-0 text-center text-[11px] font-medium text-[#7c6550] warm:text-[#73624E] dark:text-[#A89E90] max-tablet:hidden">
              {labels.readAlongKeyboardHint}
            </p>
          )}

          {timingNotice && (
            <p
              className="m-0 rounded-xl border border-[#dfcfb9]/70 bg-white/80 px-3 py-1.5 text-[11px] leading-[1.45] text-[#5d4b3c] warm:border-[#C6A76E]/75 warm:bg-[#E7D5B4]/80 warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723]/85 dark:text-[#DDD2C2]"
              role="status"
            >
              {timingNotice}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
