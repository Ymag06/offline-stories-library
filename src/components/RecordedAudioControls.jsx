import { useEffect, useRef, useState } from "react";
import {
  ForwardIcon,
  PauseIcon,
  PlayIcon,
  RewindIcon,
} from "./Icons.jsx";

const skipButtonClasses =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#dfcfb9] bg-white px-3 text-xs font-extrabold text-[#384b6b] shadow-[0_3px_0_rgba(62,45,31,0.1)] transition-[transform,background,border-color,box-shadow] hover:-translate-y-px hover:border-[#315fce]/45 hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none disabled:cursor-default disabled:opacity-45 disabled:hover:translate-y-0 dark:border-line dark:bg-[#26324a] dark:text-[#dce6ff] dark:shadow-[0_3px_0_rgba(0,0,0,0.28)] dark:hover:border-[#83a9ff]/50 dark:hover:bg-[#303f5d]";
const speedOptions = [0.75, 1, 1.25, 1.5];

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
  timingNotice,
}) {
  const audioRef = useRef(null);
  const onPlaybackTimeRef = useRef(onPlaybackTime);
  const initialPositionRef = useRef(initialPosition);
  const lastSavedPositionRef = useRef(initialPosition);
  const [audioUrl, setAudioUrl] = useState("");
  const [position, setPosition] = useState(initialPosition);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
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
      audio.play().catch(() => {
        if (active) setStatus("paused");
      });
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
    const audio = audioRef.current;
    if (!audio || !seekRequest || !duration) return;

    const nextPosition = Math.max(
      0,
      Math.min(duration, Number(seekRequest.seconds)),
    );
    audio.currentTime = nextPosition;
    setPosition(nextPosition);
    onPlaybackTimeRef.current?.(nextPosition);
    savePosition(nextPosition, true);
    audio.play().catch(() => setStatus("error"));
  }, [duration, seekRequest]);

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
  };

  const handleSeek = (value) => {
    const audio = audioRef.current;
    const nextPosition = Math.max(0, Math.min(duration, Number(value)));
    if (audio) audio.currentTime = nextPosition;
    updatePosition(nextPosition);
    savePosition(nextPosition, true);
  };

  const handleEnded = () => {
    setStatus("ended");
    updatePosition(duration);
    savePosition(0, true);
    onComplete?.();
  };

  const unavailable = status === "error";

  return (
      <section
      className="mt-3 rounded-[20px] border border-[#dfcfb9] bg-[#fffaf2] px-4 py-3.5 text-[#2c221b] shadow-[0_8px_22px_rgba(62,45,31,0.08)] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] dark:border-line dark:bg-[#1e273c] dark:text-[#eef3ff] max-compact:px-3 max-compact:py-3"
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {!unavailable && status !== "loading" && (
            <button
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#315fce] px-5 text-sm font-extrabold text-white shadow-[0_4px_0_#224499,0_8px_16px_rgba(49,95,206,0.24)] transition-[transform,background,box-shadow] hover:-translate-y-0.5 hover:bg-[#264eaf] active:translate-y-0.5 active:shadow-none warm:bg-[#E8D39A] warm:text-[#3E3226] warm:shadow-[0_4px_0_#C7AA63] warm:hover:bg-[#DFC684] dark:bg-[#416fda] dark:shadow-[0_4px_0_#274999] dark:hover:bg-[#527fe6]"
              type="button"
              onClick={togglePlayback}
              aria-label={
                status === "playing" ? labels.pauseAudio : labels.playAudio
              }
            >
              {status === "playing" ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
              <span>{status === "playing" ? labels.pauseAudio : labels.playAudio}</span>
            </button>
          )}
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#7c6550] dark:text-[#9cbaff]">
              {labels.listenLabel}
            </span>
            <p
              className="mt-0.5 mb-0 text-xs font-bold text-[#2b3c5e] dark:text-[#eef3ff]"
              role="status"
              aria-live="polite"
            >
              {status === "loading"
                ? labels.speechChecking
                : status === "error"
                  ? labels.speechError
                  : status === "playing"
                    ? labels.audioPlaying
                    : status === "ended"
                      ? labels.recordingFinished
                      : labels.audioPaused}
            </p>
          </div>
        </div>

        {!unavailable && (
          <label className="inline-flex items-center gap-2 rounded-full border border-[#dfcfb9] bg-white px-3 py-1.5 text-[11px] font-bold text-[#5d4b3c] dark:border-line dark:bg-[#26324a] dark:text-[#cad6ee]">
            <span>{labels.playbackSpeed}</span>
            <select
              className="cursor-pointer border-0 bg-transparent text-xs font-extrabold text-[#253b69] outline-none dark:text-[#eef3ff]"
              value={playbackRate}
              onChange={(event) => setPlaybackRate(Number(event.target.value))}
            >
              {speedOptions.map((rate) => (
                <option className="bg-white text-[#253b69] dark:bg-[#1e273c] dark:text-[#eef3ff]" key={rate} value={rate}>
                  {rate}×
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {unavailable ? (
        <div className="mt-3 flex items-center justify-between gap-4 rounded-xl bg-[#fff2ee] px-3.5 py-2.5 dark:bg-[#3a2726] max-compact:flex-col max-compact:items-stretch">
          <p className="m-0 max-w-[570px] text-xs leading-[1.55] text-[#7d3b34] dark:text-[#ffd2cc]">
            {labels.speechErrorHelp}
          </p>
          <button
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-[#315fce] px-4 text-xs font-extrabold text-white hover:bg-[#264eaf]"
            type="button"
            onClick={onReadInstead}
          >
            {labels.readInstead}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-[auto_minmax(60px,1fr)_auto] items-center gap-2.5 max-compact:grid-cols-2 max-compact:gap-2">
            <button
              className={skipButtonClasses}
              type="button"
              onClick={() => seekBy(-5)}
              disabled={!duration}
              aria-label={labels.seekBackward}
            >
              <RewindIcon className="size-3.5" />
              <span>5s</span>
            </button>
            <div className="min-w-0 max-compact:col-span-full max-compact:row-start-1">
              <label className="sr-only" htmlFor="recorded-audio-position">
                {labels.recordingPositionSlider}
              </label>
              <input
                className="m-0 block min-h-7 w-full cursor-pointer accent-[#315fce] focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-wait warm:accent-[#C7AA63] dark:accent-[#83a9ff]"
                id="recorded-audio-position"
                type="range"
                min="0"
                max={duration || 0}
                step="0.1"
                value={Math.min(position, duration || 0)}
                disabled={!duration}
                onChange={(event) => handleSeek(event.target.value)}
              />
              <div
                className="flex justify-between text-[11px] font-semibold tabular-nums text-[#7c6550] dark:text-[#b4c0d8]"
                aria-live="off"
              >
                <span>{formatTime(position)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
            <button
              className={skipButtonClasses}
              type="button"
              onClick={() => seekBy(5)}
              disabled={!duration}
              aria-label={labels.seekForward}
            >
              <span>5s</span>
              <ForwardIcon className="size-3.5" />
            </button>
          </div>

          <p className="mt-2 mb-0 text-[11px] leading-[1.45] text-[#7c6550] dark:text-[#a8b6d1]">
            {labels.recordingPositionHelp}
          </p>

          {timingNotice && (
            <p
              className="mt-2 mb-0 rounded-xl border border-[#dfcfb9]/70 bg-white/80 px-3 py-2 text-[11px] leading-[1.5] text-[#5d4b3c] dark:border-line dark:bg-[#26324a]/80 dark:text-[#d2dcf2]"
              role="status"
            >
              {timingNotice}
            </p>
          )}
        </>
      )}
    </section>
  );
}
