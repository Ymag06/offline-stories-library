import { useEffect, useState } from 'react'
import StoryCard from '../components/StoryCard.jsx'
import ReadingProgressCard from '../components/ReadingProgressCard.jsx'
import HomeHero from '../components/HomeHero.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import { ArrowRightIcon, PauseIcon, PlayIcon } from '../components/Icons.jsx'
import { categories, mainCategories, stories } from '../data/stories.js'
import { suppliedStoryCards, toSuppliedStoryCard } from '../data/suppliedStoryCards.js'
import { getAllReadingProgress } from '../lib/readingProgress.js'

export default function HomePage({ text, language, onNavigate, onChooseStory, onChooseMainCategory }) {
  const [recentStories, setRecentStories] = useState([])
  const [shelfPaused, setShelfPaused] = useState(false)
  const featuredStories = [...stories.filter((story) => story.featured), ...suppliedStoryCards.map(toSuppliedStoryCard)]
  const recommendedCategories = mainCategories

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
          .slice(0, 2)
          .map((record) => ({ record, story: builtInStories.get(record.storyId) }))
        setRecentStories(recent)
      })
      .catch(() => { if (active) setRecentStories([]) })
    return () => { active = false }
  }, [])

  return (
    <>
      <HomeHero text={text} onExplore={() => onNavigate('library')} onWrite={() => onNavigate('myStories')} />
      <div className="relative z-[1] mx-auto -mt-2 max-w-[1180px] rounded-t-[32px] bg-[#fff9e9] px-8 pt-8 pb-10 shadow-[0_-10px_35px_rgba(42,85,134,0.12)] warm:border-x warm:border-t warm:border-[#D9BC83] warm:bg-[#F0DFAE] warm:shadow-[0_-8px_28px_rgba(133,116,95,0.14)] dark:bg-card max-tablet:px-5 max-compact:rounded-t-[24px] max-compact:px-4 max-compact:pt-6">
        <ScrollReveal as="section" className="mb-8" aria-labelledby="category-title">
          <div className="mb-4 flex items-end justify-between gap-4 max-compact:items-start max-compact:flex-col">
            <div>
              <h2 className="m-0 font-story text-[25px] font-bold text-[#263e65] warm:text-[#3E3226] dark:text-green-dark" id="category-title">{text.recommendedCategories}</h2>
              <p className="mt-1 mb-0 text-sm text-[#68758a] warm:text-[#85745F] dark:text-muted">{text.recommendedCategoriesText}</p>
            </div>
            <button className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-3.5 text-sm font-extrabold text-[#315fce] transition-colors hover:bg-[#e8efff] warm:text-[#3E3226] warm:hover:bg-[#FFF8E9] dark:text-green-dark" type="button" onClick={() => onNavigate('library')}>
              {text.seeAll}<ArrowRightIcon className="size-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3 max-tablet:grid-cols-2 max-compact:grid-cols-1">
            {recommendedCategories.map((category, index) => {
              const colors = ['bg-[#dcecff]', 'bg-[#dbf1d6]', 'bg-[#ffe1d5]']
              const subcategoryCount = categories.filter((item) => item.mainCategoryId === category.id).length
              return (
                <button
                  className={`flex min-h-[104px] cursor-pointer items-center gap-4 rounded-[20px] border-2 border-white px-5 py-4 text-left text-[#17233b] shadow-[0_4px_0_rgba(61,75,97,0.1)] transition-transform hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:shadow-[0_4px_0_rgba(133,116,95,0.16)] dark:border-line ${colors[index % colors.length]}`}
                  key={category.id}
                  type="button"
                  onClick={() => onChooseMainCategory(category.id)}
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/75 text-[25px] warm:bg-[#F5E6C8]" aria-hidden="true">{category.icon}</span>
                  <span className="grid gap-1">
                    <strong className="font-story text-[19px] leading-[1.25]">{category.label[language]}</strong>
                    <span className="text-xs font-semibold opacity-75 warm:text-[#85745F] warm:opacity-100">{text.subcategoryCount.replace('{count}', String(subcategoryCount))}</span>
                  </span>
                  <span className="ml-auto text-lg font-bold opacity-60 warm:text-[#85745F]" aria-hidden="true">→</span>
                </button>
              )
            })}
          </div>
        </ScrollReveal>

        {recentStories.length > 0 && (
          <ScrollReveal as="section" className="mb-9 border-t-2 border-dashed border-[#dfd7c3] pt-7 warm:border-[#D9BC83] dark:border-line" aria-labelledby="recent-stories-title">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="m-0 font-story text-[25px] font-bold text-[#263e65] warm:text-[#3E3226] dark:text-green-dark" id="recent-stories-title">{text.recentlyOpened}</h2>
              <button className="min-h-11 cursor-pointer rounded-full border-0 bg-transparent px-3.5 text-sm font-bold text-[#315fce] hover:bg-[#e8efff] warm:text-[#3E3226] warm:hover:bg-[#FFF8E9] dark:text-green-dark" type="button" onClick={() => onNavigate('progress')}>{text.progress}</button>
            </div>
            <div className="grid gap-3">
              {recentStories.map(({ record, story }, index) => (
                <ScrollReveal key={record.storyId} pop delay={index * 120}>
                  <ReadingProgressCard story={story} record={record} language={language} text={text} onContinue={onChooseStory} />
                </ScrollReveal>
              ))}
            </div>
          </ScrollReveal>
        )}

        <ScrollReveal as="section" className="border-t-2 border-dashed border-[#dfd7c3] pt-7 warm:border-[#D9BC83] dark:border-line" id="featured-stories" aria-labelledby="featured-title">
          <div className="mb-4 flex items-end justify-between gap-4 max-compact:items-start max-compact:flex-col">
            <div>
              <h2 className="m-0 font-story text-[25px] font-bold text-[#263e65] warm:text-[#3E3226] dark:text-green-dark" id="featured-title">{text.featured}</h2>
              <p className="mt-1 mb-0 text-sm text-[#68758a] warm:text-[#85745F] dark:text-muted">{text.featuredSub}</p>
            </div>
            <div className="flex items-center gap-2 max-compact:w-full max-compact:justify-between">
              <button className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#d6e0f0] bg-white px-4 text-sm font-bold text-[#315fce] shadow-[0_3px_0_rgba(38,65,120,0.1)] transition-[transform,background,box-shadow] hover:-translate-y-px hover:bg-[#eef4ff] active:translate-y-px active:shadow-none warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:shadow-[0_3px_0_rgba(133,116,95,0.16)] warm:hover:bg-[#E8D39A] dark:border-line dark:bg-card dark:text-green-dark" type="button" onClick={() => setShelfPaused((paused) => !paused)} aria-pressed={shelfPaused}>
                {shelfPaused ? <PlayIcon className="size-4" /> : <PauseIcon className="size-4" />}
                <span>{shelfPaused ? text.playStories : text.pauseStories}</span>
              </button>
              <button className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-3.5 text-sm font-extrabold text-[#315fce] transition-colors hover:bg-[#e8efff] warm:text-[#3E3226] warm:hover:bg-[#FFF8E9] dark:text-green-dark" type="button" onClick={() => onNavigate('library')}>
              {text.seeAll}<ArrowRightIcon className="size-4" />
            </button>
            </div>
          </div>
          <div className="overflow-hidden" aria-label={text.featured}>
            <div className={`flex w-max animate-[story-shelf-scroll_42s_linear_infinite] ${shelfPaused ? '[animation-play-state:paused]' : '[animation-play-state:running]'} hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] motion-reduce:animate-none`}>
              {[0, 1].map((copy) => (
                <div className="flex w-max gap-4 pr-4 max-compact:gap-3 max-compact:pr-3" key={copy}>
                  {featuredStories.map((story) => <StoryCard key={`${copy}-${story.id}`} className="w-[min(22vw,245px)] shrink-0 max-wide:w-[min(30vw,240px)] max-tablet:w-[min(42vw,230px)] max-compact:w-[min(58vw,220px)]" story={story} language={language} text={text} onChoose={onChooseStory} />)}
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </>
  )
}
