import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import BackButton from "../components/BackButton.jsx";
import CelebrationBurst from "../components/CelebrationBurst.jsx";
import CompanionBanner from "../components/CompanionBanner.jsx";
import { LearningRewardSvg } from "../components/GardenArt.jsx";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  SproutIcon,
} from "../components/Icons.jsx";
import LearningRewardModal from "../components/LearningRewardModal.jsx";
import FoxMascot from "../components/FoxMascot.jsx";
import { getLocalizedGardenText } from "../data/gardenCatalog.js";
import { getStoryChallenge } from "../data/storyChallenges/index.js";
import { recordStoryQuizCompleted } from "../lib/garden.js";
import { useGardenSummary } from "../lib/useGardenSummary.js";
import {
  clearStoryQuizProgress,
  resolveQuizSession,
  saveStoryQuizProgress,
} from "../lib/quizProgress.js";
import {
  playCorrectSound,
  playIncorrectSound,
} from "../lib/quizSounds.js";
import { getStoryTitle } from "../lib/storyContent.js";

function makeQuestionLabel(template, current, total) {
  return template.replace("{current}", current).replace("{total}", total);
}

export default function ChallengePage({
  story,
  language,
  text,
  onOpenGarden,
  onReadStory,
  onBack,
}) {
  const allQuestions = useMemo(
    () => getStoryChallenge(story.id) || [],
    [story.id],
  );
  const [sessionState, setSessionState] = useState(() =>
    resolveQuizSession(story.id, allQuestions),
  );
  const [selectedOption, setSelectedOption] = useState("");
  const [checked, setChecked] = useState(false);
  const { completedLearningCount } = useGardenSummary();
  const prevCountRef = useRef(completedLearningCount);
  const [gardenBumping, setGardenBumping] = useState(false);
  const [learningOutcome, setLearningOutcome] = useState(null);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const completionRecordedRef = useRef(false);

  useEffect(() => {
    if (completedLearningCount > prevCountRef.current) {
      setGardenBumping(true);
    }
    prevCountRef.current = completedLearningCount;
  }, [completedLearningCount]);

  useEffect(() => {
    setSessionState(resolveQuizSession(story.id, allQuestions));
    setSelectedOption("");
    setChecked(false);
    setLearningOutcome(null);
    setShowRewardModal(false);
    completionRecordedRef.current = false;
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
  const allCorrect = allQuestions.length > 0 && missedQuestions.length === 0;

  useEffect(() => {
    if (!finished || !allCorrect) {
      completionRecordedRef.current = false;
      return;
    }
    if (completionRecordedRef.current) return;
    completionRecordedRef.current = true;

    let active = true;
    recordStoryQuizCompleted(story.id)
      .then((outcome) => {
        if (!active) return;
        setLearningOutcome(outcome);
        if (outcome.newlyUnlocked && outcome.reward) {
          setShowRewardModal(true);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [allCorrect, finished, story.id]);

  const checkAnswer = useCallback(() => {
    if (!selectedOption || checked || !question) return;
    const isRight = selectedOption === question.answer;
    setChecked(true);
    if (isRight) playCorrectSound();
    else playIncorrectSound();

    const nextCorrectSet = new Set(correctQuestionIds);
    if (isRight) {
      nextCorrectSet.add(questionId);
      setSessionState((current) => ({
        ...current,
        correctQuestionIds: nextCorrectSet,
      }));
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
    setLearningOutcome(null);
    setShowRewardModal(false);
    completionRecordedRef.current = false;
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
        <div
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#b9e1c4] bg-[#eaf9ee] px-[clamp(9px,1.8vw,12px)] py-[clamp(5px,1vw,8px)] text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#1f623a] warm:border-[#8BA879] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA] ${gardenBumping ? "stars-bump" : ""}`}
          aria-label={text.gardenNav}
          role="status"
          onAnimationEnd={() => setGardenBumping(false)}
        >
          <SproutIcon className="size-3.5 shrink-0" />
          <span>
            {text.gardenCompactBadge.replace(
              "{count}",
              String(completedLearningCount),
            )}
          </span>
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
        <div className="dialog-panel-in relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-[clamp(18px,3vw,25px)] bg-white px-[clamp(16px,3vw,24px)] py-[clamp(24px,5vw,36px)] text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border dark:border-line dark:bg-[#221F1C]">
          {totalSolved > 0 && <CelebrationBurst />}
          <FoxMascot
            pose={allCorrect ? "celebrating" : totalSolved > 0 ? "encouraging" : "thinking"}
            className="relative z-[1] size-[clamp(80px,13vw,108px)]"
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
          <p className="relative z-[1] mt-2.5 mb-0 max-w-[440px] rounded-2xl border border-[#e7e0f2] bg-[#f9f6ff] px-4 py-2.5 text-[clamp(12px,1.8vw,13.5px)] leading-relaxed font-semibold text-[#3c3459] my:leading-[1.75] warm:border-[#C6A76E] warm:bg-[#EFE2C6] warm:text-[#3E3226] dark:border-[#3A352E] dark:bg-[#2A2621] dark:text-[#F3ECE1]">
            “{allCorrect
              ? text.companionQuizFinishAllCorrect
              : text.companionQuizFinishRetry
                  .replace("{score}", String(totalSolved))
                  .replace("{missed}", String(missedQuestions.length))}”
          </p>

          {/* Learning Garden Status Feedback */}
          {allCorrect && learningOutcome?.eligible && (
            <div className="ui-fade-up relative z-[1] mt-5 w-full rounded-2xl border border-[#c5e5cd] bg-[#eefaf1] p-4 text-left warm:border-[#8BA879] warm:bg-[#E7D5B4]/85 dark:border-[#3A5C44] dark:bg-[#1E2C22]">
              {learningOutcome.newlyUnlocked && learningOutcome.reward ? (
                <div className="flex items-center gap-3">
                  <div className="size-14 shrink-0">
                    <LearningRewardSvg
                      rewardId={learningOutcome.reward.id}
                      type={learningOutcome.reward.type}
                      className="size-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#1f6a3c] uppercase warm:text-[#3E3226] dark:text-[#A9DFBA]">
                      <CheckCircleIcon className="size-3.5 shrink-0" />
                      <span>{text.learningCompleteTitle}</span>
                    </span>
                    <p className="mt-0.5 mb-0 text-xs leading-relaxed font-bold text-[#264632] my:leading-[1.7] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                      {text.learningRewardUnlockedLabel.replace(
                        "{reward}",
                        getLocalizedGardenText(learningOutcome.reward.name, language),
                      )}
                    </p>
                  </div>
                </div>
              ) : learningOutcome.needsStoryRead ? (
                <div className="flex items-center gap-3">
                  <SproutIcon className="size-6 shrink-0 text-[#2f8f5b] dark:text-[#A9DFBA]" />
                  <p className="m-0 text-xs leading-relaxed font-bold text-[#264632] my:leading-[1.7] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                    {text.quizFinishStoryForGardenPrompt}
                  </p>
                </div>
              ) : learningOutcome.maxStageReached ? (
                <div className="flex items-center gap-3">
                  <SproutIcon className="size-6 shrink-0 text-[#2f8f5b] dark:text-[#A9DFBA]" />
                  <p className="m-0 text-xs leading-relaxed font-bold text-[#264632] my:leading-[1.7] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                    {text.gardenMaxStageReachedNote}
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <SproutIcon className="size-6 shrink-0 text-[#2f8f5b] dark:text-[#A9DFBA]" />
                  <p className="m-0 text-xs leading-relaxed font-bold text-[#264632] my:leading-[1.7] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                    {text.quizRewardAlreadyEarned}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="mb-4 grid min-h-[clamp(168px,26vw,220px)] place-content-center justify-items-center gap-[clamp(8px,1.8vw,12px)] rounded-[clamp(18px,3vw,25px)] bg-white px-[clamp(14px,3vw,24px)] py-[clamp(14px,3vw,24px)] text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border dark:border-line dark:bg-[#221F1C]">
            <FoxMascot
              pose={
                checked
                  ? correct
                    ? "celebrating"
                    : "encouraging"
                  : questionIndex === 0
                    ? "curious"
                    : "thinking"
              }
              className="size-[clamp(56px,9vw,80px)]"
              loading="eager"
            />
            <h1 className="m-0 max-w-[470px] font-story text-[clamp(18px,4.5vw,29px)] font-extrabold leading-[1.55] tracking-[-0.025em] my:leading-[1.72] my:tracking-normal">
              {question.question[language]}
            </h1>
            {questionIndex === 0 && !checked && (
              <p className="m-0 max-w-[420px] text-[clamp(11.5px,1.7vw,13px)] font-semibold text-[#6e6485] my:leading-[1.7] warm:text-[#6B5A45] dark:text-[#C5B9A8]">
                “{text.companionQuizBeforeStart}”
              </p>
            )}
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
            <CompanionBanner
              pose={correct ? "celebrating" : "encouraging"}
              name={text.companionName}
              badge={correct ? text.challengeCorrect : text.companionQuizHintBadge}
              message={correct ? text.companionQuizCorrectLead : text.companionQuizWrongLead}
              subtext={!correct ? (question.hint?.[language] || text.challengeIncorrect) : undefined}
              tone={correct ? "celebrate" : "hint"}
              compact
              role="status"
              ariaLive="polite"
              className="mt-3.5"
            />
          )}
        </>
      )}

      <div className="mt-auto pt-5">
        {finished ? (
          <div className="grid gap-2.5">
            {allCorrect &&
              learningOutcome?.eligible &&
              typeof onOpenGarden === "function" && (
                <button
                  className="inline-flex min-h-[clamp(44px,6.4vw,54px)] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#2f8f5b] px-5 text-[clamp(13px,1.9vw,15px)] font-extrabold text-white shadow-[0_4px_0_#206941] transition hover:-translate-y-0.5 hover:bg-[#277b4d] active:translate-y-0.5 warm:bg-[#3A7D56] warm:shadow-[0_4px_0_#26563B] warm:hover:bg-[#316B49] dark:bg-[#4B9B6C] dark:text-[#0F1B14] dark:shadow-[0_4px_0_#2A6141] dark:hover:bg-[#5CAE7E]"
                  type="button"
                  onClick={onOpenGarden}
                >
                  <SproutIcon className="size-4.5 shrink-0" />
                  <span>{text.visitYourGarden}</span>
                  <ArrowRightIcon className="size-4 shrink-0" />
                </button>
              )}

            {allCorrect &&
              learningOutcome &&
              !learningOutcome.storyReadCompleted &&
              typeof onReadStory === "function" && (
                <button
                  className="inline-flex min-h-[clamp(40px,5.8vw,48px)] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#95c9a3] bg-[#eaf9ee] px-5 text-[clamp(12.5px,1.8vw,14px)] font-extrabold text-[#1f623a] shadow-[0_3px_0_rgba(38,118,68,0.16)] transition hover:-translate-y-0.5 hover:bg-[#daf3e1] active:translate-y-0.5 warm:border-[#8BA879] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] warm:hover:bg-[#B8CCA9] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA] dark:hover:bg-[#2B4234]"
                  type="button"
                  onClick={() => onReadStory(story)}
                >
                  <BookOpenIcon className="size-4 shrink-0" />
                  <span>{text.gardenReadStoryCta}</span>
                  <ArrowRightIcon className="size-3.5 shrink-0" />
                </button>
              )}

            <button
              className="min-h-[clamp(42px,6.4vw,52px)] w-full cursor-pointer rounded-full border-0 bg-[#7047f5] px-5 text-[clamp(12.5px,1.9vw,14px)] font-extrabold text-white transition hover:bg-[#6037e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666]"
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

      <LearningRewardModal
        open={showRewardModal}
        reward={learningOutcome?.reward}
        companion={learningOutcome?.companion}
        completedLearningCount={
          learningOutcome?.reward?.learningNumber ||
          learningOutcome?.unlockedStageCount ||
          completedLearningCount
        }
        story={story}
        activityType={learningOutcome?.activityType || "story"}
        language={language}
        text={text}
        onVisitGarden={onOpenGarden}
        onClose={() => setShowRewardModal(false)}
      />
    </section>
  );
}
