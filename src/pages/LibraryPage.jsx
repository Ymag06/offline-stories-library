import { useEffect, useMemo, useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import StoryCard from '../components/StoryCard.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import { CloseIcon, SearchIcon } from '../components/Icons.jsx'
import { categories, mainCategories, stories } from '../data/stories.js'
import { suppliedStoryCards, toSuppliedStoryCard } from '../data/suppliedStoryCards.js'

const MAIN_CATEGORY_VISUALS = {
  stories: {
    image: '/home/section-stories.webp',
    idleClasses: 'border-[#f5da88] bg-[#fef2ca]/80 text-[#3f3112] hover:border-[#eab946] hover:bg-[#fef2ca]',
    activeClasses: 'border-[#d69a1f] bg-[#fef2ca] text-[#2c2109] shadow-[0_4px_0_#e4b445,0_10px_20px_rgba(180,126,20,0.16)]',
  },
  'knowledge-corner': {
    image: '/home/section-knowledge.webp',
    idleClasses: 'border-[#b9ddfa] bg-[#ddf0ff]/80 text-[#1c3f6e] hover:border-[#70b8f0] hover:bg-[#ddf0ff]',
    activeClasses: 'border-[#3a86d4] bg-[#ddf0ff] text-[#17355c] shadow-[0_4px_0_#7bb7ec,0_10px_20px_rgba(40,104,176,0.16)]',
  },
  poem: {
    image: '/home/section-poem.webp',
    idleClasses: 'border-[#b7dfbc] bg-[#def2e1]/80 text-[#1f4d35] hover:border-[#78bc82] hover:bg-[#def2e1]',
    activeClasses: 'border-[#4b9e67] bg-[#def2e1] text-[#18402b] shadow-[0_4px_0_#7ec08d,0_10px_20px_rgba(46,125,76,0.16)]',
  },
}

export default function LibraryPage({
  text,
  language,
  initialMainCategory = 'stories',
  initialSearchQuery = '',
  searchFocusNonce = 0,
  onChooseStory,
  favoriteIds,
  onToggleFavorite,
  onBack,
}) {
  const [query, setQuery] = useState(initialSearchQuery)
  const [activeMainCategory, setActiveMainCategory] = useState(initialMainCategory)
  const [activeSubcategory, setActiveSubcategory] = useState('all')
  const searchInputRef = useRef(null)

  useEffect(() => {
    if (!searchFocusNonce) return
    setQuery(initialSearchQuery)
    searchInputRef.current?.focus()
  }, [initialSearchQuery, searchFocusNonce])
  const libraryStories = useMemo(() => [...stories, ...suppliedStoryCards.map(toSuppliedStoryCard)], [])
  const subcategories = categories.filter((category) => category.mainCategoryId === activeMainCategory)
  const selectedMainCategory = mainCategories.find((category) => category.id === activeMainCategory) || mainCategories[0]

  const visibleStories = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase(language === 'my' ? 'my' : 'en')
    return libraryStories.filter((story) => {
      const category = categories.find((item) => item.id === story.category)
      const searchText = `${story.title[language]} ${story.description[language]}`
        .toLocaleLowerCase(language === 'my' ? 'my' : 'en')
      if (normalizedQuery) return searchText.includes(normalizedQuery)
      const matchesMainCategory = category?.mainCategoryId === activeMainCategory
      const matchesSubcategory = activeSubcategory === 'all' || story.category === activeSubcategory
      return matchesMainCategory && matchesSubcategory
    })
  }, [activeMainCategory, activeSubcategory, language, libraryStories, query])

  const pillBaseClass = 'inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition-colors hover:border-selected-bg hover:bg-selected-bg hover:text-selected-ink max-tablet:min-h-8 max-tablet:px-3 max-tablet:py-1 max-tablet:text-[12px] max-compact:min-h-7 max-compact:gap-1 max-compact:px-2.5 max-compact:py-1 max-compact:text-[11px]'

  return (
    <section className="pt-[11px] max-compact:pt-1">
      {onBack && <BackButton label={text.back} onClick={onBack} className="mb-4 max-compact:mb-2.5" />}
      <div className="mb-6 flex items-start justify-between gap-5 max-tablet:mb-4 max-compact:mb-3 max-compact:flex-col max-compact:gap-2">
        <div>
          <h1 className="m-0 mb-1 font-story text-[clamp(22px,3.2vw,40px)] font-bold leading-[1.15] tracking-[-0.035em] text-green-dark">{text.searchTitle}</h1>
          <p className="m-0 text-[clamp(12px,1.4vw,14px)] text-muted">{text.searchSub}</p>
        </div>
      </div>

      <label className="mb-5 flex h-[52px] w-full max-w-[520px] items-center gap-[11px] rounded-2xl border border-ink/12 bg-card px-[15px] text-[#7b8b82] shadow-[0_3px_10px_rgba(35,51,77,0.05)] transition-[border-color,box-shadow] duration-150 focus-within:border-[#315fce] focus-within:ring-2 focus-within:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#73624E] warm:focus-within:border-[#B3934E] warm:focus-within:ring-[#DBC282]/50 dark:border-line dark:text-muted dark:focus-within:border-[#EAB952] dark:focus-within:ring-[#EAB952]/22 max-tablet:mb-4 max-tablet:h-11 max-tablet:rounded-xl max-tablet:px-3.5 max-compact:mb-3.5 max-compact:h-10 max-compact:gap-2 max-compact:px-3">
        <SearchIcon className="size-5 shrink-0 text-[#5b6f8e] warm:text-[#73624E] dark:text-[#B9AEA0] max-tablet:size-4" />
        <span className="sr-only">{text.searchTitle}</span>
        <input
          ref={searchInputRef}
          className="w-full border-0 bg-transparent text-sm text-ink outline-none focus:outline-none focus-visible:outline-none max-compact:text-xs"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={text.searchPlaceholder}
        />
        {query && (
          <button
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#edf0e9] text-[#495a78] transition-colors hover:bg-[#dfe6f4] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#332E29] dark:text-[#E7DDD0] max-compact:size-6"
            type="button"
            onClick={() => setQuery('')}
            aria-label={text.clearSearch}
          ><CloseIcon className="size-3.5 max-compact:size-3" /></button>
        )}
      </label>

      <section className="mb-6 max-tablet:mb-4 max-compact:mb-3.5" aria-labelledby="main-category-heading">
        <h2 className="mb-3 font-story text-[clamp(15px,2vw,20px)] font-bold text-green-dark max-compact:mb-2" id="main-category-heading">{text.mainCategoriesLabel}</h2>
        <div className="grid grid-cols-3 gap-3 max-tablet:gap-2.5 max-compact:gap-2" role="group" aria-label={text.mainCategoriesLabel}>
          {mainCategories.map((category) => {
            const count = categories.filter((item) => item.mainCategoryId === category.id).length
            const selected = activeMainCategory === category.id
            const visual = MAIN_CATEGORY_VISUALS[category.id] || MAIN_CATEGORY_VISUALS.stories
            return (
              <button
                className={`@container group flex min-w-0 w-full cursor-pointer items-center gap-[clamp(6px,4.5cqw,14px)] rounded-[clamp(14px,6cqw,18px)] border-2 px-[clamp(6px,4.5cqw,16px)] py-[clamp(8px,3.8cqw,14px)] text-left transition-[transform,box-shadow,background,border-color] duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus max-compact:flex-col max-compact:justify-center max-compact:text-center ${selected ? `${visual.activeClasses} warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:text-[#2B2623] warm:shadow-[0_4px_0_#95B185,0_10px_18px_rgba(95,116,80,0.18)] dark:border-[#EAB952] dark:bg-[#332A1C] dark:text-[#F7EFE2] dark:shadow-[0_4px_0_#A87B22,0_10px_22px_rgba(0,0,0,0.42)]` : `${visual.idleClasses} warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:border-[#B3934E] warm:hover:bg-[#E7D5B4] dark:border-[#f5e5c8]/12 dark:bg-[#24201C] dark:text-[#F3ECE1] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2E2924]`}`}
                key={category.id}
                type="button"
                onClick={() => {
                  setActiveMainCategory(category.id)
                  setActiveSubcategory('all')
                }}
                aria-pressed={selected}
              >
                <span className="grid size-[clamp(34px,24cqw,60px)] shrink-0 place-items-center overflow-hidden rounded-[clamp(10px,6cqw,16px)] border-2 border-white/85 bg-white/55 shadow-[0_4px_10px_rgba(24,52,92,0.1)] transition-transform duration-200 group-hover:scale-[1.05] warm:border-[#DBC282] dark:border-[#f5e5c8]/16 dark:bg-[#2E2924]" aria-hidden="true">
                  <img
                    className="size-full object-cover"
                    src={visual.image}
                    alt=""
                    aria-hidden="true"
                  />
                </span>
                <span className="grid min-w-0 gap-[clamp(1px,1cqw,3px)]">
                  <strong className="font-story text-[clamp(11px,7.2cqw,18px)] leading-[1.18]">{category.label[language]}</strong>
                  <span className="text-[clamp(9.5px,5.2cqw,12px)] font-semibold opacity-75">{text.subcategoryCount.replace('{count}', String(count))}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="mb-6 max-tablet:mb-4 max-compact:mb-4" aria-labelledby="subcategory-heading">
        <h2 className="mb-2.5 font-story text-[clamp(14px,1.8vw,18px)] font-bold text-green-dark max-compact:mb-2" id="subcategory-heading">
          {text.subcategoriesFor.replace('{category}', selectedMainCategory.label[language])}
        </h2>
        <div className="flex flex-wrap gap-2 max-tablet:gap-1.5" role="group" aria-label={text.subcategoriesLabel}>
          <button
            className={`${pillBaseClass} ${activeSubcategory === 'all' ? 'border-selected-bg bg-selected-bg text-selected-ink warm:border-[#95B185] dark:border-[#EAB952]' : 'border-ink/12 bg-[rgba(255,254,249,0.55)] text-[#53685d] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#24201C] dark:text-[#DFD5C7]'}`}
            type="button"
            onClick={() => setActiveSubcategory('all')}
            aria-pressed={activeSubcategory === 'all'}
          >
            {text.allInSection}
          </button>
          {subcategories.map((category) => {
            const count = libraryStories.filter((story) => story.category === category.id).length
            const selected = activeSubcategory === category.id
            return (
              <button
                className={`${pillBaseClass} ${selected ? 'border-selected-bg bg-selected-bg text-selected-ink warm:border-[#95B185] dark:border-[#EAB952]' : 'border-ink/12 bg-[rgba(255,254,249,0.55)] text-[#53685d] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#24201C] dark:text-[#DFD5C7]'}`}
                key={category.id}
                type="button"
                onClick={() => setActiveSubcategory(category.id)}
                aria-pressed={selected}
              >
                <span>{category.label[language]}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none max-compact:px-1 max-compact:text-[9px] ${selected ? 'bg-black/15' : 'bg-ink/5 dark:bg-white/10'}`}>{count}</span>
              </button>
            )
          })}
        </div>
      </section>

      {visibleStories.length ? (
        <div className="grid grid-cols-4 gap-4 max-wide:grid-cols-3 max-wide:gap-3.5 max-compact:grid-cols-2 max-compact:gap-2.5">
          {visibleStories.map((story, index) => (
            <ScrollReveal key={story.id} className="h-full" delay={Math.min(index * 70, 350)}>
              <StoryCard
                story={story}
                language={language}
                text={text}
                onChoose={onChooseStory}
                isFavorite={favoriteIds?.has(story.id)}
                onToggleFavorite={onToggleFavorite}
              />
            </ScrollReveal>
          ))}
        </div>
      ) : (
        <div className="grid min-h-[210px] place-content-center justify-items-center rounded-[20px] border border-dashed border-ink/20 px-6 text-center text-muted dark:border-line dark:bg-card max-compact:min-h-[170px] max-compact:px-4">
          <span className="text-[32px] max-compact:text-[26px]" aria-hidden="true">⌕</span>
          <p className="max-w-[380px] text-sm max-compact:text-xs">{query.trim() ? text.noResults : text.emptyCategory}</p>
        </div>
      )}
    </section>
  )
}
