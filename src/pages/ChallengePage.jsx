import { useEffect, useState } from "react";
import BackButton from "../components/BackButton.jsx";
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
    <section className="mx-auto flex min-h-[min(760px,calc(100svh-140px))] w-full max-w-[560px] flex-col px-1 pb-4 pt-2 text-[#2c2940] warm:text-[#3E3226] dark:text-[#F3ECE1] max-compact:min-h-[calc(100svh-160px)] max-compact:px-0">
      <header className="mb-4 flex items-center gap-3">
        <BackButton label={text.back} onClick={onBack} className="shrink-0" />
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
          className="shrink-0 rounded-full bg-[#fff1d5] px-3 py-2 text-xs font-extrabold text-[#6e4b12] warm:border warm:border-[#C6A76E] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:border dark:border-[#6A5226] dark:bg-[#332A1B] dark:text-[#F6D78F]"
          aria-label={text.pointsTitle}
          role="status"
        >
          {text.pointsTotal.replace("{points}", String(totalPoints))}
        </div>
      </header>

      <div
        className="mb-4 h-[10px] overflow-hidden rounded-full bg-[#e6deef] warm:bg-[#DFCA9E] dark:bg-[#332E28]"
        role="progressbar"
        aria-label={text.challengeProgress}
        aria-valuemin="0"
        aria-valuemax={questions.length}
        aria-valuenow={finished ? questions.length : questionIndex + 1}
      >
        <div
          className="h-full rounded-full bg-[#ff9e42] transition-[width] duration-300 warm:bg-[#B3934E] dark:bg-[#EAB952]"
          style={{
            width: `${finished ? 100 : ((questionIndex + 1) / questions.length) * 100}%`,
          }}
        />
      </div>

      {finished ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[25px] bg-white px-6 py-10 text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border dark:border-line dark:bg-[#221F1C]">
          <span className="text-6xl" aria-hidden="true">
            {score === questions.length ? "🏆" : "🐢"}
          </span>
          <h1 className="mt-5 mb-2 font-story text-3xl font-extrabold leading-[1.35]">
            {text.challengeResults
              .replace("{score}", score)
              .replace("{total}", questions.length)}
          </h1>
          <p className="m-0 text-sm leading-6 text-[#716c81] warm:text-[#73624E] dark:text-[#B9AEA0]">
            {getStoryTitle(story, language)}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 grid min-h-[220px] place-content-center justify-items-center gap-5 rounded-[25px] bg-white px-6 py-7 text-center shadow-[0_8px_25px_rgba(61,43,91,0.06)] warm:border warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border dark:border-line dark:bg-[#221F1C] max-compact:min-h-[205px] max-compact:gap-4">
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
                  className={`flex min-h-[66px] cursor-pointer items-center gap-3 rounded-[17px] border-2 px-[18px] py-3 text-left text-[15px] font-semibold leading-6 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:focus-visible:outline-[#B3934E] dark:focus-visible:outline-[#EAB952] max-compact:min-h-[62px] max-compact:px-4 ${isCorrect ? "border-[#3a9c69] bg-[#e8f7ee] dark:border-[#64c68d] dark:bg-[#203428]" : ""} ${isWrong ? "border-[#e76e64] bg-[#fff0ee] dark:border-[#f08c82] dark:bg-[#3A2322]" : ""} ${isSelected && !checked ? "border-[#7547f5] bg-[#f0eaff] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#EAB952] dark:bg-[#352C1B] dark:text-[#F7EFE2]" : ""} ${!isSelected && !isCorrect && !isWrong ? "border-[#e0d9e9] bg-white hover:border-[#b9a5e9] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:hover:border-[#EAB952]/55 dark:hover:bg-[#2C2722]" : ""} ${checked ? "cursor-default" : ""}`}
                  key={option.label}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={checked}
                  onClick={() => setSelectedOption(option.label)}
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f5f1f8] text-xs font-extrabold text-[#6b6379] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:bg-[#332E28] dark:text-[#F5D284]">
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
              className="min-h-14 w-full cursor-pointer rounded-full border-0 bg-[#7047f5] px-5 text-sm font-extrabold text-white transition hover:bg-[#6037e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666]"
              type="button"
              onClick={restart}
            >
              {text.challengeTryAgain}
            </button>
            <button
              className="min-h-11 w-full cursor-pointer rounded-full border-0 bg-transparent px-5 text-sm font-bold text-[#6f687c] hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] warm:text-[#73624E] warm:hover:bg-[#F2E6CE] dark:text-[#B9AEA0] dark:hover:bg-[#2B2723]"
              type="button"
              onClick={onBack}
            >
              {text.back}
            </button>
          </div>
        ) : (
          <button
            className="min-h-14 w-full cursor-pointer rounded-full border-0 bg-[#7047f5] px-5 text-sm font-extrabold text-white transition hover:bg-[#6037e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7547f5] disabled:cursor-not-allowed disabled:bg-[#b5a6e1] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_4px_0_#B3934E] warm:hover:bg-[#D1B46D] warm:disabled:bg-[#DBC282]/50 warm:disabled:text-[#73624E] warm:disabled:shadow-none dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22] dark:hover:bg-[#F2C666] dark:disabled:bg-[#3A332B] dark:disabled:text-[#8E8477] dark:disabled:shadow-none"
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
