import { useEffect, useMemo, useState } from 'react'
import { getStoryCategory, stories } from '../data/stories.js'
import { suppliedStoryCards, toSuppliedStoryCard } from '../data/suppliedStoryCards.js'
import { getStoryDescription, getStoryTitle } from '../lib/storyContent.js'
import { getAllUserStories } from '../lib/userStories.js'
import { ArrowRightIcon, FeatherPenIcon, SearchIcon } from './Icons.jsx'
import { getStoryArtClass } from './storyArtClasses.js'

const MAX_DROPDOWN_RESULTS = 6

export function useStorySearch(query, language, isOpen) {
  const [userStories, setUserStories] = useState([])
  const libraryStories = useMemo(
    () => [...stories, ...suppliedStoryCards.map(toSuppliedStoryCard)],
    [],
  )

  useEffect(() => {
    if (!isOpen) return undefined
    let active = true
    getAllUserStories()
      .then((items) => {
        if (active) setUserStories(items)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isOpen])

  return useMemo(() => {
    const trimmed = query.trim()
    if (!trimmed) return { matches: [], totalCount: 0 }

    const needle = trimmed.toLocaleLowerCase(language === 'my' ? 'my' : 'en')
    const allStories = [...stories, ...userStories, ...libraryStories.slice(stories.length)]

    const matches = allStories.filter((story) => {
      const enTitle = typeof story.title === 'string' ? story.title : (story.title?.en || '')
      const myTitle = typeof story.title === 'string' ? '' : (story.title?.my || '')
      const enDesc = typeof story.description === 'string' ? story.description : (story.description?.en || '')
      const myDesc = typeof story.description === 'string' ? '' : (story.description?.my || '')
      const haystack = `${enTitle} ${myTitle} ${enDesc} ${myDesc}`.toLocaleLowerCase(language === 'my' ? 'my' : 'en')
      return haystack.includes(needle)
    })

    // Prioritize readable stories (built-in readable + user-written) over preview-only cards.
    matches.sort((first, second) => {
      const firstReadable = first.canRead !== false ? 0 : 1
      const secondReadable = second.canRead !== false ? 0 : 1
      return firstReadable - secondReadable
    })

    return {
      matches: matches.slice(0, MAX_DROPDOWN_RESULTS),
      totalCount: matches.length,
    }
  }, [language, libraryStories, query, userStories])
}

export function SearchResultsDropdown({
  query,
  matches,
  totalCount,
  language,
  text,
  onSelectStory,
  onViewAllInLibrary,
  className = '',
}) {
  if (!query.trim()) return null

  return (
    <div
      className={`z-50 overflow-hidden rounded-[20px] border border-[#d6e0f0] bg-[#fffefa] text-[#23334d] shadow-[0_20px_48px_rgba(20,38,83,0.22)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_18px_44px_rgba(115,98,78,0.24)] dark:border-line dark:bg-[#221F1C] dark:text-[#F3ECE1] dark:shadow-[0_22px_52px_rgba(0,0,0,0.52)] ${className}`}
      role="region"
      aria-label={text.navSearchResultsLabel}
    >
      {matches.length > 0 ? (
        <>
          <ul className="m-0 max-h-[min(56vh,360px)] list-none divide-y divide-[#e8eff8] overflow-y-auto p-1.5 warm:divide-[#C6A76E]/45 dark:divide-line">
            {matches.map((story) => {
              const title = getStoryTitle(story, language)
              const description = getStoryDescription(story, language)
              const category = getStoryCategory(story.category)
              const canRead = story.canRead !== false
              const badge = story.userCreated
                ? text.writtenByYou
                : (category?.label[language] || '')

              return (
                <li key={story.id}>
                  <button
                    type="button"
                    onClick={() => onSelectStory(story)}
                    className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent p-2 text-left transition-colors hover:bg-[#eef4ff] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus warm:hover:bg-[#E7D5B4] dark:hover:bg-[#2E2924]"
                  >
                    <span
                      className={`relative grid h-11 w-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-black/5 ${
                        story.coverImage ? 'bg-[#efe8da] dark:bg-[#191613]' : getStoryArtClass(story.art)
                      }`}
                      aria-hidden="true"
                    >
                      {story.coverImage ? (
                        <img className="size-full object-cover" src={story.coverImage} alt="" />
                      ) : story.userCreated ? (
                        <FeatherPenIcon className="size-5 text-[#2d53a8] warm:text-[#5B4631] dark:text-[#EAB952]" />
                      ) : (
                        <span className="text-xl">{story.icon}</span>
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-story text-sm font-bold leading-snug text-[#1c355e] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                        {title}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted dark:text-[#B9AEA0]">
                        {badge && <span className="truncate">{badge}</span>}
                        {!canRead && (
                          <span className="shrink-0 rounded-full bg-[#edf2fa] px-1.5 py-0.5 text-[10px] font-bold text-[#526582] warm:bg-[#DFCA9E] warm:text-[#5B4631] dark:bg-[#332E28] dark:text-[#D9CEBE]">
                            {text.navSearchPreviewBadge}
                          </span>
                        )}
                      </span>
                      {description && (
                        <span className="mt-0.5 block truncate text-[11px] text-[#64748f] warm:text-[#73624E] dark:text-[#A59A8B]">
                          {description}
                        </span>
                      )}
                    </span>
                    <ArrowRightIcon className="size-4 shrink-0 text-[#5b7192] transition-transform duration-150 group-hover:translate-x-0.5 warm:text-[#73624E] dark:text-[#EAB952]" />
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="border-t border-[#e2eaf6] bg-[#f7faff] p-2 warm:border-[#C6A76E] warm:bg-[#E7D5B4]/85 dark:border-line dark:bg-[#1A1815]">
            <button
              type="button"
              onClick={onViewAllInLibrary}
              className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 bg-[#eaf1ff] px-3 py-2 text-xs font-extrabold text-[#244ba6] transition-colors hover:bg-[#dce8ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus warm:bg-[#DBC282] warm:text-[#3E3226] warm:hover:bg-[#D1B46D] dark:bg-[#332A1B] dark:text-[#F6D78F] dark:hover:bg-[#3F331F]"
            >
              <SearchIcon className="size-3.5 shrink-0" />
              <span>{text.navSearchSeeAll.replace('{count}', String(totalCount))}</span>
            </button>
          </div>
        </>
      ) : (
        <div className="px-4 py-5 text-center">
          <p className="m-0 text-xs font-bold text-muted dark:text-[#B9AEA0]">{text.navSearchNoResults}</p>
        </div>
      )}
    </div>
  )
}
