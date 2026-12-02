import BackButton from '../components/BackButton.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import { ArrowRightIcon, HelpCircleIcon } from '../components/Icons.jsx'
import { getStoryArtClass } from '../components/storyArtClasses.js'
import { getStoryCategory, stories } from '../data/stories.js'
import { getStoryChallenge } from '../data/storyChallenges/index.js'
import { getStoryDescription, getStoryTitle } from '../lib/storyContent.js'

export default function QuizPage({ text, language, onStartQuiz, onBack }) {
  const quizStories = stories
    .map((story) => ({
      story,
      questions: getStoryChallenge(story.id) || [],
    }))
    .filter((entry) => entry.questions.length > 0)

  return (
    <section className="pt-2">
      {onBack && <BackButton label={text.back} onClick={onBack} className="mb-4" />}
      <div className="mb-6">
        <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#315fce] warm:text-[#73624E] dark:text-[#EAB952]">
          {text.brand}
        </span>
        <h1 className="mt-1.5 mb-1 font-story text-[clamp(28px,3.2vw,38px)] font-bold leading-[1.15] tracking-[-0.03em] text-green-dark max-compact:text-[26px]">
          {text.quizPageTitle}
        </h1>
        <p className="m-0 max-w-[580px] text-sm text-muted max-compact:text-xs">
          {text.quizPageSub}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4 max-wide:grid-cols-3 max-tablet:grid-cols-2 max-compact:gap-3">
        {quizStories.map(({ story, questions }, index) => {
          const category = getStoryCategory(story.category)
          const title = getStoryTitle(story, language)
          const description = getStoryDescription(story, language)

          return (
            <ScrollReveal key={story.id} className="h-full" delay={Math.min(index * 70, 350)}>
              <article
                className="group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-[12px] border-[4px] border-white bg-card shadow-[0_9px_20px_rgba(41,56,81,0.16)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(44,57,47,0.18)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus active:scale-[0.99] warm:border-2 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_8px_20px_rgba(115,98,78,0.14)] warm:hover:shadow-[0_14px_28px_rgba(115,98,78,0.2)] dark:border-2 dark:border-line dark:shadow-[0_10px_24px_rgba(0,0,0,0.34)] dark:hover:shadow-[0_14px_28px_rgba(0,0,0,0.44)]"
                role="button"
                tabIndex={0}
                aria-label={`${text.startQuiz}: ${title}`}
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
                <div className="flex flex-1 flex-col p-4 max-compact:p-3">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#ece8ff] px-2.5 py-1 text-[11px] font-extrabold leading-none text-[#4c34a6] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#332B1D] dark:text-[#F5D284]">
                    <HelpCircleIcon className="size-3.5" />
                    {text.quizQuestionCount.replace('{count}', String(questions.length))}
                  </span>
                  <h2 className="mt-2.5 mb-1.5 min-h-[46px] font-story text-[18px] font-bold leading-[1.25] text-[#263755] warm:text-[#3E3226] dark:text-green-dark max-compact:min-h-[38px] max-compact:text-[15px]">
                    {title}
                  </h2>
                  {description && (
                    <p className="m-0 mb-3.5 line-clamp-2 min-h-[36px] text-[13px] leading-[1.5] text-[#64746b] warm:text-[#73624E] dark:text-[#B9AEA0] max-compact:mb-2.5 max-compact:min-h-0 max-compact:text-[12px]">
                      {description}
                    </p>
                  )}
                  <span className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-[#315fce] px-3 py-2.5 text-[13px] font-extrabold leading-none text-white shadow-[0_3px_0_#224499] transition-[transform,background,box-shadow] group-hover:-translate-y-px group-hover:bg-[#2751b8] group-hover:shadow-[0_4px_0_#224499] group-active:translate-y-px group-active:shadow-none warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_3px_0_#B3934E] warm:group-hover:bg-[#D1B46D] warm:group-hover:shadow-[0_4px_0_#A4843F] warm:group-active:shadow-none dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] dark:group-hover:bg-[#F2C666] dark:group-hover:shadow-[0_4px_0_#A87B22] dark:group-active:shadow-none max-compact:min-h-10 max-compact:text-xs">
                    {text.startQuiz}
                    <ArrowRightIcon className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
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
