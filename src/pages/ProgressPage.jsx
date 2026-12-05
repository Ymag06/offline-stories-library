import { useEffect, useMemo, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import CompanionBanner from '../components/CompanionBanner.jsx'
import EmptyPage from '../components/EmptyPage.jsx'
import PageLoader from '../components/PageLoader.jsx'
import { ClockBookIcon, HeartIcon } from '../components/Icons.jsx'
import ReadingProgressCard from '../components/ReadingProgressCard.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import StoryCard from '../components/StoryCard.jsx'
import { stories } from '../data/stories.js'
import { readableSuppliedStories, suppliedLibraryStories } from '../data/suppliedPoemContent.js'
import { getAllReadingProgress, PROGRESS_UPDATED_EVENT } from '../lib/readingProgress.js'
import { getAllUserStories, USER_STORIES_UPDATED_EVENT } from '../lib/userStories.js'

export default function ProgressPage({
  text,
  language,
  activeTab: controlledTab,
  onTabChange,
  onContinueStory,
  onExplore,
  favoriteEntries = [],
  favoriteIds,
  onToggleFavorite,
  onBack,
}) {
  const [localTab, setLocalTab] = useState('continue')
  const activeTab = controlledTab !== undefined ? controlledTab : localTab
  const setActiveTab = (nextTab) => {
    if (controlledTab === undefined) setLocalTab(nextTab)
    onTabChange?.(nextTab)
  }
  const [records, setRecords] = useState([])
  const [userStories, setUserStories] = useState([])
  const [status, setStatus] = useState('loading')

  const allLibraryStories = useMemo(
    () => [...stories, ...suppliedLibraryStories],
    [],
  )

  useEffect(() => {
    let active = true

    const loadShelfData = () => {
      Promise.all([getAllReadingProgress(), getAllUserStories()])
        .then(([items, writtenStories]) => {
          if (!active) return
          setUserStories(writtenStories)
          const knownStories = new Map([...stories, ...readableSuppliedStories, ...writtenStories].map((story) => [story.id, story]))
          setRecords(items
            .map((record) => ({ record, story: knownStories.get(record.storyId) }))
            .filter((item) => item.story)
            .sort((first, second) => new Date(second.record.lastOpenedAt) - new Date(first.record.lastOpenedAt)))
          setStatus('ready')
        })
        .catch(() => {
          if (active) setStatus('error')
        })
    }

    loadShelfData()
    window.addEventListener(PROGRESS_UPDATED_EVENT, loadShelfData)
    window.addEventListener(USER_STORIES_UPDATED_EVENT, loadShelfData)
    return () => {
      active = false
      window.removeEventListener(PROGRESS_UPDATED_EVENT, loadShelfData)
      window.removeEventListener(USER_STORIES_UPDATED_EVENT, loadShelfData)
    }
  }, [])

  const favoriteStories = useMemo(() => {
    const knownStories = new Map([...allLibraryStories, ...userStories].map((story) => [story.id, story]))
    return favoriteEntries
      .map((entry) => knownStories.get(entry.storyId))
      .filter(Boolean)
  }, [allLibraryStories, favoriteEntries, userStories])

  const completedReadingCount = useMemo(
    () => records.filter(({ record }) => record.completed).length,
    [records],
  )
  const unfinishedReadingCount = records.length - completedReadingCount

  const progressCompanion = useMemo(() => {
    if (activeTab === 'favorites') {
      if (favoriteStories.length === 0) return null
      return {
        pose: 'celebrating',
        tone: 'warm',
        message: text.companionProgressFavorites.replace('{count}', String(favoriteStories.length)),
      }
    }
    if (records.length === 0) return null
    if (completedReadingCount > 0 && unfinishedReadingCount === 0) {
      return {
        pose: 'celebrating',
        tone: 'celebrate',
        message: text.companionProgressCompleted.replace('{completed}', String(completedReadingCount)),
      }
    }
    return {
      pose: 'encouraging',
      tone: 'warm',
      message: text.companionProgressContinue.replace('{count}', String(records.length)),
    }
  }, [activeTab, completedReadingCount, favoriteStories.length, records.length, text, unfinishedReadingCount])

  const tabClasses = (selected) =>
    `inline-flex min-h-[clamp(36px,5.6vw,48px)] cursor-pointer items-center justify-center gap-[clamp(5px,1vw,8px)] whitespace-nowrap rounded-[clamp(12px,2vw,16px)] border-2 px-[clamp(10px,2.2vw,20px)] py-[clamp(6px,1.2vw,10px)] text-[clamp(11.5px,1.8vw,14px)] font-extrabold transition-[transform,background,border-color,color,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${
      selected
        ? 'border-[#315fce] bg-[#315fce] text-white shadow-[0_3px_0_#224499] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] dark:border-[#EAB952] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22]'
        : 'border-[#d6e0f0] bg-white text-[#354c73] hover:border-[#315fce]/45 hover:bg-[#f4f8ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#24201C] dark:text-[#E5DAC9] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2E2924]'
    }`

  const countClasses = (selected) =>
    `inline-flex min-w-[clamp(20px,3vw,24px)] items-center justify-center rounded-full px-[clamp(6px,1vw,8px)] py-0.5 text-[clamp(10.5px,1.5vw,12px)] font-extrabold leading-none ${
      selected
        ? 'bg-white/22 text-white warm:bg-[#3E3226]/14 warm:text-[#3E3226] dark:bg-[#1D1710]/16 dark:text-[#1D1710]'
        : 'bg-[#edf2fa] text-[#475d7c] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#332E28] dark:text-[#D9CEBE]'
    }`

  return (
    <section className="pt-2">
      {onBack && <BackButton label={text.back} onClick={onBack} className="mb-4" />}

      <div className="mb-5 flex flex-wrap items-end justify-between gap-[clamp(10px,2vw,16px)]">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#577065] warm:text-[#73624E] dark:text-[#EAB952]">
            {text.brand}
          </span>
          <h1 className="mt-[6px] mb-1 font-story text-[clamp(26px,3.2vw,38px)] font-semibold leading-[1.2] tracking-[-0.035em] text-green-dark my:mb-2 my:leading-[1.58] my:tracking-normal">
            {text.progressTitle}
          </h1>
          <p className="m-0 text-[clamp(13.5px,1.6vw,15.5px)] text-muted my:leading-[1.75]">{text.progressText}</p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-[clamp(6px,1.3vw,10px)]"
          role="tablist"
          aria-label={text.shelfTabsLabel}
        >
          <button
            className={tabClasses(activeTab === 'continue')}
            type="button"
            role="tab"
            aria-selected={activeTab === 'continue'}
            onClick={() => setActiveTab('continue')}
          >
            <ClockBookIcon className="size-[clamp(14px,2vw,18px)] shrink-0" />
            <span className="truncate">{text.shelfContinueTab}</span>
            <span className={countClasses(activeTab === 'continue')}>{records.length}</span>
          </button>

          <button
            className={tabClasses(activeTab === 'favorites')}
            type="button"
            role="tab"
            aria-selected={activeTab === 'favorites'}
            onClick={() => setActiveTab('favorites')}
          >
            <HeartIcon className="size-[clamp(14px,2vw,18px)] shrink-0" filled={activeTab === 'favorites'} />
            <span className="truncate">{text.shelfFavoritesTab}</span>
            <span className={countClasses(activeTab === 'favorites')}>{favoriteStories.length}</span>
          </button>
        </div>
      </div>

      {status === 'ready' && progressCompanion && (
        <CompanionBanner
          pose={progressCompanion.pose}
          name={text.companionName}
          message={progressCompanion.message}
          tone={progressCompanion.tone}
          compact
          className="mb-5"
        />
      )}

      {status === 'loading' ? (
        <PageLoader label={text.progressLoading} compact />
      ) : activeTab === 'continue' ? (
        status === 'error' ? (
          <EmptyPage
            icon={<ClockBookIcon className="size-7" />}
            brand={text.brand}
            title={text.continueEmptyTitle}
            body={text.progressStorageError}
            note={text.startReading}
          />
        ) : records.length === 0 ? (
          <EmptyPage
            icon={<ClockBookIcon className="size-7" />}
            mascotPose="searching"
            brand={text.brand}
            title={text.continueEmptyTitle}
            body={text.continueEmptyText}
            note={text.startReading}
            actionLabel={text.explore}
            onAction={onExplore}
          />
        ) : (
          <div className="grid gap-[13px]">
            {records.map(({ record, story }, index) => (
              <ScrollReveal key={record.storyId} pop delay={Math.min(index * 120, 360)}>
                <ReadingProgressCard
                  story={story}
                  record={record}
                  language={language}
                  text={text}
                  onContinue={onContinueStory}
                />
              </ScrollReveal>
            ))}
          </div>
        )
      ) : favoriteStories.length === 0 ? (
        <EmptyPage
          icon={<HeartIcon className="size-7" filled />}
          mascotPose="searching"
          brand={text.brand}
          title={text.favoritesEmptyTitle}
          body={text.favoritesEmptyText}
          note={text.favoritesEmptyNote}
          actionLabel={text.explore}
          onAction={onExplore}
        />
      ) : (
        <div className="grid grid-cols-4 gap-4 max-wide:grid-cols-3 max-tablet:grid-cols-2 max-compact:gap-3">
          {favoriteStories.map((story, index) => (
            <ScrollReveal key={story.id} className="h-full" delay={Math.min(index * 70, 350)}>
              <StoryCard
                story={story}
                language={language}
                text={text}
                onChoose={onContinueStory}
                isFavorite={favoriteIds ? favoriteIds.has(story.id) : true}
                onToggleFavorite={onToggleFavorite}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </section>
  )
}
