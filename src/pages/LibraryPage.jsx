import { useEffect, useMemo, useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import FoxMascot from '../components/FoxMascot.jsx'
import StoryCard from '../components/StoryCard.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import {
  BookOpenIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  CloseIcon,
  HeadphonesIcon,
  SearchIcon,
  SortIcon,
  SparklesIcon,
  StarIcon,
} from '../components/Icons.jsx'
import { categories, mainCategories, stories } from '../data/stories.js'
import { suppliedStoryCards, toSuppliedStoryCard } from '../data/suppliedStoryCards.js'
import { suppliedPoemContentByTitle } from '../data/suppliedPoemContent.js'
import { getStoryTitle } from '../lib/storyContent.js'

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
  activeMainCategory: controlledMainCategory,
  onMainCategoryChange,
  activeSubcategory: controlledSubcategory,
  onSubcategoryChange,
  searchQuery: controlledSearchQuery,
  onSearchQueryChange,
  sortOrder: controlledSortOrder,
  onSortOrderChange,
  readableOnly: controlledReadableOnly,
  onReadableOnlyChange,
  audioOnly: controlledAudioOnly,
  onAudioOnlyChange,
  searchFocusNonce = 0,
  onChooseStory,
  favoriteIds,
  onToggleFavorite,
  onBack,
}) {
  const [localQuery, setLocalQuery] = useState(initialSearchQuery)
  const [localMainCategory, setLocalMainCategory] = useState(initialMainCategory)
  const [localSubcategory, setLocalSubcategory] = useState('all')
  const [localSortOrder, setLocalSortOrder] = useState('default')
  const [sortMenuOpen, setSortMenuOpen] = useState(false)
  const [localReadableOnly, setLocalReadableOnly] = useState(false)
  const [localAudioOnly, setLocalAudioOnly] = useState(false)
  const query = controlledSearchQuery !== undefined ? controlledSearchQuery : localQuery
  const activeMainCategory = controlledMainCategory !== undefined ? controlledMainCategory : localMainCategory
  const activeSubcategory = controlledSubcategory !== undefined ? controlledSubcategory : localSubcategory
  const sortOrder = controlledSortOrder !== undefined ? controlledSortOrder : localSortOrder
  const readableOnly = controlledReadableOnly !== undefined ? controlledReadableOnly : localReadableOnly
  const audioOnly = controlledAudioOnly !== undefined ? controlledAudioOnly : localAudioOnly

  const setQuery = (nextValue) => {
    const resolved = typeof nextValue === 'function' ? nextValue(query) : nextValue
    if (controlledSearchQuery === undefined) setLocalQuery(resolved)
    onSearchQueryChange?.(resolved)
  }
  const setActiveMainCategory = (nextValue) => {
    const resolved = typeof nextValue === 'function' ? nextValue(activeMainCategory) : nextValue
    if (controlledMainCategory === undefined) setLocalMainCategory(resolved)
    onMainCategoryChange?.(resolved)
  }
  const setActiveSubcategory = (nextValue) => {
    const resolved = typeof nextValue === 'function' ? nextValue(activeSubcategory) : nextValue
    if (controlledSubcategory === undefined) setLocalSubcategory(resolved)
    onSubcategoryChange?.(resolved)
  }
  const setSortOrder = (nextValue) => {
    const resolved = typeof nextValue === 'function' ? nextValue(sortOrder) : nextValue
    if (controlledSortOrder === undefined) setLocalSortOrder(resolved)
    onSortOrderChange?.(resolved)
  }
  const setReadableOnly = (nextValue) => {
    const resolved = typeof nextValue === 'function' ? nextValue(readableOnly) : nextValue
    if (controlledReadableOnly === undefined) setLocalReadableOnly(resolved)
    onReadableOnlyChange?.(resolved)
  }
  const setAudioOnly = (nextValue) => {
    const resolved = typeof nextValue === 'function' ? nextValue(audioOnly) : nextValue
    if (controlledAudioOnly === undefined) setLocalAudioOnly(resolved)
    onAudioOnlyChange?.(resolved)
  }
  const searchInputRef = useRef(null)
  const sortMenuRef = useRef(null)
  const sortTriggerRef = useRef(null)
  const sortOptionRefs = useRef([])

  useEffect(() => {
    if (!searchFocusNonce) return
    if (controlledSearchQuery === undefined) {
      setLocalQuery(initialSearchQuery)
    }
    searchInputRef.current?.focus()
  }, [controlledSearchQuery, initialSearchQuery, searchFocusNonce])

  useEffect(() => {
    if (!sortMenuOpen) return undefined
    const handlePointerDown = (event) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target)) {
        setSortMenuOpen(false)
      }
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSortMenuOpen(false)
        sortTriggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [sortMenuOpen])
  const libraryStories = useMemo(
    () => [
      ...stories,
      ...suppliedStoryCards.map((item, index) =>
        toSuppliedStoryCard(
          { ...item, ...suppliedPoemContentByTitle[item.titleEn] },
          index,
        ),
      ),
    ],
    [],
  )
  const subcategories = categories.filter((category) => category.mainCategoryId === activeMainCategory)
  const effectiveSubcategory =
    activeSubcategory === 'all' || subcategories.some((category) => category.id === activeSubcategory)
      ? activeSubcategory
      : 'all'
  const selectedMainCategory = mainCategories.find((category) => category.id === activeMainCategory) || mainCategories[0]

  const visibleStories = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase(language === 'my' ? 'my' : 'en')
    const filtered = libraryStories.filter((story) => {
      if (readableOnly && story.canRead === false) return false
      if (audioOnly && (story.audioEnabled === false || !story.audioFiles?.[language])) return false
      const category = categories.find((item) => item.id === story.category)
      const searchText = `${story.title[language]} ${story.description[language]}`
        .toLocaleLowerCase(language === 'my' ? 'my' : 'en')
      if (normalizedQuery) return searchText.includes(normalizedQuery)
      const matchesMainCategory = category?.mainCategoryId === activeMainCategory
      const matchesSubcategory = effectiveSubcategory === 'all' || story.category === effectiveSubcategory
      return matchesMainCategory && matchesSubcategory
    })

    if (sortOrder === 'default') return filtered

    if (sortOrder === 'popular') {
      return [...filtered].sort((first, second) => {
        const firstRank = Number.isFinite(first.popularityRank) ? first.popularityRank : Number.MAX_SAFE_INTEGER
        const secondRank = Number.isFinite(second.popularityRank) ? second.popularityRank : Number.MAX_SAFE_INTEGER
        return firstRank - secondRank
      })
    }

    if (sortOrder === 'recent') {
      return [...filtered].sort((first, second) => {
        const firstOrder = Number.isFinite(first.addedOrder) ? first.addedOrder : 0
        const secondOrder = Number.isFinite(second.addedOrder) ? second.addedOrder : 0
        return secondOrder - firstOrder
      })
    }

    const locale = language === 'my' ? 'my' : 'en'
    const collator = typeof Intl !== 'undefined' && Intl.Collator
      ? new Intl.Collator(locale, { sensitivity: 'base', numeric: true })
      : null
    const direction = sortOrder === 'za' ? -1 : 1
    return [...filtered].sort((first, second) => {
      const firstTitle = getStoryTitle(first, language)
      const secondTitle = getStoryTitle(second, language)
      const comparison = collator
        ? collator.compare(firstTitle, secondTitle)
        : firstTitle.localeCompare(secondTitle, locale)
      return comparison * direction
    })
  }, [activeMainCategory, audioOnly, effectiveSubcategory, language, libraryStories, query, readableOnly, sortOrder])

  const hasActiveFilters = Boolean(query.trim()) || readableOnly || audioOnly || sortOrder !== 'default'
  const countLabel = visibleStories.length === 1
    ? text.libraryShowingOne
    : text.libraryShowingMany.replace('{count}', String(visibleStories.length))
  const sortOptions = [
    { id: 'default', label: text.sortDefault, Icon: SortIcon },
    { id: 'popular', label: text.sortPopular, Icon: StarIcon },
    { id: 'recent', label: text.sortRecent, Icon: SparklesIcon },
    { id: 'az', label: text.sortAZ, Icon: SortIcon },
    { id: 'za', label: text.sortZA, Icon: SortIcon },
  ]
  const activeSortOption = sortOptions.find((option) => option.id === sortOrder) || sortOptions[0]
  const ActiveSortIcon = activeSortOption.Icon
  const selectSortOption = (optionId) => {
    setSortOrder(optionId)
    setSortMenuOpen(false)
    sortTriggerRef.current?.focus()
  }
  const handleSortMenuKeyDown = (event, index) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      sortOptionRefs.current[(index + 1) % sortOptions.length]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      sortOptionRefs.current[(index - 1 + sortOptions.length) % sortOptions.length]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      sortOptionRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      sortOptionRefs.current[sortOptions.length - 1]?.focus()
    }
  }
  const resetFilters = () => {
    setQuery('')
    setReadableOnly(false)
    setAudioOnly(false)
    setSortOrder('default')
    setSortMenuOpen(false)
  }

  const pillBaseClass = 'inline-flex min-h-[clamp(30px,4.5vw,40px)] cursor-pointer items-center gap-[clamp(4px,0.8vw,6px)] whitespace-nowrap rounded-full border px-[clamp(10px,1.8vw,14px)] py-[clamp(4px,0.8vw,6px)] text-[clamp(11px,1.6vw,13px)] font-bold transition-colors hover:border-selected-bg hover:bg-selected-bg hover:text-selected-ink'

  return (
    <section className="pt-[11px] max-compact:pt-1">
      {onBack && <BackButton label={text.back} onClick={onBack} className="mb-4 max-compact:mb-2.5" />}
      <div className="mb-6 flex items-center gap-4 max-tablet:mb-4 max-compact:mb-3 max-compact:gap-3">
        <FoxMascot pose="reading" className="size-20 max-compact:size-14" loading="eager" />
        <div className="min-w-0">
          <h1 className="m-0 mb-1 font-story text-[clamp(24px,3.4vw,42px)] font-bold leading-[1.15] tracking-[-0.035em] text-green-dark my:mb-2.5 my:leading-[1.58] my:tracking-normal">{text.searchTitle}</h1>
          <p className="m-0 text-[clamp(13.5px,1.6vw,15.5px)] text-muted my:leading-[1.75]">{text.searchSub}</p>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-[clamp(6px,1.2vw,10px)] max-tablet:mb-4 max-compact:mb-3.5">
        <label className="flex h-[clamp(36px,5.2vw,46px)] min-w-[min(100%,210px)] flex-1 max-w-[440px] items-center gap-[clamp(6px,1.2vw,11px)] rounded-[clamp(12px,2vw,16px)] border border-ink/12 bg-card px-[clamp(10px,1.8vw,15px)] text-[#7b8b82] shadow-[0_3px_10px_rgba(35,51,77,0.05)] transition-[border-color,box-shadow] duration-150 focus-within:border-[#315fce] focus-within:ring-2 focus-within:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#73624E] warm:focus-within:border-[#B3934E] warm:focus-within:ring-[#DBC282]/50 dark:border-line dark:text-muted dark:focus-within:border-[#EAB952] dark:focus-within:ring-[#EAB952]/22 max-compact:basis-full max-compact:max-w-none">
          <SearchIcon className="size-[clamp(14px,2vw,20px)] shrink-0 text-[#5b6f8e] warm:text-[#73624E] dark:text-[#B9AEA0]" />
          <span className="sr-only">{text.searchTitle}</span>
          <input
            ref={searchInputRef}
            className="w-full min-w-0 border-0 bg-transparent text-[clamp(11.5px,1.7vw,14px)] text-ink outline-none focus:outline-none focus-visible:outline-none"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.searchPlaceholder}
          />
          {query && (
            <button
              className="grid size-[clamp(22px,3.4vw,28px)] shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#edf0e9] text-[#495a78] transition-colors hover:bg-[#dfe6f4] warm:bg-[#DFCA9E] warm:text-[#3E3226] warm:hover:bg-[#D1B784] dark:bg-[#332E29] dark:text-[#E7DDD0] dark:hover:bg-[#433C34]"
              type="button"
              onClick={() => setQuery('')}
              aria-label={text.clearSearch}
            ><CloseIcon className="size-[clamp(11px,1.6vw,14px)]" /></button>
          )}
        </label>

        <div className="relative shrink-0" ref={sortMenuRef}>
          <button
            ref={sortTriggerRef}
            type="button"
            aria-label={`${text.sortLabel}: ${activeSortOption.label}`}
            aria-haspopup="listbox"
            aria-expanded={sortMenuOpen}
            onClick={() => setSortMenuOpen((current) => !current)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                setSortMenuOpen(true)
                const activeIndex = Math.max(0, sortOptions.findIndex((option) => option.id === sortOrder))
                window.requestAnimationFrame(() => {
                  sortOptionRefs.current[activeIndex]?.focus()
                })
              }
            }}
            className={`inline-flex min-h-[clamp(34px,5.2vw,44px)] shrink-0 cursor-pointer items-center gap-[clamp(4px,0.9vw,6px)] whitespace-nowrap rounded-[clamp(12px,2vw,16px)] border px-[clamp(8px,1.6vw,14px)] py-[clamp(4px,0.9vw,8px)] text-[clamp(10.5px,1.5vw,12px)] font-extrabold transition-[transform,background,border-color,color,box-shadow] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
              sortOrder !== 'default'
                ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_2px_0_rgba(49,95,206,0.2)] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:text-[#2B2623] warm:shadow-[0_2px_0_#95B185] dark:border-[#EAB952] dark:bg-[#332A1C] dark:text-[#F6D78F] dark:shadow-[0_2px_0_#A87B22]'
                : 'border-ink/12 bg-card text-[#475d7c] hover:border-[#315fce]/40 hover:bg-[#f4f8ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#24201C] dark:text-[#DFD5C7] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2E2924]'
            }`}
          >
            <ActiveSortIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
            <span>{sortOrder === 'default' ? text.sortLabel : activeSortOption.label}</span>
            <ChevronDownIcon className={`size-[clamp(12px,1.7vw,15px)] shrink-0 transition-transform duration-150 ${sortMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {sortMenuOpen && (
            <div
              role="listbox"
              aria-label={text.sortLabel}
              className="absolute top-[calc(100%+6px)] left-0 z-30 min-w-[196px] rounded-2xl border border-[#d6e0f0] bg-white p-1.5 shadow-[0_14px_30px_rgba(35,51,77,0.14)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_14px_28px_rgba(92,70,35,0.18)] dark:border-line dark:bg-[#24201C] dark:shadow-[0_16px_32px_rgba(0,0,0,0.48)]"
            >
              {sortOptions.map((option, index) => {
                const selected = sortOrder === option.id
                const OptionIcon = option.Icon
                return (
                  <button
                    key={option.id}
                    ref={(node) => { sortOptionRefs.current[index] = node }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => selectSortOption(option.id)}
                    onKeyDown={(event) => handleSortMenuKeyDown(event, index)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border-0 px-3 py-2 text-left text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus my:leading-[1.55] ${
                      selected
                        ? 'bg-[#e6eeff] text-[#22459c] warm:bg-[#C6D8B9] warm:text-[#2B2623] dark:bg-[#332A1C] dark:text-[#F6D78F]'
                        : 'bg-transparent text-[#384d6c] hover:bg-[#f3f7fc] hover:text-[#1d345c] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:text-[#DFD5C7] dark:hover:bg-[#302A24] dark:hover:text-[#F7EFE2]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <OptionIcon className="size-4 shrink-0 opacity-85" />
                      <span>{option.label}</span>
                    </span>
                    {selected && <CheckCircleIcon className="size-4 shrink-0" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-pressed={readableOnly}
          onClick={() => setReadableOnly((current) => !current)}
          className={`inline-flex min-h-[clamp(34px,5.2vw,44px)] shrink-0 cursor-pointer items-center gap-[clamp(4px,0.9vw,6px)] whitespace-nowrap rounded-[clamp(12px,2vw,16px)] border px-[clamp(8px,1.6vw,14px)] py-[clamp(4px,0.9vw,8px)] text-[clamp(10.5px,1.5vw,12px)] font-extrabold transition-[transform,background,border-color,color,box-shadow] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
            readableOnly
              ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_2px_0_rgba(49,95,206,0.2)] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:text-[#2B2623] warm:shadow-[0_2px_0_#95B185] dark:border-[#EAB952] dark:bg-[#332A1C] dark:text-[#F6D78F] dark:shadow-[0_2px_0_#A87B22]'
              : 'border-ink/12 bg-card text-[#475d7c] hover:border-[#315fce]/40 hover:bg-[#f4f8ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#24201C] dark:text-[#DFD5C7] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2E2924]'
          }`}
        >
          <BookOpenIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
          <span>{text.filterReadableOnly}</span>
        </button>

        <button
          type="button"
          aria-pressed={audioOnly}
          onClick={() => setAudioOnly((current) => !current)}
          className={`inline-flex min-h-[clamp(34px,5.2vw,44px)] shrink-0 cursor-pointer items-center gap-[clamp(4px,0.9vw,6px)] whitespace-nowrap rounded-[clamp(12px,2vw,16px)] border px-[clamp(8px,1.6vw,14px)] py-[clamp(4px,0.9vw,8px)] text-[clamp(10.5px,1.5vw,12px)] font-extrabold transition-[transform,background,border-color,color,box-shadow] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
            audioOnly
              ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_2px_0_rgba(49,95,206,0.2)] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:text-[#2B2623] warm:shadow-[0_2px_0_#95B185] dark:border-[#EAB952] dark:bg-[#332A1C] dark:text-[#F6D78F] dark:shadow-[0_2px_0_#A87B22]'
              : 'border-ink/12 bg-card text-[#475d7c] hover:border-[#315fce]/40 hover:bg-[#f4f8ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#24201C] dark:text-[#DFD5C7] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2E2924]'
          }`}
        >
          <HeadphonesIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
          <span>{text.filterAudioOnly}</span>
        </button>

        <span
          className="ml-auto inline-flex min-h-[clamp(28px,4.4vw,32px)] shrink-0 items-center whitespace-nowrap rounded-full bg-[#edf2fa] px-[clamp(8px,1.6vw,12px)] py-1 text-[clamp(10.5px,1.5vw,12px)] font-extrabold text-[#475d7c] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#2B2723] dark:text-[#D9CEBE]"
          role="status"
          aria-live="polite"
        >
          {countLabel}
        </span>
      </div>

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
                <span className="grid min-w-0 gap-[clamp(1px,1cqw,3px)] my:gap-1">
                  <strong className="font-story text-[clamp(11px,7.2cqw,18px)] leading-[1.18] my:leading-[1.5]">{category.label[language]}</strong>
                  <span className="text-[clamp(9.5px,5.2cqw,12px)] font-semibold opacity-75 my:leading-[1.55]">{text.subcategoryCount.replace('{count}', String(count))}</span>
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
            className={`${pillBaseClass} ${effectiveSubcategory === 'all' ? 'border-selected-bg bg-selected-bg text-selected-ink warm:border-[#95B185] dark:border-[#EAB952]' : 'border-ink/12 bg-[rgba(255,254,249,0.55)] text-[#53685d] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#24201C] dark:text-[#DFD5C7]'}`}
            type="button"
            onClick={() => setActiveSubcategory('all')}
            aria-pressed={effectiveSubcategory === 'all'}
          >
            {text.allInSection}
          </button>
          {subcategories.map((category) => {
            const count = libraryStories.filter((story) => story.category === category.id).length
            const selected = effectiveSubcategory === category.id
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
        <div className="grid min-h-[220px] place-content-center justify-items-center gap-3 rounded-[20px] border border-dashed border-ink/20 px-6 py-7 text-center text-muted warm:border-[#C6A76E] warm:bg-[#F2E6CE]/55 dark:border-line dark:bg-card max-compact:min-h-[180px] max-compact:px-4">
          <FoxMascot pose="searching" className="size-24 max-compact:size-20" />
          <p className="m-0 max-w-[380px] text-sm max-compact:text-xs">{hasActiveFilters ? text.noResults : text.emptyCategory}</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#d6e0f0] bg-white px-4 py-2 text-xs font-extrabold text-[#253b69] shadow-[0_2px_0_rgba(38,65,120,0.1)] transition-[transform,background] hover:-translate-y-px hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F6D78F] dark:hover:bg-[#37312A]"
            >
              {text.clearFilters}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
