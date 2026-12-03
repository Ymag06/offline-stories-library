import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BackButton from "../components/BackButton.jsx";
import CelebrationBurst from "../components/CelebrationBurst.jsx";
import { StarIcon, VolumeOffIcon, VolumeOnIcon } from "../components/Icons.jsx";
import OwlMascot from "../components/OwlMascot.jsx";
import { getStoryChallenge } from "../data/storyChallenges/index.js";
import {
  awardChallengeQuestionPoints,
  CHALLENGE_QUESTION_POINTS,
} from "../lib/points.js";
import { usePointsSummary } from "../lib/usePointsSummary.js";
import {
  clearStoryQuizProgress,
  resolveQuizSession,
  saveStoryQuizProgress,
} from "../lib/quizProgress.js";
import {
  playCorrectSound,
  playIncorrectSound,
  readQuizSoundEnabled,
  saveQuizSoundEnabled,
} from "../lib/quizSounds.js";
import { getStoryTitle } from "../lib/storyContent.js";

function makeQuestionLabel(template, current, total) {
  return template.replace("{current}", current).replace("{total}", total);
}

export default function ChallengePage({ story, language, text, onBack }) {
  const allQuestions = useMemo(
    () => getStoryChallenge(story.id) || [],
    [story.id],
  );
  const [sessionState, setSessionState] = useState(() =>
    resolveQuizSession(story.id, allQuestions),
  );
  const [selectedOption, setSelectedOption] = useState("");
  const [checked, setChecked] = useState(false);
  const { availablePoints } = usePointsSummary();
  const prevPointsRef = useRef(availablePoints);
  const [starsBumping, setStarsBumping] = useState(false);
  const [pointFeedback, setPointFeedback] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(() =>
    readQuizSoundEnabled(),
  );

  useEffect(() => {
    if (availablePoints > prevPointsRef.current) {
      setStarsBumping(true);
    }
    prevPointsRef.current = availablePoints;
  }, [availablePoints]);

  useEffect(() => {
    setSessionState(resolveQuizSession(story.id, allQuestions));
    setSelectedOption("");
    setChecked(false);
    setPointFeedback(null);
  }, [story.id, allQuestions]);

  const { activeQuestions, correctQuestionIds, questionIndex, finished } =
    sessionState;

  const question = activeQuestions[questionIndex];
  const questionId = question?.question?.en ?? "";
  const correct = Boolean(
    checked && question && selectedOption === question.answer,
  );
  const missedQuestions = useMemo(
    () =>
      allQuestions.filter((item) => !correctQuestionIds.has(item.question.en)),
    [allQuestions, correctQuestionIds],
  );
  const totalSolved = correctQuestionIds.size;
  const allCorrect = missedQuestions.length === 0;

  const toggleSound = () => {
    setSoundEnabled((current) => {
      const next = !current;
      saveQuizSoundEnabled(next);
      return next;
    });
  };

  const checkAnswer = useCallback(() => {
    if (!selectedOption || checked || !question) return;
    const isRight = selectedOption === question.answer;
    setChecked(true);
    setPointFeedback(null);
    if (soundEnabled) {
      if (isRight) playCorrectSound();
      else playIncorrectSound();
    }

    const nextCorrectSet = new Set(correctQuestionIds);
    if (isRight) {
      nextCorrectSet.add(questionId);
      setSessionState((current) => ({
        ...current,
        correctQuestionIds: nextCorrectSet,
      }));
      awardChallengeQuestionPoints(story.id, questionId)
        .then((result) => {
          setPointFeedback({ questionId, awarded: result.awarded });
        })
        .catch(() => setPointFeedback({ questionId, error: true }));
    }

    const isLastInRound = questionIndex >= activeQuestions.length - 1;
    saveStoryQuizProgress(story.id, {
      activeQuestionIds: activeQuestions.map((item) => item.question.en),
      correctQuestionIds: Array.from(nextCorrectSet),
      questionIndex: isLastInRound ? questionIndex : questionIndex + 1,
      finished: isLastInRound,
    });
  }, [
    activeQuestions,
    checked,
    correctQuestionIds,
    question,
    questionId,
    questionIndex,
    selectedOption,
    soundEnabled,
    story.id,
  ]);

  const nextQuestion = useCallback(() => {
    if (questionIndex >= activeQuestions.length - 1) {
      setSessionState((current) => ({ ...current, finished: true }));
      return;
    }
    setSessionState((current) => ({
      ...current,
      questionIndex: current.questionIndex + 1,
    }));
    setSelectedOption("");
    setChecked(false);
    setPointFeedback(null);
  }, [activeQuestions.length, questionIndex]);

  const retryMissed = useCallback(() => {
    if (missedQuestions.length === 0) return;
    setSessionState({
      activeQuestions: missedQuestions,
      correctQuestionIds,
      questionIndex: 0,
      finished: false,
    });
    setSelectedOption("");
    setChecked(false);
    setPointFeedback(null);
    saveStoryQuizProgress(story.id, {
      activeQuestionIds: missedQuestions.map((item) => item.question.en),
      correctQuestionIds: Array.from(correctQuestionIds),
      questionIndex: 0,
      finished: false,
    });
  }, [correctQuestionIds, missedQuestions, story.id]);

  const restartAll = useCallback(() => {
    clearStoryQuizProgress(story.id);
    setSessionState({
      activeQuestions: allQuestions,
      correctQuestionIds: new Set(),
      questionIndex: 0,
      finished: false,
    });
    setSelectedOption("");
    setChecked(false);
    setPointFeedback(null);
  }, [allQuestions, story.id]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;

      if (finished) {
        if (event.key === "Enter") {
          if (
            target instanceof HTMLElement &&
            target.closest('nav, header, a, [data-quiz-secondary="true"]')
          ) {
            return;
          }
          event.preventDefault();
          if (allCorrect) restartAll();
          else retryMissed();
        }
        return;
      }

      if (!question) return;

      if (!checked) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const options = question.options;
          if (!options.length) return;
          const currentIdx = options.findIndex(
            (opt) => opt.label === selectedOption,
          );
          let nextIdx;
          if (event.key === "ArrowDown") {
            nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % options.length;
          } else {
            nextIdx =
              currentIdx === -1
                ? options.length - 1
                : (currentIdx - 1 + options.length) % options.length;
          }
          setSelectedOption(options[nextIdx].label);
          if (
            document.activeElement instanceof HTMLElement &&
            document.activeElement.closest('[data-quiz-options="true"]')
          ) {
            document.activeElement.blur();
          }
          return;
        }

        if (/^[1-9]$/.test(event.key)) {
          const optionIndex = Number(event.key) - 1;
          if (optionIndex < question.options.length) {
            event.preventDefault();
            setSelectedOption(question.options[optionIndex].label);
            if (
              document.activeElement instanceof HTMLElement &&
              document.activeElement.closest('[data-quiz-options="true"]')
            ) {
              document.activeElement.blur();
            }
          }
          return;
        }

        if (event.key.length === 1 && /^[a-zA-Z]$/.test(event.key)) {
          const matched = question.options.find(
            (opt) => opt.label.toUpperCase() === event.key.toUpperCase(),
          );
          if (matched) {
            event.preventDefault();
            setSelectedOption(matched.label);
            if (
              document.activeElement instanceof HTMLElement &&
              document.activeElement.closest('[data-quiz-options="true"]')
            ) {
              document.activeElement.blur();
            }
          }
          return;
        }
      }

      if (event.key === "Enter") {
        if (
          target instanceof HTMLElement &&
          target.closest('nav, header, a, [data-quiz-secondary="true"]')
        ) {
          return;
        }
        if (checked) {
          event.preventDefault();
          nextQuestion();
        } else if (selectedOption) {
          event.preventDefault();
          checkAnswer();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    allCorrect,
    checkAnswer,
    checked,
    finished,
    nextQuestion,
    question,
    restartAll,
    retryMissed,
    selectedOption,
  ]);

  if (!finished && !question) {
    return null;
  }

  return (
    <section className="mx-auto flex min-h-[min(760px,calc(100svh-140px))] w-full max-w-[560px] flex-col px-1 pb-4 pt-2 text-[#2c2940] warm:text-[#3E3226] dark:text-[#F3ECE1] max-compact:min-h-[calc(100svh-160px)] max-compact:px-0">
      <header className="mb-4 flex items-center gap-[clamp(6px,1.5vw,12px)]">
        <BackButton label={text.back} onClick={onBack} className="shrink-0" />
        <div className="min-w-0 flex-1 truncate text-center text-[clamp(12px,1.9vw,14px)] font-extrabold">
          {finished
            ? text.challengeFinished
            : makeQuestionLabel(
                text.challengeQuestionCount,
                questionIndex + 1,
                activeQuestions.length,
              )}
        </div>
        <div className="flex shrink-0 items-center gap-[clamp(5px,1.2vw,8px)]">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={
              soundEnabled ? text.challengeSoundOn : text.challengeSoundOff
            }
            title={
              soundEnabled ? text.challengeSoundOn : text.challengeSoundOff
            }
            className="grid size-[clamp(32px,4.8vw,36px)] cursor-pointer place-items-center rounded-full border border-[#e0d9e9] bg-white text-[#5d4b7a] transition hover:border-[#b9a5e9] hover:bg-[#f6f2ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] warm:focus-visible:outline-[#B3934E] dark:border-line dark:bg-[#221F1C] dark:text-[#F6D78F] dark:hover:bg-[#2C2722] dark:focus-visible:outline-[#EAB952]"
          >
            {soundEnabled ? (
              <VolumeOnIcon className="size-[clamp(14px,1.9vw,16px)]" />
            ) : (
              <VolumeOffIcon className="size-[clamp(14px,1.9vw,16px)] opacity-70" />
            )}
          </button>
          <div
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#fff1d5] px-[clamp(9px,1.8vw,12px)] py-[clamp(5px,1vw,8px)] text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#6e4b12] warm:border warm:border-[#C6A76E] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:border dark:border-[#6A5226] dark:bg-[#332A1B] dark:text-[#F6D78F] ${starsBumping ? "stars-bump" : ""}`}
            aria-label={text.pointsTitle}
            role="status"
            onAnimationEnd={() => setStarsBumping(false)}
          >
            <StarIcon className="size-3.5 shrink-0 text-[#c98312] dark:text-[#F5D284]" />
            <span>{text.pointsTotal.replace("{points}", String(availablePoints))}</span>
          </div>
        </div>
      </header>

      <div
        className="mb-4 h-[10px] overflow-hidden rounded-full bg-[#e6deef] warm:bg-[#DFCA9E] dark:bg-[#332E28]"
        role="progressbar"
        aria-label={text.challengeProgress}
        aria-valuemin="0"
        aria-valuemax={Math.max(activeQuestions.length, 1)}
        aria-valuenow={finished ? activeQuestions.length : questionIndex + 1}
      >
        <div
          className="h-full rounded-full bg-[#ff9e42] transition-[width] duration-300 warm:bg-[#B3934E] dark:bg-[#EAB952]"
          style={{
            width: `${finished ? 100 : ((questionIndex + 1) / Math.max(activeQuestions.length, 1)) * 100}%`,
          }}
        />
      </div>

      {finished ? (
        <div className="dialog-panel-in relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[clamp(18px,3vw,25px)] bg-white px-[clamp(16px,3vw,24px)] py-[clamp(24px,5vw,40px)] text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border dark:border-line dark:bg-[#221F1C]">
          {totalSolved > 0 && <CelebrationBurst />}
          <OwlMascot
            pose={totalSolved > 0 ? "celebrating" : "thinking"}
            className="relative z-[1] size-[clamp(80px,13vw,112px)]"
            loading="eager"
          />
          <h1 className="relative z-[1] mt-4 mb-2 font-story text-[clamp(22px,4.5vw,30px)] font-extrabold leading-[1.35] my:mb-3 my:leading-[1.6]">
            {text.challengeResults
              .replace("{score}", totalSolved)
              .replace("{total}", allQuestions.length)}
          </h1>
          <p className="relative z-[1] m-0 text-[clamp(12.5px,1.9vw,14px)] leading-6 text-[#716c81] my:leading-[1.75] warm:text-[#73624E] dark:text-[#B9AEA0]">
            {getStoryTitle(story, language)}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 grid min-h-[clamp(168px,26vw,220px)] place-content-center justify-items-center gap-[clamp(8px,1.8vw,12px)] rounded-[clamp(18px,3vw,25px)] bg-white px-[clamp(14px,3vw,24px)] py-[clamp(14px,3vw,24px)] text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border dark:border-line dark:bg-[#221F1C]">
            <OwlMascot
              pose={checked && correct ? "celebrating" : "thinking"}
              className="size-[clamp(56px,9vw,80px)]"
              loading="eager"
            />
            <h1 className="m-0 max-w-[470px] font-story text-[clamp(18px,4.5vw,29px)] font-extrabold leading-[1.55] tracking-[-0.025em] my:leading-[1.72] my:tracking-normal">
              {question.question[language]}
            </h1>
          </div>

          <div
            className="grid gap-[11px]"
            role="group"
            data-quiz-options="true"
            aria-label={text.challengeAnswerOptions}
          >
            {question.options.map((option) => {
              const isSelected = selectedOption === option.label;
              const isCorrect =
                checked && isSelected && option.label === question.answer;
              const isWrong =
                checked && isSelected && option.label !== question.answer;
              return (
                <button
                  className={`flex min-h-[clamp(52px,8vw,66px)] cursor-pointer items-center gap-[clamp(9px,1.8vw,12px)] rounded-[clamp(14px,2.2vw,17px)] border-2 px-[clamp(12px,2.4vw,18px)] py-[clamp(9px,1.6vw,12px)] text-left text-[clamp(13px,2vw,15px)] font-semibold leading-6 my:leading-[1.7] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:focus-visible:outline-[#B3934E] dark:focus-visible:outline-[#EAB952] ${isCorrect ? "quiz-correct-pop border-[#3a9c69] bg-[#e8f7ee] dark:border-[#64c68d] dark:bg-[#203428]" : ""} ${isWrong ? "quiz-wrong-wiggle border-[#e76e64] bg-[#fff0ee] dark:border-[#f08c82] dark:bg-[#3A2322]" : ""} ${isSelected && !checked ? "border-[#7547f5] bg-[#f0eaff] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#EAB952] dark:bg-[#352C1B] dark:text-[#F7EFE2]" : ""} ${!isSelected && !isCorrect && !isWrong ? "border-[#e0d9e9] bg-white hover:border-[#b9a5e9] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:hover:border-[#EAB952]/55 dark:hover:bg-[#2C2722]" : ""} ${checked ? "cursor-default" : ""}`}
                  key={option.label}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={checked}
                  onClick={() => setSelectedOption(option.label)}
                >
                  <span className="grid size-[clamp(28px,4.2vw,32px)] shrink-0 place-items-center rounded-full bg-[#f5f1f8] text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#6b6379] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:bg-[#332E28] dark:text-[#F5D284]">
                    {option.label}
                  </span>
                  <span>{option.text[language]}</span>
                </button>
              );
            })}
          </div>

          {checked && (
            <p
              className={`ui-fade-up mt-3 mb-0 text-center text-sm font-bold ${correct ? "text-[#25814e] dark:text-[#88d7a8]" : "text-[#a14d44] dark:text-[#ffaaa0]"}`}
              role="status"
            >
              {correct ? text.challengeCorrect : text.challengeIncorrect}
              {correct && pointFeedback?.questionId === questionId && (
                <span className="ml-2">
                  {pointFeedback.error
                    ? text.pointsSaveError
                    : pointFeedback.awarded
                      ? text.pointsEarned.replace(
                          "{points}",
                          String(CHALLENGE_QUESTION_POINTS),
                        )
                      : text.pointsAlreadyEarned}
                </span>
              )}
            </p>
          )}
        </>
      )}

      <div className="mt-auto pt-5">
        {finished ? (
          <div className="grid gap-3">
            <button
              className="min-h-[clamp(42px,6.4vw,56px)] w-full cursor-pointer rounded-full border-0 bg-[#7047f5] px-5 text-[clamp(12.5px,1.9vw,14px)] font-extrabold text-white transition hover:bg-[#6037e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666]"
              type="button"
              onClick={allCorrect ? restartAll : retryMissed}
            >
              {allCorrect
                ? text.challengePlayAgain
                : text.challengeRetryMissed.replace(
                    "{count}",
                    String(missedQuestions.length),
                  )}
            </button>
            <button
              className="min-h-[clamp(36px,5.4vw,44px)] w-full cursor-pointer rounded-full border-0 bg-transparent px-5 text-[clamp(12px,1.8vw,14px)] font-bold text-[#6f687c] hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:text-[#73624E] warm:hover:bg-[#F2E6CE] dark:text-[#B9AEA0] dark:hover:bg-[#2B2723]"
              type="button"
              data-quiz-secondary="true"
              onClick={onBack}
            >
              {text.back}
            </button>
          </div>
        ) : (
          <>
            <button
              className="min-h-[clamp(42px,6.4vw,56px)] w-full cursor-pointer rounded-full border-0 bg-[#7047f5] px-5 text-[clamp(12.5px,1.9vw,14px)] font-extrabold text-white transition hover:bg-[#6037e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] disabled:cursor-not-allowed disabled:bg-[#b5a6e1] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] warm:disabled:bg-[#DBC282]/50 warm:disabled:text-[#73624E] warm:disabled:shadow-none dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666] dark:disabled:bg-[#3A332B] dark:disabled:text-[#8E8477] dark:disabled:shadow-none"
              type="button"
              onClick={checked ? nextQuestion : checkAnswer}
              disabled={!checked && !selectedOption}
            >
              {checked
                ? questionIndex === activeQuestions.length - 1
                  ? text.challengeSeeResults
                  : text.challengeNextQuestion
                : text.challengeCheckAnswer}
            </button>
            {question && (
              <p className="mt-2.5 mb-0 text-center text-xs font-medium text-[#7b748a] warm:text-[#73624E] dark:text-[#A89E90] max-tablet:hidden">
                {text.challengeKeyboardHint.replace(
                  "{max}",
                  String(question.options.length),
                )}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
