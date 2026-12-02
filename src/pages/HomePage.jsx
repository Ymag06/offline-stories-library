import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import StoryCard from '../components/StoryCard.jsx'
import HomeHero from '../components/HomeHero.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HelpCircleIcon,
  PlayIcon,
} from '../components/Icons.jsx'
import { categories, getStoryCategory, mainCategories, stories } from '../data/stories.js'
import { getStoryChallenge } from '../data/storyChallenges/index.js'
import { getAllReadingProgress } from '../lib/readingProgress.js'
import { getStoryTitle } from '../lib/storyContent.js'

const SECTION_VISUALS = {
  stories: {
    image: '/home/section-stories.webp',
    cardClasses:
      'border-[#f5da88] bg-[#fef2ca] hover:border-[#eab946] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:border-[#B3934E] dark:border-[#f5e5c8]/12 dark:bg-[#24201C] dark:hover:border-[#EAB952]/55',
  },
  'knowledge-corner': {
    image: '/home/section-knowledge.webp',
    cardClasses:
      'border-[#b9ddfa] bg-[#ddf0ff] hover:border-[#70b8f0] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:border-[#B3934E] dark:border-[#f5e5c8]/12 dark:bg-[#24201C] dark:hover:border-[#EAB952]/55',
  },
  poem: {
    image: '/home/section-poem.webp',
    cardClasses:
      'border-[#b7dfbc] bg-[#def2e1] hover:border-[#78bc82] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:border-[#B3934E] dark:border-[#f5e5c8]/12 dark:bg-[#24201C] dark:hover:border-[#6FA684]/55',
  },
}

