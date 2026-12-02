import { useEffect, useState } from "react";
import { ChevronLeftIcon } from "../components/Icons.jsx";
import { getStoryChallenge } from "../data/storyChallenges/index.js";
import {
  awardChallengeQuestionPoints,
  CHALLENGE_QUESTION_POINTS,
  getTotalPoints,
} from "../lib/points.js";
import { getStoryTitle } from "../lib/storyContent.js";

function makeQuestionLabel(template, current, total) {
  return template.replace("{current}", current).replace("{total}", total);
}

export default function ChallengePage({ story, language, text, onBack }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);
  const [pointFeedback, setPointFeedback] = useState(null);
  const questions = getStoryChallenge(story.id) || [];
  const question = questions[questionIndex];
  const correct = checked && selectedOption === question.answer;
  const questionId = question.question.en;

  useEffect(() => {
    let active = true;
    getTotalPoints()
      .then((points) => {
        if (active) setTotalPoints((current) => Math.max(current, points));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const checkAnswer = () => {
    if (!selectedOption || checked) return;
    setChecked(true);
    setPointFeedback(null);
    if (selectedOption === question.answer) {
      setScore((current) => current + 1);
      awardChallengeQuestionPoints(story.id, questionId)
        .then((result) => {
          setTotalPoints((current) => Math.max(current, result.totalPoints));
          setPointFeedback({ questionId, awarded: result.awarded });
        })
        .catch(() => setPointFeedback({ questionId, error: true }));
    }
  };

  const nextQuestion = () => {
    if (questionIndex === questions.length - 1) {
      setFinished(true);
      return;
    }
    setQuestionIndex((current) => current + 1);
    setSelectedOption("");
    setChecked(false);
    setPointFeedback(null);
  };

  const restart = () => {
    setQuestionIndex(0);
    setSelectedOption("");
    setChecked(false);
    setScore(0);
    setFinished(false);
    setPointFeedback(null);
  };

  return (
    <section className="mx-auto flex min-h-[min(760px,calc(100svh-140px))] w-full max-w-[560px] flex-col px-1 pb-4 pt-2 text-[#2c2940] warm:text-[#3E3226] dark:text-[#f3efff] max-compact:min-h-[calc(100svh-160px)] max-compact:px-0">
      <header className="mb-4 flex items-center gap-3">
        <button
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#302d42] shadow-[0_3px_0_rgba(38,65,120,0.1)] transition-[transform,background] hover:-translate-y-px hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:hover:bg-[#F0DFAE] warm:focus-visible:outline-[#C7AA63] dark:border-line dark:bg-[#282536] dark:text-white"
          type="button"
          onClick={onBack}
          aria-label={text.backToQuizzes}
        >
          <ChevronLeftIcon className="size-5" />
        </button>
        <div className="min-w-0 flex-1 text-center text-sm font-extrabold">
          {finished
            ? text.challengeFinished
            : makeQuestionLabel(
                text.challengeQuestionCount,
                questionIndex + 1,
                questions.length,
              )}
        </div>
        <div
          className="shrink-0 rounded-full bg-[#fff1d5] px-3 py-2 text-xs font-extrabold text-[#6e4b12] warm:border warm:border-[#D9BC83] warm:bg-[#F0DFAE] warm:text-[#3E3226] dark:bg-[#41351f] dark:text-[#ffe1a4]"
          aria-label={text.pointsTitle}
          role="status"
        >
          {text.pointsTotal.replace("{points}", String(totalPoints))}
        </div>
      </header>

      <div
        className="mb-4 h-[10px] overflow-hidden rounded-full bg-[#e6deef] warm:bg-[#F0DFAE] dark:bg-[#393446]"
        role="progressbar"
        aria-label={text.challengeProgress}
        aria-valuemin="0"
        aria-valuemax={questions.length}
        aria-valuenow={finished ? questions.length : questionIndex + 1}
      >
        <div
          className="h-full rounded-full bg-[#ff9e42] transition-[width] duration-300 warm:bg-[#E8D39A]"
          style={{
            width: `${finished ? 100 : ((questionIndex + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      {finished ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[25px] bg-white px-6 py-10 text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#D9BC83] warm:bg-[#FFF8E9] dark:bg-[#211f2d]">
          <span className="text-6xl" aria-hidden="true">
            {score === questions.length ? "🏆" : "🐢"}
          </span>
          <h1 className="mt-5 mb-2 font-story text-3xl font-extrabold leading-[1.35]">
            {text.challengeResults
              .replace("{score}", score)
              .replace("{total}", questions.length)}
          </h1>
          <p className="m-0 text-sm leading-6 text-[#716c81] warm:text-[#85745F] dark:text-[#c6c0d5]">
            {getStoryTitle(story, language)}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 grid min-h-[220px] place-content-center justify-items-center gap-5 rounded-[25px] bg-white px-6 py-7 text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#D9BC83] warm:bg-[#FFF8E9] dark:bg-[#211f2d] max-compact:min-h-[205px] max-compact:gap-4">
            <span
              className="text-[43px] leading-none"
              aria-hidden="true"
            ></span>
            <h1 className="m-0 max-w-[470px] font-story text-[clamp(23px,5.5vw,29px)] font-extrabold leading-[1.65] tracking-[-0.025em]">
              {question.question[language]}
            </h1>
          </div>

          <div
            className="grid gap-[11px]"
            role="group"
            aria-label={text.challengeAnswerOptions}
          >
            {question.options.map((option) => {
              const isSelected = selectedOption === option.label;
              const isCorrect = checked && option.label === question.answer;
              const isWrong = checked && isSelected && !isCorrect;
              return (
                <button
                  className={`flex min-h-[66px] cursor-pointer items-center gap-3 rounded-[17px] border-2 px-[18px] py-3 text-left text-[15px] font-semibold leading-6 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:focus-visible:outline-[#C7AA63] max-compact:min-h-[62px] max-compact:px-4 ${isCorrect ? "border-[#3a9c69] bg-[#e8f7ee] dark:border-[#64c68d] dark:bg-[#20372c]" : ""} ${isWrong ? "border-[#e76e64] bg-[#fff0ee] dark:border-[#f08c82] dark:bg-[#402b30]" : ""} ${isSelected && !checked ? "border-[#7547f5] bg-[#f0eaff] warm:border-[#A5C096] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#a68aff] dark:bg-[#322b49]" : ""} ${!isSelected && !isCorrect && !isWrong ? "border-[#e0d9e9] bg-white hover:border-[#b9a5e9] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:hover:border-[#C7AA63] warm:hover:bg-[#F0DFAE] dark:border-[#484355] dark:bg-[#211f2d] dark:hover:border-[#8372a8]" : ""} ${checked ? "cursor-default" : ""}`}
                  key={option.label}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={checked}
                  onClick={() => setSelectedOption(option.label)}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f5f1f8] text-xs font-extrabold text-[#6b6379] warm:bg-[#F5E6C8] warm:text-[#3E3226] dark:bg-[#353142] dark:text-[#d7d0e7]">
                    {option.label}
                  </span>
                  <span>{option.text[language]}</span>
                </button>
              );
            })}
          </div>

          {checked && (
            <p
              className={`mt-3 mb-0 text-center text-sm font-bold ${correct ? "text-[#25814e] dark:text-[#88d7a8]" : "text-[#a14d44] dark:text-[#ffaaa0]"}`}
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
              className="min-h-14 w-full cursor-pointer rounded-full border-0 bg-[#7047f5] px-5 text-sm font-extrabold text-white transition hover:bg-[#6037e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:bg-[#E8D39A] warm:text-[#3E3226] warm:shadow-[0_4px_0_#C7AA63] warm:hover:bg-[#DFC684]"
              type="button"
              onClick={restart}
            >
              {text.challengeTryAgain}
            </button>
            <button
              className="min-h-11 w-full cursor-pointer rounded-full border-0 bg-transparent px-5 text-sm font-bold text-[#6f687c] hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:text-[#85745F] warm:hover:bg-[#FFF8E9] dark:text-[#c6c0d5] dark:hover:bg-white/5"
              type="button"
              onClick={onBack}
            >
              {text.backToQuizzes}
            </button>
          </div>
        ) : (
          <button
            className="min-h-14 w-full cursor-pointer rounded-full border-0 bg-[#7047f5] px-5 text-sm font-extrabold text-white transition hover:bg-[#6037e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] disabled:cursor-not-allowed disabled:bg-[#b5a6e1] warm:bg-[#E8D39A] warm:text-[#3E3226] warm:shadow-[0_4px_0_#C7AA63] warm:hover:bg-[#DFC684] warm:disabled:bg-[#E8D39A]/50 warm:disabled:text-[#85745F] warm:disabled:shadow-none dark:disabled:bg-[#51476e]"
            type="button"
            onClick={checked ? nextQuestion : checkAnswer}
            disabled={!checked && !selectedOption}
          >
            {checked
              ? questionIndex === questions.length - 1
                ? text.challengeSeeResults
                : text.challengeNextQuestion
              : text.challengeCheckAnswer}
          </button>
        )}
      </div>
    </section>
  );
}
