import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import StoryCard from '../components/StoryCard.jsx'
import HomeHero from '../components/HomeHero.jsx'
import CompanionBanner from '../components/CompanionBanner.jsx'
import FoxMascot from '../components/FoxMascot.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import GardenScene2D from '../components/GardenScene2D.jsx'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HelpCircleIcon,
  PlayIcon,
  SproutIcon,
} from '../components/Icons.jsx'
import {
  GARDEN_REWARD_PROGRESSION,
  getGardenRewardById,
} from '../data/gardenCatalog.js'
import { categories, getStoryCategory, mainCategories, stories } from '../data/stories.js'
import { readableSuppliedStories } from '../data/suppliedPoemContent.js'
import { getStoryChallenge } from '../data/storyChallenges/index.js'
import { getQuizCardStatus, QUIZ_PROGRESS_UPDATED_EVENT } from '../lib/quizProgress.js'
import { getAllReadingProgress, PROGRESS_UPDATED_EVENT } from '../lib/readingProgress.js'
import { getStoryPages, getStoryTitle } from '../lib/storyContent.js'
import { useGardenSummary } from '../lib/useGardenSummary.js'
import { usePwaInstall } from '../lib/usePwaInstall.js'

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
        className={`m-0 inline-flex items-center gap-2 font-story text-[clamp(21px,3.2vw,34px)] font-bold leading-[1.18] tracking-[-0.02em] text-[#1d3966] my:leading-[1.55] my:tracking-normal warm:text-[#3E3226] dark:text-[#F7EFE2] max-compact:gap-1.5 ${centered ? 'justify-center' : ''}`}
        id={id}
      >
        <span className="text-[clamp(13px,1.6vw,18px)] text-[#f2b830] warm:text-[#B3934E] dark:text-[#EAB952]" aria-hidden="true">✦</span>
        <span>{title}</span>
        <span className="text-[clamp(13px,1.6vw,18px)] text-[#f2b830] warm:text-[#B3934E] dark:text-[#EAB952]" aria-hidden="true">✦</span>
      </h2>
      {subtitle && (
        <p className={`mt-1.5 mb-0 text-[clamp(13.5px,1.6vw,15.5px)] font-semibold text-[#5b718f] my:mt-2 my:leading-[1.7] warm:text-[#73624E] dark:text-[#B9AEA0] max-compact:mt-1 ${centered ? 'mx-auto max-w-[560px]' : ''}`}>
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
    { id: 'progress', label: text.readingNav, tilt: 'rotate-1', bg: 'bg-[#9b5b28] hover:bg-[#894f21] border-[#6a3c17]' },
    { id: 'garden', label: text.gardenNav, tilt: '-rotate-1', bg: 'bg-[#8d5022] hover:bg-[#7b451c] border-[#5d3313]' },
  ]

  return (
    <div className="pointer-events-auto relative hidden w-[124px] shrink-0 flex-col items-center pt-3 select-none wide:flex" aria-hidden="false">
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
      <div className="relative flex flex-col items-center gap-2 pb-2.5">
        <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-3.5 -translate-x-1/2 rounded-md bg-[#8d5529] shadow-inner warm:bg-[#7d522f]" aria-hidden="true" />
        {boards.map((board) => (
          <button
            className={`relative z-[1] min-w-[96px] cursor-pointer rounded-xl border-b-4 px-3 py-1.5 text-center font-story text-[13px] font-bold leading-tight my:leading-[1.48] text-[#fff9ee] shadow-[0_4px_10px_rgba(45,27,12,0.2)] transition-transform duration-150 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${board.tilt} ${board.bg}`}
            key={board.id}
            type="button"
            onClick={() => onNavigate(board.id)}
          >
            {board.label}
          </button>
        ))}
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
  const { canInstall, isInstalled, isOnline, promptInstall } = usePwaInstall()
  const {
    completedLearningCount,
    unlockedRewards,
    gardenItems,
  } = useGardenSummary({ syncFromLocalHistory: true })
  const unlockedGardenCount = unlockedRewards.length
  const shelfRef = useRef(null)
  const firstShelfGroupRef = useRef(null)
  const shelfPausedRef = useRef(false)
  const shelfTouchTimerRef = useRef(null)
  const shelfTweenRef = useRef(null)
  const shelfPosRef = useRef(0)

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
  const [, setQuizProgressVersion] = useState(0)

  useEffect(() => {
    const refresh = () => setQuizProgressVersion((current) => current + 1)
    window.addEventListener(QUIZ_PROGRESS_UPDATED_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(QUIZ_PROGRESS_UPDATED_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  const gardenPreviewRewards = useMemo(() => {
    return gardenItems
      .map((item) => getGardenRewardById(item.rewardId))
      .filter(Boolean)
  }, [gardenItems])

  useEffect(() => {
    let active = true
    const builtInStories = new Map([...stories, ...readableSuppliedStories].map((story) => [story.id, story]))
    const loadRecentStories = () => {
      getAllReadingProgress()
        .then((records) => {
          if (!active) return
          const recent = records
            .filter((record) => {
              const story = builtInStories.get(record.storyId)
              const safePos = Number.isFinite(Number(record.lastPosition)) ? Math.max(0, Math.floor(Number(record.lastPosition))) : 0
              const reachedLastPage = Number(record.totalPages) > 0 && safePos >= Number(record.totalPages) - 1
              return story && !record.completed && !reachedLastPage
            })
            .sort((first, second) => new Date(second.lastOpenedAt) - new Date(first.lastOpenedAt))
            .slice(0, 3)
            .map((record) => ({ record, story: builtInStories.get(record.storyId) }))
          setRecentStories(recent)
        })
        .catch(() => { if (active) setRecentStories([]) })
    }
    loadRecentStories()
    window.addEventListener(PROGRESS_UPDATED_EVENT, loadRecentStories)
    return () => {
      active = false
      window.removeEventListener(PROGRESS_UPDATED_EVENT, loadRecentStories)
    }
  }, [])

  const getLoopSpan = useCallback(() => {
    const groupWidth = firstShelfGroupRef.current?.offsetWidth || 0
    if (groupWidth > 0) return groupWidth
    const el = shelfRef.current
    return el ? el.scrollWidth / 2 : 0
  }, [])

  const wrapShelfScroll = useCallback(() => {
    const el = shelfRef.current
    if (!el) return
    const loopSpan = getLoopSpan()
    if (loopSpan <= 0) return
    if (el.scrollLeft >= loopSpan) {
      el.scrollLeft -= loopSpan
    } else if (el.scrollLeft < 0) {
      el.scrollLeft += loopSpan
    }
    shelfPosRef.current = el.scrollLeft
  }, [getLoopSpan])

  const pauseShelfTemporarily = useCallback((durationMs = 1500) => {
    shelfPausedRef.current = true
    if (shelfTouchTimerRef.current) window.clearTimeout(shelfTouchTimerRef.current)
    shelfTouchTimerRef.current = window.setTimeout(() => {
      shelfPausedRef.current = false
      shelfTouchTimerRef.current = null
    }, durationMs)
  }, [])

  useEffect(() => {
    const el = shelfRef.current
    if (!el || featuredStories.length === 0) return undefined

    const reducedMotionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null
    let rafId = 0
    let lastTime = 0
    const SPEED_PX_PER_SEC = 32 // Gentle & calm right-to-left bookshelf glide

    const tick = (now) => {
      if (!lastTime) lastTime = now
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      const isReducedMotion = Boolean(reducedMotionQuery?.matches)
      const isTweening = Boolean(shelfTweenRef.current)
      if (!isReducedMotion && !shelfPausedRef.current && !isTweening) {
        const loopSpan = getLoopSpan()
        if (loopSpan > 0 && el.scrollWidth > el.clientWidth) {
          // Keep float accumulator synced if the user swiped manually.
          if (Math.abs(el.scrollLeft - shelfPosRef.current) > 2) {
            shelfPosRef.current = el.scrollLeft
          }
          shelfPosRef.current += SPEED_PX_PER_SEC * dt
          if (shelfPosRef.current >= loopSpan) {
            shelfPosRef.current -= loopSpan
          }
          el.scrollLeft = shelfPosRef.current
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      if (shelfTouchTimerRef.current) window.clearTimeout(shelfTouchTimerRef.current)
      if (shelfTweenRef.current) {
        window.cancelAnimationFrame(shelfTweenRef.current)
        shelfTweenRef.current = null
      }
    }
  }, [featuredStories.length, getLoopSpan])

  const scrollShelf = (direction) => {
    const el = shelfRef.current
    if (!el) return
    const loopSpan = getLoopSpan()
    if (loopSpan <= 0) return

    if (shelfTweenRef.current) {
      window.cancelAnimationFrame(shelfTweenRef.current)
      shelfTweenRef.current = null
    }

    const firstCard = firstShelfGroupRef.current?.firstElementChild
    const cardStep = firstCard ? firstCard.getBoundingClientRect().width + 16 : Math.max(184, Math.round(el.clientWidth * 0.4))
    const delta = cardStep * direction

    // Seamless pre-wrap so left/right arrow clicks never hit a dead end.
    let startPos = el.scrollLeft
    if (direction < 0 && startPos + delta < 0) {
      startPos += loopSpan
      el.scrollLeft = startPos
    } else if (direction > 0 && startPos >= loopSpan) {
      startPos -= loopSpan
      el.scrollLeft = startPos
    }

    const durationMs = 340
    const startTime = performance.now()
    pauseShelfTemporarily(1300)

    const animateStep = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - ((1 - progress) ** 3)
      let nextPos = startPos + delta * eased
      if (nextPos >= loopSpan) nextPos -= loopSpan
      if (nextPos < 0) nextPos += loopSpan
      el.scrollLeft = nextPos
      shelfPosRef.current = nextPos

      if (progress < 1) {
        shelfTweenRef.current = window.requestAnimationFrame(animateStep)
      } else {
        shelfTweenRef.current = null
      }
    }

    shelfTweenRef.current = window.requestAnimationFrame(animateStep)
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
                className="bunny-float h-auto w-[118px] select-none drop-shadow-[0_12px_20px_rgba(24,52,92,0.14)]"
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
                      <span className="mt-[clamp(6px,5.2cqw,14px)] grid min-w-0 gap-[clamp(2px,1.5cqw,4px)] my:gap-1">
                        <strong className="font-story text-[clamp(11.5px,7.8cqw,20px)] leading-[1.18] text-[#1c355e] my:leading-[1.52] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                          {category.label[language]}
                        </strong>
                        <span className="text-[clamp(9.5px,4.8cqw,12px)] font-bold text-[#526a8b] my:leading-[1.55] warm:text-[#73624E] dark:text-[#B9AEA0]">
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
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 max-compact:mb-3 max-compact:items-center">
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
            <CompanionBanner
              pose="curious"
              name={text.companionName}
              message={text.companionHomeStoryPrompt}
              tone="warm"
              compact
              className="mb-5 max-compact:mb-4"
            />
          </ScrollReveal>

          <div
            className="relative"
            onMouseEnter={() => { shelfPausedRef.current = true }}
            onMouseLeave={() => {
              if (!shelfTouchTimerRef.current) shelfPausedRef.current = false
            }}
            onFocus={() => { shelfPausedRef.current = true }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget) && !shelfTouchTimerRef.current) {
                shelfPausedRef.current = false
              }
            }}
          >
            <div className="relative flex items-center">
              <button
                className="absolute -left-4 z-[4] grid size-11 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#3978d6] text-white shadow-[0_6px_16px_rgba(34,76,148,0.28)] transition-[transform,background] hover:scale-105 hover:bg-[#2c66bf] active:scale-95 warm:border-[#F2E6CE] warm:bg-[#B88B36] warm:text-white warm:shadow-[0_6px_14px_rgba(107,78,36,0.28)] warm:hover:bg-[#a3792c] dark:border-[#171513] dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666] max-wide:left-1 max-wide:size-9 max-compact:left-0.5 max-compact:size-8"
                type="button"
                onClick={() => scrollShelf(-1)}
                aria-label={text.previousStories}
              >
                <ChevronLeftIcon className="size-5 max-wide:size-4" />
              </button>

              {/* Soft edge fades so books glide gently onto and off the shelf */}
              <div
                className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-8 bg-gradient-to-r from-white to-transparent warm:from-[#F2E6CE] dark:from-[#171513] max-compact:w-4"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-8 bg-gradient-to-l from-white to-transparent warm:from-[#F2E6CE] dark:from-[#171513] max-compact:w-4"
                aria-hidden="true"
              />

              <div
                ref={shelfRef}
                onScroll={wrapShelfScroll}
                onTouchStart={() => pauseShelfTemporarily(2200)}
                onPointerDown={() => pauseShelfTemporarily(2200)}
                className="no-scrollbar flex w-full overflow-x-auto px-1 pt-2 pb-4"
                aria-label={text.featured}
              >
                {[0, 1].map((copyIndex) => (
                  <div
                    key={copyIndex}
                    ref={copyIndex === 0 ? firstShelfGroupRef : undefined}
                    className="flex shrink-0 gap-4 pr-4 max-tablet:gap-3 max-tablet:pr-3 max-compact:gap-2.5 max-compact:pr-2.5"
                  >
                    {featuredStories.map((story) => (
                      <StoryCard
                        key={`${copyIndex}-${story.id}`}
                        className="w-[260px] shrink-0 max-wide:w-[224px] max-tablet:w-[196px] max-compact:w-[168px]"
                        story={story}
                        language={language}
                        text={text}
                        onChoose={onChooseStory}
                        isFavorite={favoriteIds?.has(story.id)}
                        onToggleFavorite={onToggleFavorite}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <button
                className="absolute -right-4 z-[4] grid size-11 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#3978d6] text-white shadow-[0_6px_16px_rgba(34,76,148,0.28)] transition-[transform,background] hover:scale-105 hover:bg-[#2c66bf] active:scale-95 warm:border-[#F2E6CE] warm:bg-[#B88B36] warm:text-white warm:shadow-[0_6px_14px_rgba(107,78,36,0.28)] warm:hover:bg-[#a3792c] dark:border-[#171513] dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666] max-wide:right-1 max-wide:size-9 max-compact:right-0.5 max-compact:size-8"
                type="button"
                onClick={() => scrollShelf(1)}
                aria-label={text.nextStories}
              >
                <ChevronRightIcon className="size-5 max-wide:size-4" />
              </button>
            </div>

            {/* Cozy 3D Wooden Bookshelf Plank & Corbel Brackets */}
            <div className="pointer-events-none relative -mt-2 px-1 select-none" aria-hidden="true">
              {/* Top sunlit wooden ledge surface */}
              <div className="h-3 w-full rounded-t-[10px] border-x border-t border-[#e5be8a] bg-gradient-to-b from-[#e8c18b] via-[#d7a468] to-[#c48b4f] warm:border-[#d3ab74] warm:from-[#d9ad72] warm:via-[#c59052] warm:to-[#b0793d] dark:border-[#6d5136] dark:from-[#5d442d] dark:via-[#4b3623] dark:to-[#3c2a1b]" />
              {/* Front wooden plank fascia with soft floor depth shadow */}
              <div className="h-3.5 w-full rounded-b-[10px] border-x border-b border-[#8e5c29] bg-gradient-to-b from-[#b67b3e] to-[#98622b] shadow-[0_10px_18px_rgba(74,46,18,0.22)] warm:border-[#7d4e21] warm:from-[#a46c34] warm:to-[#855323] warm:shadow-[0_10px_18px_rgba(74,46,18,0.24)] dark:border-[#241910] dark:from-[#38271a] dark:to-[#291c12] dark:shadow-[0_10px_22px_rgba(0,0,0,0.55)]" />
              {/* Subtle left & right wooden shelf brackets */}
              <div className="flex items-start justify-between px-10 max-compact:px-6">
                <span className="block h-3 w-6 rounded-b-lg border-x border-b border-[#7c4e21] bg-gradient-to-b from-[#8f5a26] to-[#74471b] shadow-sm dark:border-[#1c130c] dark:from-[#2e2015] dark:to-[#21160e]" />
                <span className="block h-3 w-6 rounded-b-lg border-x border-b border-[#7c4e21] bg-gradient-to-b from-[#8f5a26] to-[#74471b] shadow-sm dark:border-[#1c130c] dark:from-[#2e2015] dark:to-[#21160e]" />
              </div>
            </div>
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
                <div className="flex items-center gap-3 max-compact:gap-2">
                  <FoxMascot pose="encouraging" className="size-16 max-tablet:size-14 max-compact:size-11" />
                  <SectionHeading
                    id="home-quiz-title"
                    title={text.homeQuizTitle}
                    subtitle={text.homeQuizSub}
                    align="left"
                  />
                </div>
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
                const quizStatus = getQuizCardStatus(story.id, questions)
                const actionLabel =
                  quizStatus.status === 'completed'
                    ? text.challengePlayAgain
                    : quizStatus.status === 'in_progress'
                      ? text.continueQuiz
                      : text.startQuiz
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
                      aria-label={`${actionLabel}: ${title}`}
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
                        {quizStatus.status === 'completed' && (
                          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#e3f6ea]/95 px-2.5 py-1 text-[11px] font-extrabold text-[#1e7545] shadow-sm warm:bg-[#C6D8B9] warm:text-[#2a4a2a] dark:bg-[#203428]/95 dark:text-[#88d7a8] max-wide:top-2 max-wide:right-2 max-wide:px-2 max-wide:py-0.5 max-wide:text-[10px]">
                            <CheckCircleIcon className="size-3.5 max-wide:size-3" />
                            <span>{text.quizCompletedBadge}</span>
                          </span>
                        )}
                        {quizStatus.status === 'in_progress' && (
                          <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#fff1d5]/95 px-2.5 py-1 text-[11px] font-extrabold text-[#8a5b10] shadow-sm warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#352C1B]/95 dark:text-[#F5D284] max-wide:top-2 max-wide:right-2 max-wide:px-2 max-wide:py-0.5 max-wide:text-[10px]">
                            <span>
                              {text.quizProgressBadge
                                .replace('{solved}', String(quizStatus.solvedCount))
                                .replace('{total}', String(quizStatus.totalCount))}
                            </span>
                          </span>
                        )}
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
                        <h3 className="m-0 font-story text-[16px] font-bold leading-[1.28] text-[#1c355e] my:leading-[1.55] warm:text-[#3E3226] dark:text-[#F7EFE2] max-wide:text-[14px] max-compact:text-[13px]">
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
                {/* Subtle magical golden sparkles drifting around the flying boat and open books */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
                  {[
                    { id: 'cs-1', left: '13%', top: '57%', size: 13, dur: '4.1s', delay: '0s', star: true },
                    { id: 'cs-2', left: '61%', top: '24%', size: 11, dur: '4.8s', delay: '-1.5s', star: true },
                    { id: 'cs-3', left: '68%', top: '39%', size: 10, dur: '3.9s', delay: '-2.6s', star: true },
                    { id: 'cs-4', left: '47%', top: '87%', size: 11, dur: '4.5s', delay: '-0.9s', star: true },
                    { id: 'cs-5', left: '30%', top: '78%', size: 6, dur: '5.8s', delay: '-1.8s', star: false },
                    { id: 'cs-6', left: '72%', top: '63%', size: 6, dur: '6.4s', delay: '-3.4s', star: false },
                  ].map((spark) =>
                    spark.star ? (
                      <svg
                        key={spark.id}
                        className="banner-twinkle absolute text-[#ffe27a] drop-shadow-[0_0_5px_rgba(255,216,102,0.85)] warm:text-[#f8c662] dark:text-[#ffea9c]"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        style={{
                          left: spark.left,
                          top: spark.top,
                          width: `${spark.size}px`,
                          height: `${spark.size}px`,
                          '--banner-dur': spark.dur,
                          '--banner-delay': spark.delay,
                        }}
                      >
                        <path d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5Z" />
                      </svg>
                    ) : (
                      <span
                        key={spark.id}
                        className="banner-mote absolute rounded-full bg-[#fff5c2] shadow-[0_0_7px_rgba(255,218,112,0.85)]"
                        style={{
                          left: spark.left,
                          top: spark.top,
                          width: `${spark.size}px`,
                          height: `${spark.size}px`,
                          '--banner-dur': spark.dur,
                          '--banner-delay': spark.delay,
                        }}
                      />
                    ),
                  )}
                </div>
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-[clamp(16px,6cqw,80px)] bg-gradient-to-r from-transparent to-[#e8f5ff] warm:to-[#E7D5B4] dark:to-[#221F1C]"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-col justify-center p-[clamp(12px,3.4cqw,36px)]">
                <h3 className="m-0 font-story text-[clamp(13px,2.8cqw,30px)] font-bold leading-[1.16] text-[#1c355e] my:leading-[1.55] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                  {text.homeCreateBannerTitle}
                </h3>
                <p className="mt-[clamp(4px,1.1cqw,12px)] mb-0 text-[clamp(10px,1.45cqw,15px)] font-semibold leading-[1.38] text-[#456084] my:mt-[clamp(6px,1.4cqw,14px)] my:leading-[1.7] warm:text-[#63523f] dark:text-[#B9AEA0] tablet:leading-relaxed">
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

      {/* Band 5: Story Garden showcase banner */}
      <section
        className="bg-gradient-to-b from-[#eaf8ec] via-[#f1fbf2] to-[#e6f5ec] px-6 py-12 transition-colors duration-500 warm:border-t warm:border-[#C7A66E] warm:bg-none warm:bg-[#E1CE9E] dark:border-t dark:border-[#f5e5c8]/8 dark:bg-none dark:bg-[#1B1E1B] max-compact:px-4 max-compact:py-9"
        aria-labelledby="home-garden-title"
      >
        <div className="mx-auto max-w-[1040px]">
          <ScrollReveal>
            <SectionHeading id="home-garden-title" title={text.homeGardenTitle} />
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <div className="@container mt-6 grid grid-cols-[1fr_1.06fr] items-stretch overflow-hidden rounded-[28px] border-2 border-[#bfe4c7] bg-gradient-to-r from-[#f3fcf5] to-[#dff5e4] shadow-[0_14px_32px_rgba(32,94,54,0.1)] warm:border-[#C6A76E] warm:bg-none warm:bg-[#F2E6CE] warm:shadow-[0_12px_26px_rgba(115,98,78,0.14)] dark:border-[#3A523F] dark:bg-none dark:bg-[#22241F] dark:shadow-[0_14px_32px_rgba(0,0,0,0.42)] max-tablet:rounded-[22px] max-compact:mt-4 max-compact:rounded-[18px]">
              <div className="flex flex-col justify-center p-[clamp(12px,3.4cqw,36px)]">
                <span className="inline-flex w-fit items-center gap-[clamp(4px,0.7cqw,6px)] rounded-full border border-[#b4dfc0] bg-[#e2f7e8] px-[clamp(8px,1.4cqw,12px)] py-[clamp(3px,0.5cqw,5px)] text-[clamp(9px,1.15cqw,11px)] font-extrabold uppercase tracking-[0.06em] text-[#1f6a3c] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:border-[#3D6048] dark:bg-[#24362A] dark:text-[#A9DFBA]">
                  <SproutIcon className="size-[clamp(11px,1.3cqw,14px)] shrink-0" />
                  <span>{text.gardenEyebrow}</span>
                </span>

                <h3 className="mt-[clamp(6px,1.2cqw,12px)] mb-0 font-story text-[clamp(13px,2.8cqw,30px)] font-bold leading-[1.16] text-[#19442e] my:leading-[1.55] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                  {text.homeGardenBannerTitle}
                </h3>

                <p className="mt-[clamp(4px,1.1cqw,12px)] mb-0 text-[clamp(10px,1.45cqw,15px)] font-semibold leading-[1.38] text-[#35614a] my:mt-[clamp(6px,1.4cqw,14px)] my:leading-[1.7] warm:text-[#63523f] dark:text-[#C5B9A8] tablet:leading-relaxed">
                  {text.homeGardenBannerText}
                </p>

                <div className="mt-[clamp(7px,1.6cqw,16px)] flex flex-wrap items-center gap-[clamp(5px,1cqw,8px)]">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#b4dfc0] bg-white/85 px-[clamp(7px,1.3cqw,11px)] py-[clamp(3px,0.55cqw,5px)] text-[clamp(9.5px,1.2cqw,12px)] font-extrabold text-[#1f623a] warm:border-[#95B185] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA]">
                    <SproutIcon className="size-[clamp(11px,1.35cqw,14px)] shrink-0" />
                    <span>
                      {unlockedGardenCount > 0 || completedLearningCount > 0
                        ? text.homeGardenLearningsPill
                            .replace('{count}', String(unlockedGardenCount))
                            .replace('{total}', String(GARDEN_REWARD_PROGRESSION.length))
                        : text.homeGardenStartPill}
                    </span>
                  </span>
                </div>

                <div className="mt-[clamp(8px,2.2cqw,22px)]">
                  <button
                    className="inline-flex min-h-[clamp(28px,4.5cqw,48px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.8cqw,8px)] whitespace-nowrap rounded-full border-0 bg-[#2f8f5b] px-[clamp(11px,2.3cqw,24px)] py-[clamp(5px,1cqw,12px)] text-[clamp(10px,1.35cqw,14px)] font-extrabold leading-none text-white shadow-[0_2px_0_#206941,0_5px_12px_rgba(32,105,65,0.2)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#277b4d] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus tablet:shadow-[0_4px_0_#206941,0_8px_20px_rgba(32,105,65,0.2)] warm:bg-[#3A7D56] warm:shadow-[0_2px_0_#26563B] warm:hover:bg-[#316B49] tablet:warm:shadow-[0_4px_0_#26563B] dark:bg-[#4B9B6C] dark:text-[#0F1B14] dark:shadow-[0_2px_0_#2A6141] dark:hover:bg-[#5CAE7D] tablet:dark:shadow-[0_4px_0_#2A6141]"
                    type="button"
                    onClick={() => onNavigate('garden')}
                  >
                    <SproutIcon className="size-[clamp(11px,1.5cqw,16px)] shrink-0" />
                    <span>{text.homeGardenCta}</span>
                    <ArrowRightIcon className="size-[clamp(11px,1.5cqw,16px)] shrink-0" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('garden')}
                aria-label={text.homeGardenCta}
                className="group relative flex min-h-[clamp(150px,28cqw,280px)] cursor-pointer items-center justify-center overflow-hidden border-0 bg-[#dff5e4] p-0 text-left warm:bg-[#E7D5B4] dark:bg-[#19221C]"
              >
                <div
                  className="pointer-events-none absolute inset-y-0 left-0 z-[45] w-[clamp(14px,5cqw,64px)] bg-gradient-to-r from-[#e2f6e6] to-transparent warm:from-[#F2E6CE] dark:from-[#22241F]"
                  aria-hidden="true"
                />

                {/* Live 2D Layered Learning Garden Preview */}
                <GardenScene2D
                  entries={gardenPreviewRewards}
                  interactive={false}
                  language={language}
                  className="size-full transition-transform duration-300 group-hover:scale-[1.03]"
                  emptyOverlay={
                    <div
                      className="grid size-[clamp(34px,9cqw,56px)] place-items-center rounded-full border-2 border-dashed border-white/85 bg-white/75 font-story text-[clamp(16px,4cqw,26px)] font-extrabold text-[#2f7d4f] shadow-[0_6px_16px_rgba(32,94,54,0.14)] warm:border-[#C6A76E] warm:bg-[#F5EBD6]/88 warm:text-[#5B4631] dark:border-[#6FA684]/70 dark:bg-[#1E2B22]/88 dark:text-[#A9DFBA]"
                      aria-hidden="true"
                    >
                      ?
                    </div>
                  }
                />
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Band 6: Pick Up Where You Left Off (Unfinished built-in stories) */}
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
                const fallbackPages = getStoryPages(story, language).length || 1
                const safeLastPosition = Number.isFinite(Number(record.lastPosition))
                  ? Math.max(0, Math.floor(Number(record.lastPosition)))
                  : 0
                const savedTotalPages = Number.isFinite(Number(record.totalPages)) && Number(record.totalPages) >= 1
                  ? Math.floor(Number(record.totalPages))
                  : fallbackPages
                const totalPages = Math.max(1, savedTotalPages, safeLastPosition + 1)
                const currentPage = Math.min(safeLastPosition + 1, totalPages)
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
                      <div className="relative aspect-[4/3] w-[96px] shrink-0 overflow-hidden rounded-[11px] border border-[#e8dfc9] bg-[#f5efe0] shadow-sm dark:border-[#f5e5c8]/15 max-wide:w-[82px] max-compact:w-[72px] max-compact:rounded-[9px]">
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
                        <h3 className="m-0 truncate font-story text-[16px] font-bold text-[#1c355e] my:py-0.5 my:leading-[1.5] warm:text-[#3E3226] dark:text-[#F7EFE2] max-wide:text-[14px] max-compact:text-[13px]">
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

      {/* Band 6: Read Anywhere, Even Offline! compact mascot band */}
      <section
        className="relative overflow-hidden border-t border-[#d4eaf8] bg-gradient-to-b from-[#e4f5fe] via-[#ebf8fc] to-[#e6f5ee] px-6 py-10 text-center transition-colors duration-500 warm:border-[#C7A66E] warm:bg-none warm:bg-[#E1CE9E] dark:border-[#f5e5c8]/8 dark:bg-none dark:bg-[#1D1A17] max-tablet:py-8 max-compact:px-4 max-compact:py-7"
        aria-labelledby="home-offline-title"
      >
        {/* Subtle ambient sunlit motes (Light/Warm) and warm fireflies (Dark) across the offline band */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          {[
            { id: 'off-1', left: '9%', top: '24%', size: 6, dur: '6.2s', delay: '0s' },
            { id: 'off-2', left: '22%', top: '76%', size: 5, dur: '7.1s', delay: '-2.2s' },
            { id: 'off-3', left: '36%', top: '18%', size: 5, dur: '6.6s', delay: '-4.0s' },
            { id: 'off-4', left: '66%', top: '20%', size: 6, dur: '7.4s', delay: '-1.3s' },
            { id: 'off-5', left: '79%', top: '78%', size: 5, dur: '6.5s', delay: '-3.1s' },
            { id: 'off-6', left: '92%', top: '28%', size: 6, dur: '6.9s', delay: '-4.9s' },
          ].map((mote) => (
            <span
              key={mote.id}
              className="banner-mote absolute rounded-full bg-[#fff7cc] shadow-[0_0_8px_rgba(249,203,73,0.75)] warm:bg-[#fff2c2] dark:bg-[#ffe48c] dark:shadow-[0_0_9px_2px_rgba(234,185,82,0.75)]"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                '--banner-dur': mote.dur,
                '--banner-delay': mote.delay,
              }}
            />
          ))}
        </div>

        <ScrollReveal className="relative z-[1] mx-auto max-w-[1060px]">
          <div className="grid grid-cols-[164px_minmax(0,1fr)_164px] items-center gap-6 max-wide:grid-cols-[138px_minmax(0,1fr)_138px] max-wide:gap-5 max-tablet:grid-cols-[112px_minmax(0,1fr)_112px] max-tablet:gap-4 max-compact:grid-cols-2 max-compact:justify-items-center max-compact:gap-x-3 max-compact:gap-y-4">
            {/* Left cropped animal: Tortoise with tablet */}
            <div className="order-1 justify-self-center max-compact:justify-self-end">
              <div className="relative size-[160px] -rotate-2 overflow-hidden rounded-[24px] border-[3px] border-white bg-[#d8effc] shadow-[0_10px_22px_rgba(24,52,92,0.14)] transition-transform duration-200 hover:rotate-0 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_10px_20px_rgba(115,98,78,0.18)] dark:border-[#EAB952]/35 dark:bg-[#24201C] dark:shadow-[0_12px_24px_rgba(0,0,0,0.42)] max-wide:size-[136px] max-wide:rounded-[20px] max-tablet:size-[112px] max-tablet:rounded-[18px] max-compact:size-[104px]">
                <img
                  className="size-full object-cover select-none dark:brightness-[0.9] dark:contrast-[1.03]"
                  src="/home/offline-tortoise.webp"
                  width={400}
                  height={400}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
                <svg
                  className="banner-twinkle pointer-events-none absolute right-[15%] top-[24%] size-3 text-[#ffe06b] drop-shadow-[0_0_4px_rgba(255,212,92,0.85)]"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                  style={{ '--banner-dur': '4.3s', '--banner-delay': '-0.7s' }}
                >
                  <path d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5Z" />
                </svg>
              </div>
            </div>

            {/* Centered Offline Title, Text & Pills */}
            <div className="order-2 min-w-0 max-compact:order-3 max-compact:col-span-2">
              <h2
                className="m-0 font-story text-[clamp(22px,2.8vw,34px)] font-bold leading-[1.16] tracking-[-0.02em] text-[#1e3d6b] my:leading-[1.55] my:tracking-normal warm:text-[#3E3226] dark:text-[#F7EFE2]"
                id="home-offline-title"
              >
                {text.homeOfflineTitle}
              </h2>
              <p className="mx-auto mt-2.5 mb-0 max-w-[540px] text-[clamp(14.5px,1.6vw,16.5px)] font-semibold leading-[1.6] text-[#3a597c] warm:text-[#63523f] dark:text-[#C5B9A8]">
                {text.homeOfflineText}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#b8dce6] bg-white/92 px-3.5 py-2 text-xs font-extrabold leading-none text-[#1e5c53] shadow-[0_3px_10px_rgba(24,52,92,0.08)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#A4D1B2]">
                  <span className="size-2 shrink-0 rounded-full bg-[#2a9d5c] dark:bg-[#7ED9A1]" aria-hidden="true" />
                  <span>{!isOnline ? text.offlineActiveNow : isInstalled ? text.pwaInstalledBadge : text.homeOfflineDevicePill}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#b8dce6] bg-white/92 px-3.5 py-2 text-xs font-extrabold leading-none text-[#244a7a] shadow-[0_3px_10px_rgba(24,52,92,0.08)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#E4C27A]">
                  <BookOpenIcon className="size-4 shrink-0" />
                  <span>{text.homeOfflineBilingualPill}</span>
                </span>
                {canInstall && (
                  <button
                    type="button"
                    onClick={() => promptInstall()}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-[#2f8f5b] px-4 py-2 text-xs font-extrabold leading-none text-white shadow-[0_3px_0_#206941,0_6px_14px_rgba(32,105,65,0.22)] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#277b4d] active:translate-y-0.5 warm:bg-[#3A7D56] warm:shadow-[0_3px_0_#26563B] warm:hover:bg-[#316B49] dark:bg-[#4B9B6C] dark:text-[#0F1B14] dark:hover:bg-[#5CAE7E]"
                  >
                    <CheckCircleIcon className="size-4 shrink-0" />
                    <span>{text.pwaInstallButton}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right cropped animal: Rabbit reading storybook */}
            <div className="order-3 justify-self-center max-compact:order-2 max-compact:justify-self-start">
              <div className="relative size-[160px] rotate-2 overflow-hidden rounded-[24px] border-[3px] border-white bg-[#d8effc] shadow-[0_10px_22px_rgba(24,52,92,0.14)] transition-transform duration-200 hover:rotate-0 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_10px_20px_rgba(115,98,78,0.18)] dark:border-[#EAB952]/35 dark:bg-[#24201C] dark:shadow-[0_12px_24px_rgba(0,0,0,0.42)] max-wide:size-[136px] max-wide:rounded-[20px] max-tablet:size-[112px] max-tablet:rounded-[18px] max-compact:size-[104px]">
                <img
                  className="size-full object-cover select-none dark:brightness-[0.9] dark:contrast-[1.03]"
                  src="/home/offline-rabbit.webp"
                  width={400}
                  height={400}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                />
                <svg
                  className="banner-twinkle pointer-events-none absolute left-[18%] top-[36%] size-3 text-[#ffe06b] drop-shadow-[0_0_4px_rgba(255,212,92,0.85)]"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                  style={{ '--banner-dur': '4.7s', '--banner-delay': '-2.1s' }}
                >
                  <path d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5Z" />
                </svg>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  )
}
