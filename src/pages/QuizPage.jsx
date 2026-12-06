import { useEffect, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import CompanionBanner from '../components/CompanionBanner.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import { ArrowRightIcon, CheckCircleIcon, HelpCircleIcon, SproutIcon, StarIcon } from '../components/Icons.jsx'
import { getStoryArtClass } from '../components/storyArtClasses.js'
import { getStoryCategory, stories } from '../data/stories.js'
import { getStoryChallenge } from '../data/storyChallenges/index.js'
import { useGardenSummary } from '../lib/useGardenSummary.js'
import { getQuizCardStatus, QUIZ_PROGRESS_UPDATED_EVENT } from '../lib/quizProgress.js'
import { getStoryDescription, getStoryTitle } from '../lib/storyContent.js'

export default function QuizPage({ text, language, onStartQuiz, onBack }) {
  const [, setProgressVersion] = useState(0)
  const { completedStoryReads, completedStoryQuizzes } = useGardenSummary({
    syncFromLocalHistory: true,
  })

  useEffect(() => {
    const refresh = () => setProgressVersion((current) => current + 1)
    window.addEventListener(QUIZ_PROGRESS_UPDATED_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(QUIZ_PROGRESS_UPDATED_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  const quizStories = stories
    .map((story) => ({
      story,
      questions: getStoryChallenge(story.id) || [],
    }))
    .filter((entry) => entry.questions.length > 0)

  return (
    <section className="pt-2">
      {onBack && <BackButton label={text.back} onClick={onBack} className="mb-4" />}
      <div className="mb-4">
        <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#315fce] warm:text-[#73624E] dark:text-[#EAB952]">
          {text.brand}
        </span>
        <h1 className="mt-1.5 mb-1 font-story text-[clamp(26px,3.4vw,40px)] font-bold leading-[1.15] tracking-[-0.03em] text-green-dark my:mb-2 my:leading-[1.58] my:tracking-normal">
          {text.quizPageTitle}
        </h1>
        <p className="m-0 max-w-[600px] text-[clamp(13.5px,1.6vw,15.5px)] text-muted my:leading-[1.75]">
          {text.quizPageSub}
        </p>
      </div>

      <CompanionBanner
        pose="encouraging"
        name={text.companionName}
        message={text.companionQuizIntro}
        tone="warm"
        compact
        className="mb-6"
      />

      <div className="grid grid-cols-4 gap-[clamp(10px,1.8vw,16px)] max-wide:grid-cols-3 max-tablet:grid-cols-2">
        {quizStories.map(({ story, questions }, index) => {
          const category = getStoryCategory(story.category)
          const title = getStoryTitle(story, language)
          const description = getStoryDescription(story, language)
          const quizStatus = getQuizCardStatus(story.id, questions)
          const hasFinishedRead = completedStoryReads.includes(story.id)
          const hasFinishedQuiz =
            completedStoryQuizzes.includes(story.id) || quizStatus.status === 'completed'
          const hasEarnedGardenReward = hasFinishedRead && hasFinishedQuiz
          const scoreSolvedCount = hasFinishedQuiz ? questions.length : quizStatus.solvedCount
          const showMarks = hasFinishedQuiz || quizStatus.status === 'in_progress'
          const ctaLabel =
            hasFinishedQuiz
              ? text.challengePlayAgain
              : quizStatus.status === 'in_progress'
                ? text.continueQuiz
                : text.startQuiz

          return (
            <ScrollReveal key={story.id} className="h-full" delay={Math.min(index * 70, 350)}>
              <article
                className="group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-[12px] border-[4px] border-white bg-card shadow-[0_9px_20px_rgba(41,56,81,0.16)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(44,57,47,0.18)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus active:scale-[0.99] warm:border-2 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_8px_20px_rgba(115,98,78,0.14)] warm:hover:shadow-[0_14px_28px_rgba(115,98,78,0.2)] dark:border-2 dark:border-line dark:shadow-[0_10px_24px_rgba(0,0,0,0.34)] dark:hover:shadow-[0_14px_28px_rgba(0,0,0,0.44)]"
                role="button"
                tabIndex={0}
                aria-label={`${ctaLabel}: ${title}`}
                onClick={() => onStartQuiz(story)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onStartQuiz(story)
                  }
                }}
              >
                <div className={`group/cover relative grid aspect-[4/3] w-full shrink-0 place-items-center overflow-hidden ${getStoryArtClass(story.art)}`}>
                  {story.coverImage ? (
                    <img
                      className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover/cover:scale-[1.03]"
                      src={story.coverImage}
                      alt=""
                    />
                  ) : (
                    <span className="text-[64px]" aria-hidden="true">{story.icon}</span>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-[#355744] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#1B1815]/90 dark:text-[#F5D284] max-compact:left-2 max-compact:top-2 max-compact:px-2 max-compact:text-[10px]">
                    {category?.label[language]}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-[clamp(10px,2vw,16px)]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#ece8ff] px-[clamp(7px,1.4vw,10px)] py-1 text-[clamp(9.5px,1.4vw,11px)] font-extrabold leading-none text-[#4c34a6] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#332B1D] dark:text-[#F5D284]">
                      <HelpCircleIcon className="size-3.5 shrink-0" />
                      {text.quizQuestionCount.replace('{count}', String(questions.length))}
                    </span>
                    {hasEarnedGardenReward ? (
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#e3f6ea] px-[clamp(7px,1.4vw,10px)] py-1 text-[clamp(9.5px,1.4vw,11px)] font-extrabold leading-none text-[#1e7545] warm:bg-[#C6D8B9] warm:text-[#2a4a2a] dark:bg-[#203428] dark:text-[#88d7a8]">
                        <SproutIcon className="size-3.5 shrink-0" />
                        {text.quizLearningEarnedBadge}
                      </span>
                    ) : hasFinishedQuiz ? (
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#e3f6ea] px-[clamp(7px,1.4vw,10px)] py-1 text-[clamp(9.5px,1.4vw,11px)] font-extrabold leading-none text-[#1e7545] warm:bg-[#C6D8B9] warm:text-[#2a4a2a] dark:bg-[#203428] dark:text-[#88d7a8]">
                        <CheckCircleIcon className="size-3.5 shrink-0" />
                        {text.quizCompletedBadge}
                      </span>
                    ) : null}
                    {showMarks && (
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[#fff1d5] px-[clamp(7px,1.4vw,10px)] py-1 text-[clamp(9.5px,1.4vw,11px)] font-extrabold leading-none text-[#8a5b10] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#352C1B] dark:text-[#F5D284]">
                        <StarIcon className="size-3 shrink-0" />
                        {text.quizScoreBadge
                          .replace('{solved}', String(scoreSolvedCount))
                          .replace('{total}', String(questions.length))}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 mb-1.5 min-h-[clamp(36px,5.4vw,46px)] font-story text-[clamp(13.5px,2.1vw,18px)] font-bold leading-[1.25] text-[#263755] my:mb-2 my:leading-[1.55] warm:text-[#3E3226] dark:text-green-dark">
                    {title}
                  </h2>
                  {description && (
                    <p className="m-0 mb-[clamp(10px,1.8vw,14px)] line-clamp-2 min-h-[32px] text-[clamp(11.5px,1.7vw,13px)] leading-[1.5] text-[#64746b] my:leading-[1.68] warm:text-[#73624E] dark:text-[#B9AEA0]">
                      {description}
                    </p>
                  )}
                  <span className="mt-auto inline-flex min-h-[clamp(36px,5.4vw,44px)] w-full items-center justify-center gap-1.5 rounded-[clamp(12px,2vw,16px)] bg-[#315fce] px-[clamp(10px,1.8vw,12px)] py-[clamp(7px,1.3vw,10px)] text-[clamp(11.5px,1.7vw,13px)] font-extrabold leading-none text-white shadow-[0_3px_0_#224499] transition-[transform,background,box-shadow] group-hover:-translate-y-px group-hover:bg-[#2751b8] group-hover:shadow-[0_4px_0_#224499] group-active:translate-y-px group-active:shadow-none warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_3px_0_#B3934E] warm:group-hover:bg-[#D1B46D] warm:group-hover:shadow-[0_4px_0_#A4843F] warm:group-active:shadow-none dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] dark:group-hover:bg-[#F2C666] dark:group-hover:shadow-[0_4px_0_#A87B22] dark:group-active:shadow-none">
                    {ctaLabel}
                    <ArrowRightIcon className="size-[clamp(13px,1.8vw,16px)] transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </article>
            </ScrollReveal>
          )
        })}
      </div>
    </section>
  )
}