function SectionHeading({ id, title, subtitle, align = 'center' }) {
  const centered = align === 'center'
  return (
    <div className={centered ? 'text-center' : 'text-left'}>
      <h2
        className={`m-0 inline-flex items-center gap-2 font-story text-[clamp(18px,3vw,32px)] font-bold leading-[1.18] tracking-[-0.02em] text-[#1d3966] warm:text-[#3E3226] dark:text-[#F7EFE2] max-compact:gap-1.5 ${centered ? 'justify-center' : ''}`}
        id={id}
      >
        <span className="text-[clamp(13px,1.6vw,18px)] text-[#f2b830] warm:text-[#B3934E] dark:text-[#EAB952]" aria-hidden="true">✦</span>
        <span>{title}</span>
        <span className="text-[clamp(13px,1.6vw,18px)] text-[#f2b830] warm:text-[#B3934E] dark:text-[#EAB952]" aria-hidden="true">✦</span>
      </h2>
      {subtitle && (
        <p className={`mt-1.5 mb-0 text-[clamp(12px,1.4vw,14px)] font-semibold text-[#5b718f] warm:text-[#73624E] dark:text-[#B9AEA0] max-compact:mt-1 ${centered ? 'mx-auto max-w-[540px]' : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

function StorybookSignpost({ text, onNavigate }) {
  const boards = [
    { id: 'library', label: text.readNav, tilt: '-rotate-2', bg: 'bg-[#c58246] hover:bg-[#b77439] border-[#8f5727]' },
    { id: 'quiz', label: text.quizNav, tilt: 'rotate-2', bg: 'bg-[#b7733a] hover:bg-[#a6652f] border-[#824d21]' },
    { id: 'myStories', label: text.createNav, tilt: '-rotate-1', bg: 'bg-[#a96630] hover:bg-[#975825] border-[#75431c]' },
  ]

  return (
    <div className="pointer-events-auto relative hidden w-[124px] shrink-0 flex-col items-center pt-5 select-none wide:flex" aria-hidden="false">
      {/* Cute little bluebird perched on top of the post */}
      <svg className="-mb-1.5 h-10 w-12 drop-shadow-[0_3px_6px_rgba(24,52,92,0.16)]" viewBox="0 0 64 52" fill="none" aria-hidden="true">
        <ellipse cx="30" cy="30" rx="16" ry="13" fill="#4fa8e8" />
        <ellipse cx="26" cy="33" rx="10" ry="7.5" fill="#d7f0ff" />
        <circle cx="38" cy="21" r="10.5" fill="#4fa8e8" />
        <path d="M16 26L7 20L12 31Z" fill="#2d7ec2" />
        <path d="M47 21L56 23.5L47 26.5Z" fill="#f7b733" />
        <circle cx="41" cy="19.5" r="2.3" fill="#172b4d" />
        <circle cx="41.8" cy="18.7" r="0.8" fill="#ffffff" />
        <path d="M27 42V48M33 42V48" stroke="#d9872b" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      {/* Wooden post spine */}
      <div className="relative flex flex-col items-center gap-2 pb-5">
        <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-3.5 -translate-x-1/2 rounded-t-md bg-[#8d5529] shadow-inner warm:bg-[#7d522f]" aria-hidden="true" />
        {boards.map((board) => (
          <button
            className={`relative z-[1] min-w-[96px] cursor-pointer rounded-xl border-b-4 px-3 py-1.5 text-center font-story text-[13px] font-bold leading-tight text-[#fff9ee] shadow-[0_4px_10px_rgba(45,27,12,0.2)] transition-transform duration-150 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${board.tilt} ${board.bg}`}
            key={board.id}
            type="button"
            onClick={() => onNavigate(board.id)}
          >
            {board.label}
          </button>
        ))}
        {/* Little grassy mound base */}
        <div className="relative z-[1] -mt-1 h-3.5 w-20 rounded-full bg-[#7bc16c]/80 warm:bg-[#95B185] dark:bg-[#3A5A46]" aria-hidden="true" />
      </div>
    </div>
  )
}

export default function HomePage({
  text,
  language,
  onNavigate,
  onChooseStory,
  onChooseMainCategory,
  onStartQuiz,
  favoriteIds,
  onToggleFavorite,
}) {
  const [recentStories, setRecentStories] = useState([])
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(true)
  const shelfRef = useRef(null)

  const featuredStories = useMemo(
    () => stories.filter((story) => story.featured),
    [],
  )

  const homeQuizStories = useMemo(
    () => stories
      .map((story) => ({ story, questions: getStoryChallenge(story.id) || [] }))
      .filter((entry) => entry.questions.length > 0)
      .slice(0, 4),
    [],
  )

  useEffect(() => {
    let active = true
    const builtInStories = new Map(stories.map((story) => [story.id, story]))
    getAllReadingProgress()
      .then((records) => {
        if (!active) return
        const recent = records
          .filter((record) => {
            const story = builtInStories.get(record.storyId)
            const reachedLastPage = record.totalPages > 0 && record.lastPosition >= record.totalPages - 1
            return story && !reachedLastPage
          })
          .sort((first, second) => new Date(second.lastOpenedAt) - new Date(first.lastOpenedAt))
          .slice(0, 3)
          .map((record) => ({ record, story: builtInStories.get(record.storyId) }))
        setRecentStories(recent)
      })
      .catch(() => { if (active) setRecentStories([]) })
    return () => { active = false }
  }, [])

  const updateShelfArrows = useCallback(() => {
    const el = shelfRef.current
    if (!el) return
    setCanScrollPrev(el.scrollLeft > 8)
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8)
  }, [])

  useEffect(() => {
    updateShelfArrows()
    const onResize = () => updateShelfArrows()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [updateShelfArrows, featuredStories.length])

  const scrollShelf = (direction) => {
    const el = shelfRef.current
    if (!el) return
    const delta = Math.max(176, Math.round(el.clientWidth * 0.72)) * direction
    el.scrollBy({ left: delta, behavior: 'smooth' })
  }

  return (
    <div className="w-full overflow-x-clip">
      <HomeHero
        text={text}
        onExplore={() => onNavigate('library')}
        onWrite={() => onNavigate('myStories')}
      />

      {/* Band 1: Explore by Section */}
      <section
        className="relative z-[1] bg-gradient-to-b from-[#e4f6fb] via-[#ecf9fa] to-[#f4fbfa] px-6 pt-8 pb-12 transition-colors duration-500 warm:bg-none warm:bg-[#E7D5B4] dark:bg-none dark:bg-[#1D1A17] max-compact:px-4 max-compact:pt-7 max-compact:pb-9"
        aria-labelledby="category-title"
      >
        <div className="mx-auto max-w-[1160px]">
          <ScrollReveal>
            <SectionHeading
              id="category-title"
              title={text.recommendedCategories}
              subtitle={text.recommendedCategoriesText}
            />
          </ScrollReveal>

          <div className="mt-7 flex items-end justify-between gap-6 max-wide:justify-center">
            <div className="hidden w-[124px] shrink-0 justify-center wide:flex" aria-hidden="true">
              <img
                className="h-auto w-[118px] select-none drop-shadow-[0_12px_20px_rgba(24,52,92,0.14)]"
                src="/home/mascot-bunny.webp"
                alt=""
                loading="lazy"
              />
            </div>

            <div className="grid w-full max-w-[820px] flex-1 grid-cols-3 gap-5 max-wide:gap-4 max-tablet:gap-3 max-compact:gap-2">
              {mainCategories.map((category, index) => {
                const visual = SECTION_VISUALS[category.id] || SECTION_VISUALS.stories
                const subcategoryCount = categories.filter((item) => item.mainCategoryId === category.id).length

                return (
                  <ScrollReveal key={category.id} className="h-full min-w-0" delay={index * 70}>
                    <button
                      className={`@container group flex h-full w-full min-w-0 cursor-pointer flex-col items-center rounded-[clamp(14px,9.5cqw,26px)] border-2 px-[clamp(6px,7cqw,20px)] py-[clamp(10px,7.5cqw,20px)] text-center shadow-[0_6px_0_rgba(30,53,94,0.08),0_12px_24px_rgba(30,53,94,0.07)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-[0_10px_0_rgba(30,53,94,0.08),0_18px_28px_rgba(30,53,94,0.12)] active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:shadow-[0_5px_0_rgba(115,98,78,0.16),0_10px_20px_rgba(115,98,78,0.1)] dark:shadow-[0_6px_0_rgba(0,0,0,0.34)] max-compact:shadow-[0_4px_0_rgba(30,53,94,0.08),0_8px_16px_rgba(30,53,94,0.07)] ${visual.cardClasses}`}
                      type="button"
                      onClick={() => onChooseMainCategory(category.id)}
                    >
                      <span className="grid size-[clamp(44px,40cqw,104px)] shrink-0 place-items-center overflow-hidden rounded-[clamp(11px,8.5cqw,22px)] border-2 border-white/85 bg-white/55 shadow-[0_6px_14px_rgba(24,52,92,0.1)] transition-transform duration-200 group-hover:scale-[1.04] warm:border-[#DBC282] dark:border-[#f5e5c8]/15 dark:bg-[#2E2924]">
                        <img
                          className="size-full object-cover"
                          src={visual.image}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                        />
                      </span>
                      <span className="mt-[clamp(6px,5.2cqw,14px)] grid min-w-0 gap-[clamp(2px,1.5cqw,4px)]">
                        <strong className="font-story text-[clamp(11.5px,7.8cqw,20px)] leading-[1.18] text-[#1c355e] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                          {category.label[language]}
                        </strong>
                        <span className="text-[clamp(9.5px,4.8cqw,12px)] font-bold text-[#526a8b] warm:text-[#73624E] dark:text-[#B9AEA0]">
                          {text.subcategoryCount.replace('{count}', String(subcategoryCount))}
                        </span>
                      </span>
                    </button>
                  </ScrollReveal>
                )
              })}
            </div>

            <StorybookSignpost text={text} onNavigate={onNavigate} />
          </div>
        </div>
      </section>

      {/* Band 2: Featured Stories (Arrow-navigated carousel of the 7 readable stories) */}
      <section
        className="bg-white px-6 py-12 transition-colors duration-500 warm:border-t warm:border-[#CFAF78] warm:bg-[#F2E6CE] dark:border-t dark:border-[#f5e5c8]/8 dark:bg-[#171513] max-compact:px-4 max-compact:py-9"
        id="featured-stories"
        aria-labelledby="featured-title"
      >
        <div className="mx-auto max-w-[1160px]">
          <ScrollReveal>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3 max-compact:mb-4 max-compact:items-center">
              <SectionHeading
                id="featured-title"
                title={text.featured}
                subtitle={text.featuredSub}
                align="left"
              />
              <button
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d6e3f5] bg-[#f5f9ff] px-4 text-sm font-extrabold text-[#2751b8] transition-colors hover:bg-[#e7f0ff] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#F5D284] dark:hover:bg-[#332C24] max-tablet:min-h-9 max-tablet:px-3 max-tablet:text-xs max-compact:min-h-8 max-compact:px-2.5 max-compact:text-[11px]"
                type="button"
                onClick={() => onNavigate('library')}
              >
                <span>{text.seeAll}</span>
                <ArrowRightIcon className="size-4 max-compact:size-3.5" />
              </button>
            </div>
          </ScrollReveal>

          <div className="relative flex items-center">
            <button
              className="absolute -left-4 z-[3] grid size-11 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#3978d6] text-white shadow-[0_6px_16px_rgba(34,76,148,0.28)] transition-[transform,background,opacity] hover:scale-105 hover:bg-[#2c66bf] disabled:pointer-events-none disabled:opacity-35 warm:border-[#F2E6CE] warm:bg-[#B88B36] warm:text-white warm:shadow-[0_6px_14px_rgba(107,78,36,0.28)] warm:hover:bg-[#a3792c] dark:border-[#171513] dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666] max-wide:left-1 max-wide:size-9 max-compact:left-0.5 max-compact:size-8"
              type="button"
              onClick={() => scrollShelf(-1)}
              disabled={!canScrollPrev}
              aria-label={text.previousStories}
            >
              <ChevronLeftIcon className="size-5 max-wide:size-4" />
            </button>

            <div
              ref={shelfRef}
              onScroll={updateShelfArrows}
              className="no-scrollbar flex w-full snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pt-1 pb-4 max-tablet:gap-3 max-compact:gap-2.5"
              aria-label={text.featured}
            >
              {featuredStories.map((story) => (
                <StoryCard
                  key={story.id}
                  className="w-[260px] shrink-0 snap-start max-wide:w-[224px] max-tablet:w-[196px] max-compact:w-[168px]"
                  story={story}
                  language={language}
                  text={text}
                  onChoose={onChooseStory}
                  isFavorite={favoriteIds?.has(story.id)}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>

            <button
              className="absolute -right-4 z-[3] grid size-11 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#3978d6] text-white shadow-[0_6px_16px_rgba(34,76,148,0.28)] transition-[transform,background,opacity] hover:scale-105 hover:bg-[#2c66bf] disabled:pointer-events-none disabled:opacity-35 warm:border-[#F2E6CE] warm:bg-[#B88B36] warm:text-white warm:shadow-[0_6px_14px_rgba(107,78,36,0.28)] warm:hover:bg-[#a3792c] dark:border-[#171513] dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666] max-wide:right-1 max-wide:size-9 max-compact:right-0.5 max-compact:size-8"
              type="button"
              onClick={() => scrollShelf(1)}
              disabled={!canScrollNext}
              aria-label={text.nextStories}
            >
              <ChevronRightIcon className="size-5 max-wide:size-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Band 3: Story Quizzes */}
      {homeQuizStories.length > 0 && (
        <section
          className="bg-[#e6f6f2] px-6 py-12 transition-colors duration-500 warm:border-t warm:border-[#C7A66E] warm:bg-[#E1CE9E] dark:border-t dark:border-[#f5e5c8]/8 dark:bg-[#1D1A17] max-compact:px-4 max-compact:py-9"
          aria-labelledby="home-quiz-title"
        >
          <div className="mx-auto max-w-[1160px]">
            <ScrollReveal>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 max-compact:mb-4 max-compact:items-center">
                <SectionHeading
                  id="home-quiz-title"
                  title={text.homeQuizTitle}
                  subtitle={text.homeQuizSub}
                  align="left"
                />
                <button
                  className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#bce1d8] bg-white px-4 text-sm font-extrabold text-[#176e62] shadow-[0_3px_0_rgba(23,110,98,0.1)] transition-colors hover:bg-[#f2fbf9] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#A9DFBA] dark:hover:bg-[#2E2924] max-tablet:min-h-9 max-tablet:px-3 max-tablet:text-xs max-compact:min-h-8 max-compact:px-2.5 max-compact:text-[11px]"
                  type="button"
                  onClick={() => onNavigate('quiz')}
                >
                  <span>{text.viewAllQuizzes}</span>
                  <ArrowRightIcon className="size-4 max-compact:size-3.5" />
                </button>
              </div>
            </ScrollReveal>

            <div className="no-scrollbar grid grid-cols-4 gap-4 max-wide:gap-3 max-tablet:flex max-tablet:snap-x max-tablet:snap-mandatory max-tablet:overflow-x-auto max-tablet:px-0.5 max-tablet:pb-2 max-compact:gap-2.5">
              {homeQuizStories.map(({ story, questions }, index) => {
                const title = getStoryTitle(story, language)
                const category = getStoryCategory(story.category)
                return (
                  <ScrollReveal
                    key={story.id}
                    delay={index * 65}
                    className="max-tablet:w-[192px] max-tablet:shrink-0 max-tablet:snap-start max-compact:w-[164px]"
                  >
                    <article
                      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[22px] border-2 border-white bg-white shadow-[0_8px_20px_rgba(23,78,76,0.1)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(23,78,76,0.16)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus active:scale-[0.99] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_8px_18px_rgba(115,98,78,0.14)] dark:border-[#f5e5c8]/12 dark:bg-[#24201C] dark:shadow-[0_8px_20px_rgba(0,0,0,0.34)] max-tablet:rounded-[18px] max-compact:rounded-[16px]"
                      role="button"
                      tabIndex={0}
                      aria-label={`${text.startQuiz}: ${title}`}
                      onClick={() => onStartQuiz?.(story)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          onStartQuiz?.(story)
                        }
                      }}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#d8efe9] dark:bg-[#2E2924]">
                        {story.coverImage ? (
                          <img
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                            src={story.coverImage}
                            alt=""
                            loading="lazy"
                          />
                        ) : (
                          <span className="grid size-full place-items-center text-5xl max-compact:text-3xl" aria-hidden="true">{story.icon}</span>
                        )}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent" aria-hidden="true" />
                        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#185950] shadow-sm warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#171513]/95 dark:text-[#F5D284] max-wide:bottom-2 max-wide:left-2 max-wide:px-2 max-wide:py-0.5 max-wide:text-[10px]">
                          <HelpCircleIcon className="size-3.5 max-wide:size-3" />
                          <span>{text.quizQuestionCount.replace('{count}', String(questions.length))}</span>
                        </span>
                      </div>

                      <div className="relative flex flex-1 flex-col items-center px-4 pt-6 pb-4 text-center max-wide:px-3 max-wide:pt-5 max-wide:pb-3.5 max-compact:px-2.5 max-compact:pt-4 max-compact:pb-3">
                        <span
                          className="absolute -top-5 grid size-10 place-items-center rounded-full border-[3px] border-white bg-[#1e9284] text-white shadow-[0_4px_12px_rgba(24,110,102,0.3)] transition-transform duration-200 group-hover:scale-110 warm:border-[#F2E6CE] warm:bg-[#C6D8B9] warm:text-[#2f4d2e] dark:border-[#24201C] dark:bg-[#EAB952] dark:text-[#1D1710] max-wide:-top-4 max-wide:size-8 max-compact:-top-3.5 max-compact:size-7 max-compact:border-2"
                          aria-hidden="true"
                        >
                          <PlayIcon className="ml-0.5 size-4 max-wide:size-3.5 max-compact:size-3" />
                        </span>
                        <h3 className="m-0 font-story text-[16px] font-bold leading-[1.28] text-[#1c355e] warm:text-[#3E3226] dark:text-[#F7EFE2] max-wide:text-[14px] max-compact:text-[13px]">
                          {title}
                        </h3>
                        {category && (
                          <span className="mt-2 rounded-full bg-[#e6f6f2] px-2.5 py-0.5 text-[11px] font-bold text-[#1e6d62] warm:bg-[#E7D5B4] warm:text-[#73624E] dark:bg-[#2F2A24] dark:text-[#D9CEBE] max-compact:mt-1.5 max-compact:px-2 max-compact:text-[10px]">
                            {category.label[language]}
                          </span>
                        )}
                      </div>
                    </article>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Band 4: Create Your Own Story spotlight banner */}
      <section
        className="bg-white px-6 py-12 transition-colors duration-500 warm:border-t warm:border-[#CFAF78] warm:bg-[#F2E6CE] dark:border-t dark:border-[#f5e5c8]/8 dark:bg-[#171513] max-compact:px-4 max-compact:py-9"
        aria-labelledby="home-create-title"
      >
        <div className="mx-auto max-w-[1040px]">
          <ScrollReveal>
            <SectionHeading id="home-create-title" title={text.homeCreateTitle} />
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <div className="@container mt-6 grid grid-cols-[1.08fr_1fr] items-stretch overflow-hidden rounded-[28px] border-2 border-[#d4e8fa] bg-gradient-to-r from-[#dff2fe] to-[#eff8ff] shadow-[0_14px_32px_rgba(32,74,126,0.1)] warm:border-[#C6A76E] warm:bg-none warm:bg-[#E7D5B4] warm:shadow-[0_12px_26px_rgba(115,98,78,0.14)] dark:border-[#f5e5c8]/12 dark:bg-none dark:bg-[#221F1C] dark:shadow-[0_14px_32px_rgba(0,0,0,0.4)] max-tablet:rounded-[22px] max-compact:mt-4 max-compact:rounded-[18px]">
              <div className="relative overflow-hidden">
                <img
                  className="size-full object-cover object-[38%_50%]"
                  src="/home/create-story-banner.webp"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-[clamp(16px,6cqw,80px)] bg-gradient-to-r from-transparent to-[#e8f5ff] warm:to-[#E7D5B4] dark:to-[#221F1C]"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-col justify-center p-[clamp(12px,3.4cqw,36px)]">
                <h3 className="m-0 font-story text-[clamp(13px,2.8cqw,30px)] font-bold leading-[1.16] text-[#1c355e] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                  {text.homeCreateBannerTitle}
                </h3>
                <p className="mt-[clamp(4px,1.1cqw,12px)] mb-0 text-[clamp(10px,1.45cqw,15px)] font-semibold leading-[1.38] text-[#456084] warm:text-[#63523f] dark:text-[#B9AEA0] tablet:leading-relaxed">
                  {text.homeCreateBannerText}
                </p>
                <div className="mt-[clamp(8px,2.2cqw,24px)]">
                  <button
                    className="inline-flex min-h-[clamp(28px,4.5cqw,48px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.8cqw,8px)] whitespace-nowrap rounded-full border-0 bg-[#f9cb49] px-[clamp(11px,2.3cqw,24px)] py-[clamp(5px,1cqw,12px)] text-[clamp(10px,1.35cqw,14px)] font-extrabold leading-none text-[#1c355e] shadow-[0_2px_0_#d49b24,0_5px_12px_rgba(26,56,98,0.14)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#ffd55c] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus tablet:shadow-[0_4px_0_#d49b24,0_8px_20px_rgba(26,56,98,0.14)] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_2px_0_#B3934E] warm:hover:bg-[#E3CC90] tablet:warm:shadow-[0_4px_0_#B3934E] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22] dark:hover:bg-[#F2C666] tablet:dark:shadow-[0_4px_0_#A87B22]"
                    type="button"
                    onClick={() => onNavigate('myStories')}
                  >
                    <span>{text.createStory}</span>
                    <ArrowRightIcon className="size-[clamp(11px,1.5cqw,16px)] shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Band 5: Pick Up Where You Left Off (Unfinished built-in stories) */}
      {recentStories.length > 0 && (
        <section
          className="bg-[#fbf4e3] px-6 py-11 transition-colors duration-500 warm:border-t warm:border-[#C7A66E] warm:bg-[#DFCA9E] dark:border-t dark:border-[#f5e5c8]/8 dark:bg-[#1D1A17] max-compact:px-4 max-compact:py-9"
          aria-labelledby="recent-stories-title"
        >
          <div className="mx-auto max-w-[1160px]">
            <ScrollReveal>
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 max-compact:mb-4 max-compact:items-center">
                <SectionHeading
                  id="recent-stories-title"
                  title={text.recentlyOpened}
                  subtitle={text.recentlyOpenedText}
                  align="left"
                />
                <button
                  className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e3d2ab] bg-white px-4 text-sm font-extrabold text-[#2a4d8f] transition-colors hover:bg-[#fffaf0] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#F5D284] dark:hover:bg-[#312B25] max-tablet:min-h-9 max-tablet:px-3 max-tablet:text-xs max-compact:min-h-8 max-compact:px-2.5 max-compact:text-[11px]"
                  type="button"
                  onClick={() => onNavigate('progress')}
                >
                  <span>{text.progress}</span>
                  <ArrowRightIcon className="size-4 max-compact:size-3.5" />
                </button>
              </div>
            </ScrollReveal>

            <div className="no-scrollbar grid grid-cols-3 gap-4 max-wide:gap-3 max-tablet:flex max-tablet:snap-x max-tablet:snap-mandatory max-tablet:overflow-x-auto max-tablet:px-0.5 max-tablet:pb-2 max-compact:gap-2.5">
              {recentStories.map(({ record, story }, index) => {
                const title = getStoryTitle(story, language)
                const totalPages = Math.max(1, record.totalPages || 1)
                const currentPage = Math.min(record.lastPosition + 1, totalPages)
                const percent = Math.min(100, Math.round((currentPage / totalPages) * 100))

                return (
                  <ScrollReveal
                    key={record.storyId}
                    pop
                    delay={index * 90}
                    className="max-tablet:w-[252px] max-tablet:shrink-0 max-tablet:snap-start max-compact:w-[228px]"
                  >
                    <article
                      className="group flex h-full cursor-pointer items-center gap-3.5 rounded-[20px] border-2 border-white bg-white p-3.5 shadow-[0_8px_18px_rgba(48,40,24,0.08)] transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-[#3978d6]/35 hover:shadow-[0_12px_24px_rgba(48,40,24,0.12)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus active:scale-[0.99] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:border-[#B3934E] dark:border-[#f5e5c8]/12 dark:bg-[#24201C] dark:hover:border-[#EAB952]/45 max-wide:gap-3 max-wide:rounded-[18px] max-wide:p-3 max-compact:gap-2.5 max-compact:rounded-[16px] max-compact:p-2.5"
                      role="button"
                      tabIndex={0}
                      aria-label={`${text.continueReading}: ${title}`}
                      onClick={() => onChooseStory(story)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          onChooseStory(story)
                        }
                      }}
                    >
                      <div className="relative aspect-[2/3] w-[58px] shrink-0 overflow-hidden rounded-[10px] border border-[#e8dfc9] bg-[#f5efe0] shadow-sm dark:border-[#f5e5c8]/15 max-wide:w-[48px] max-compact:w-[44px] max-compact:rounded-[8px]">
                        {story.coverImage ? (
                          <img
                            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                            src={story.coverImage}
                            alt=""
                            loading="lazy"
                          />
                        ) : (
                          <span className="grid size-full place-items-center text-2xl max-compact:text-xl" aria-hidden="true">{story.icon}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="m-0 truncate font-story text-[16px] font-bold text-[#1c355e] warm:text-[#3E3226] dark:text-[#F7EFE2] max-wide:text-[14px] max-compact:text-[13px]">
                          {title}
                        </h3>
                        <div
                          className="mt-2 h-2 overflow-hidden rounded-full bg-[#eae4d4] warm:bg-[#DFCA9E] dark:bg-[#35302A] max-compact:mt-1.5 max-compact:h-1.5"
                          role="progressbar"
                          aria-label={text.progressTitle}
                          aria-valuemin="0"
                          aria-valuemax="100"
                          aria-valuenow={percent}
                        >
                          <span
                            className="block h-full rounded-full bg-[#3ea67a] transition-[width] duration-200 warm:bg-[#8CAB78] dark:bg-[#EAB952]"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs font-bold text-[#5e728b] warm:text-[#73624E] dark:text-[#B9AEA0] max-compact:mt-1 max-compact:text-[11px]">
                          <span>{text.page} {currentPage} {text.of} {totalPages}</span>
                          <span className="inline-flex items-center gap-1 text-[#2751b8] transition-transform duration-150 group-hover:translate-x-0.5 warm:text-[#5c4829] dark:text-[#F5D284]">
                            {text.continueReading}
                            <ArrowRightIcon className="size-3.5 max-compact:size-3" />
                          </span>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Band 6: Read Anywhere, Even Offline! mascot banner */}
      <section
        className="@container relative isolate aspect-[1376/435] w-full overflow-hidden bg-[#bfe6fc] text-center transition-colors duration-500 warm:bg-[#DBC69D] dark:bg-[#171513]"
        aria-labelledby="home-offline-title"
      >
        <img
          className="pointer-events-none absolute inset-0 size-full object-cover object-bottom select-none warm:brightness-[0.9] warm:sepia-[0.12] dark:brightness-[0.65] dark:sepia-[0.25]"
          src="/home/offline-banner.webp"
          width={1376}
          height={560}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
        {/* Subtle theme-matching tint without bright glare over the sky */}
        <div
          className="pointer-events-none absolute inset-0 bg-transparent warm:bg-[#e7d5b4]/24 dark:bg-[#171513]/68"
          aria-hidden="true"
        />

        {/* Centered in the open sky between the tortoise and rabbit, scaled proportionally across phone, iPad, and desktop */}
        <div className="absolute inset-0 z-[1] flex items-center justify-center pb-[2%]">
          <ScrollReveal className="mx-auto w-[56%] max-w-[540px]">
            <h2
              className="m-0 font-story text-[clamp(11.5px,2.5cqw,34px)] font-bold leading-[1.12] tracking-[-0.02em] text-[#1e3d6b] warm:text-[#443526] dark:text-[#E7DAC7]"
              id="home-offline-title"
            >
              {text.homeOfflineTitle}
            </h2>
            <p className="mx-auto mt-[clamp(2px,0.65cqw,10px)] mb-0 max-w-[92%] text-[clamp(8px,1.35cqw,15px)] font-semibold leading-[1.32] text-[#315075] warm:text-[#5c4a38] dark:text-[#C5B9A8] tablet:leading-relaxed">
              {text.homeOfflineText}
            </p>
            <div className="mt-[clamp(4px,1.1cqw,18px)] flex flex-wrap items-center justify-center gap-[clamp(4px,0.75cqw,10px)]">
              <span className="inline-flex items-center gap-[clamp(3px,0.5cqw,7px)] whitespace-nowrap rounded-full border border-[#b8dce6] bg-white/88 px-[clamp(7px,1.15cqw,15px)] py-[clamp(2.5px,0.5cqw,7px)] text-[clamp(7px,1.05cqw,12.5px)] font-bold leading-none text-[#1e5c53] shadow-[0_3px_10px_rgba(24,52,92,0.08)] warm:border-[#C6A76E] warm:bg-[#F2E6CE]/92 warm:text-[#443526] dark:border-[#f5e5c8]/15 dark:bg-[#24201C]/90 dark:text-[#A4D1B2]">
                <CheckCircleIcon className="size-[clamp(8.5px,1.1cqw,15px)] shrink-0" />
                <span>{text.homeOfflineDevicePill}</span>
              </span>
              <span className="inline-flex items-center gap-[clamp(3px,0.5cqw,7px)] whitespace-nowrap rounded-full border border-[#b8dce6] bg-white/88 px-[clamp(7px,1.15cqw,15px)] py-[clamp(2.5px,0.5cqw,7px)] text-[clamp(7px,1.05cqw,12.5px)] font-bold leading-none text-[#244a7a] shadow-[0_3px_10px_rgba(24,52,92,0.08)] warm:border-[#C6A76E] warm:bg-[#F2E6CE]/92 warm:text-[#443526] dark:border-[#f5e5c8]/15 dark:bg-[#24201C]/90 dark:text-[#E4C27A]">
                <BookOpenIcon className="size-[clamp(8.5px,1.1cqw,15px)] shrink-0" />
                <span>{text.homeOfflineBilingualPill}</span>
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}
