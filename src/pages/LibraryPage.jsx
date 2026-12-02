import { useMemo, useState } from 'react'
import StoryCard from '../components/StoryCard.jsx'
import ScrollReveal from '../components/ScrollReveal.jsx'
import { CloseIcon, SearchIcon } from '../components/Icons.jsx'
import { categories, mainCategories, stories } from '../data/stories.js'
import { suppliedStoryCards, toSuppliedStoryCard } from '../data/suppliedStoryCards.js'

const mainCategoryColors = [
  'bg-[#dcecff] text-[#244d85] warm:bg-[#FFF8E9] warm:text-[#3E3226] dark:bg-[#243c5e] dark:text-[#d7e7ff]',
  'bg-[#dbf1d6] text-[#315d3d] warm:bg-[#FFF8E9] warm:text-[#3E3226] dark:bg-[#294633] dark:text-[#d9efdc]',
  'bg-[#ffe1d5] text-[#804535] warm:bg-[#FFF8E9] warm:text-[#3E3226] dark:bg-[#54392f] dark:text-[#ffe2d8]',
]

export default function LibraryPage({ text, language, initialMainCategory = 'stories', onChooseStory }) {
  const [query, setQuery] = useState('')
  const [activeMainCategory, setActiveMainCategory] = useState(initialMainCategory)
  const [activeSubcategory, setActiveSubcategory] = useState('all')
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

  return (
    <section className="pt-[11px]">
      <div className="mb-[26px] flex items-start justify-between gap-5 max-compact:flex-col max-compact:gap-3">
        <div>
          <h1 className="m-0 mb-1 font-story text-[clamp(30px,3.2vw,40px)] font-bold leading-[1.15] tracking-[-0.035em] text-green-dark max-compact:text-[28px]">{text.searchTitle}</h1>
          <p className="m-0 text-sm text-muted">{text.searchSub}</p>
        </div>
      </div>

      <label className="mb-[22px] flex h-[52px] w-full max-w-[520px] items-center gap-[11px] rounded-2xl border border-ink/12 bg-card px-[15px] text-[#7b8b82] shadow-[0_3px_10px_rgba(35,51,77,0.05)] transition-[border-color,box-shadow] duration-150 focus-within:border-[#315fce] focus-within:ring-2 focus-within:ring-[#315fce]/20 warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#85745F] warm:focus-within:border-[#C7AA63] warm:focus-within:ring-[#E8D39A]/50 dark:border-line dark:text-muted dark:focus-within:border-[#83a9ff] dark:focus-within:ring-[#83a9ff]/20">
        <SearchIcon className="size-5 text-[#5b6f8e] dark:text-[#9eb0cc]" />
        <span className="sr-only">{text.searchTitle}</span>
        <input
          className="w-full border-0 bg-transparent text-sm text-ink outline-none focus:outline-none focus-visible:outline-none"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={text.searchPlaceholder}
        />
        {query && (
          <button
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#edf0e9] text-[#495a78] transition-colors hover:bg-[#dfe6f4] dark:bg-[#2b3831] dark:text-[#d1ddd4]"
            type="button"
            onClick={() => setQuery('')}
            aria-label={text.clearSearch}
          ><CloseIcon className="size-3.5" /></button>
        )}
      </label>

      <section className="mb-7" aria-labelledby="main-category-heading">
        <h2 className="mb-3 font-story text-xl font-bold text-green-dark" id="main-category-heading">{text.mainCategoriesLabel}</h2>
        <div className="grid grid-cols-3 gap-3 max-tablet:grid-cols-2 max-compact:grid-cols-1" role="group" aria-label={text.mainCategoriesLabel}>
          {mainCategories.map((category, index) => {
            const count = categories.filter((item) => item.mainCategoryId === category.id).length
            const selected = activeMainCategory === category.id
            return (
              <button
                className={`flex min-h-[88px] cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-[transform,box-shadow] hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${mainCategoryColors[index]} ${selected ? 'border-current shadow-[0_4px_0_rgba(35,51,77,0.14)] warm:border-[#A5C096] warm:bg-[#D4E4C8] warm:shadow-[0_4px_0_#A5C096]' : 'border-transparent opacity-80 hover:opacity-100 warm:border-[#D9BC83] warm:opacity-100 warm:hover:bg-[#F0DFAE]'}`}
                key={category.id}
                type="button"
                onClick={() => {
                  setActiveMainCategory(category.id)
                  setActiveSubcategory('all')
                }}
                aria-pressed={selected}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/70 text-[23px] dark:bg-black/10" aria-hidden="true">{category.icon}</span>
                <span className="grid gap-1">
                  <strong className="font-story text-[17px] leading-[1.25]">{category.label[language]}</strong>
                  <span className="text-xs font-semibold opacity-75">{text.subcategoryCount.replace('{count}', String(count))}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="mb-7" aria-labelledby="subcategory-heading">
        <h2 className="mb-3 font-story text-lg font-bold text-green-dark" id="subcategory-heading">
          {text.subcategoriesFor.replace('{category}', selectedMainCategory.label[language])}
        </h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label={text.subcategoriesLabel}>
          <button
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold transition-colors hover:border-selected-bg hover:bg-selected-bg hover:text-selected-ink dark:border-line dark:bg-[#202b25] dark:text-[#d3ddd6] ${activeSubcategory === 'all' ? 'border-selected-bg bg-selected-bg text-selected-ink warm:border-[#A5C096]' : 'border-ink/12 bg-[rgba(255,254,249,0.55)] text-[#53685d] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226]'}`}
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
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold transition-colors hover:border-selected-bg hover:bg-selected-bg hover:text-selected-ink dark:border-line dark:bg-[#202b25] dark:text-[#d3ddd6] ${selected ? 'border-selected-bg bg-selected-bg text-selected-ink warm:border-[#A5C096]' : 'border-ink/12 bg-[rgba(255,254,249,0.55)] text-[#53685d] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226]'}`}
                key={category.id}
                type="button"
                onClick={() => setActiveSubcategory(category.id)}
                aria-pressed={selected}
              >
                {category.label[language]}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${selected ? 'bg-white/20' : 'bg-ink/5 dark:bg-white/10'}`}>{count}</span>
              </button>
            )
          })}
        </div>
      </section>

      {visibleStories.length ? (
        <div className="grid grid-cols-4 gap-4 max-wide:grid-cols-3 max-tablet:grid-cols-2 max-compact:gap-3">
          {visibleStories.map((story, index) => (
            <ScrollReveal key={story.id} className="h-full" delay={Math.min(index * 70, 350)}>
              <StoryCard story={story} language={language} text={text} onChoose={onChooseStory} />
            </ScrollReveal>
          ))}
        </div>
      ) : (
        <div className="grid min-h-[210px] place-content-center justify-items-center rounded-[20px] border border-dashed border-ink/20 px-6 text-center text-muted dark:border-line dark:bg-card">
          <span className="text-[32px]" aria-hidden="true">⌕</span>
          <p className="max-w-[380px] text-sm">{query.trim() ? text.noResults : text.emptyCategory}</p>
        </div>
      )}
    </section>
  )
}
