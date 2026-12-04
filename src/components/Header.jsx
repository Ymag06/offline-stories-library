import { useEffect, useRef, useState } from 'react'
import { AnimalAvatar, DEFAULT_AVATAR_ID } from './AnimalAvatars.jsx'
import { SearchResultsDropdown, useStorySearch } from './HeaderSearch.jsx'
import ProfileMenu from './ProfileMenu.jsx'
import {
  BookmarkIcon,
  BookOpenIcon,
  ChevronDownIcon,
  CloseIcon,
  FeatherPenIcon,
  HelpCircleIcon,
  SearchIcon,
  SproutIcon,
} from './Icons.jsx'
import { useGardenSummary } from '../lib/useGardenSummary.js'
import { usePwaInstall } from '../lib/usePwaInstall.js'
import { getStoryTitle } from '../lib/storyContent.js'

const navItems = [
  { id: 'library', label: 'readNav', Icon: BookOpenIcon },
  { id: 'quiz', label: 'quizNav', Icon: HelpCircleIcon },
  { id: 'myStories', label: 'createNav', Icon: FeatherPenIcon },
  { id: 'progress', label: 'readingNav', Icon: BookmarkIcon },
  { id: 'garden', label: 'gardenNav', Icon: SproutIcon },
]

export default function Header({
  text,
  section,
  isStoryOpen,
  offlineStatus,
  profileOpen,
  profileName = '',
  profileAvatar = DEFAULT_AVATAR_ID,
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  fontStyle = 'sans',
  onFontChange,
  onSaveNickname,
  onSelectAvatar,
  onCloseProfile,
  onToggleProfile,
  onSearchInLibrary,
  onChooseStory,
  onOpenAccount,
  authUser = null,
  syncStatus = 'idle',
  onNavigate,
}) {
  const profileControlRef = useRef(null)
  const profileButtonRef = useRef(null)
  const searchRef = useRef(null)
  const searchInputRef = useRef(null)
  const {
    completedLearningCount,
    unavailable: gardenUnavailable,
    refresh: refreshGardenSummary,
  } = useGardenSummary()
  const prevLearningCountRef = useRef(completedLearningCount)
  const [gardenBadgeBumping, setGardenBadgeBumping] = useState(false)

  useEffect(() => {
    if (!gardenUnavailable && completedLearningCount > prevLearningCountRef.current) {
      setGardenBadgeBumping(true)
    }
    prevLearningCountRef.current = completedLearningCount
  }, [completedLearningCount, gardenUnavailable])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const trimmedName = profileName.trim()
  const displayAvatar = authUser ? profileAvatar : DEFAULT_AVATAR_ID
  const displayName = authUser ? (trimmedName || text.profileShort) : text.profileGuestName
  const isBurmese = language === 'my'
  const headerGridResponsiveClass = isBurmese
    ? 'max-[1219px]:min-h-0 max-[1219px]:grid-cols-[auto_minmax(0,1fr)] max-[1219px]:gap-x-2 max-[1219px]:gap-y-2 max-[1219px]:px-3.5 max-[1219px]:py-2'
    : 'max-[1039px]:min-h-0 max-[1039px]:grid-cols-[auto_minmax(0,1fr)] max-[1039px]:gap-x-2 max-[1039px]:gap-y-2 max-[1039px]:px-3.5 max-[1039px]:py-2'
  const brandMaxWidthClass = isBurmese
    ? 'xl:max-w-[270px] max-[1219px]:max-w-full'
    : 'xl:max-w-[270px] max-[1039px]:max-w-full'
  const navResponsiveClass = isBurmese
    ? 'max-[1219px]:order-3 max-[1219px]:col-span-2 max-[1219px]:grid max-[1219px]:w-full max-[1219px]:grid-cols-5 max-[1219px]:gap-1.5 max-[1219px]:rounded-2xl max-[1219px]:p-1.5'
    : 'max-[1039px]:order-3 max-[1039px]:col-span-2 max-[1039px]:grid max-[1039px]:w-full max-[1039px]:grid-cols-5 max-[1039px]:gap-1.5 max-[1039px]:rounded-2xl max-[1039px]:p-1.5'
  const navButtonResponsiveClass = isBurmese
    ? 'max-[1219px]:rounded-xl max-[1219px]:px-2.5'
    : 'max-[1039px]:rounded-xl max-[1039px]:px-2.5'
  const rightClusterResponsiveClass = isBurmese
    ? 'max-[1219px]:w-full max-[1219px]:min-w-0'
    : 'max-[1039px]:w-full max-[1039px]:min-w-0'
  const searchWrapperResponsiveClass = isBurmese
    ? 'max-[1219px]:flex max-[1219px]:min-w-0 max-[1219px]:flex-1 max-[1219px]:justify-end'
    : 'max-[1039px]:flex max-[1039px]:min-w-0 max-[1039px]:flex-1 max-[1039px]:justify-end'
  const searchWidthClass = isBurmese
    ? 'h-9 w-[142px] max-w-full gap-1 pl-3 pr-1 focus-within:w-full min-[410px]:w-[168px] min-[560px]:h-10 min-[560px]:w-[220px] min-[560px]:gap-1.5 min-[560px]:pl-3.5 min-[560px]:pr-1.5 min-[560px]:focus-within:w-[min(100%,320px)] min-[1220px]:w-[172px] min-[1220px]:focus-within:w-[204px] min-[1380px]:w-[200px] min-[1380px]:focus-within:w-[232px] min-[1560px]:w-[224px] min-[1560px]:focus-within:w-[256px]'
    : 'h-9 w-[144px] max-w-full gap-1 pl-3 pr-1 focus-within:w-full min-[410px]:w-[170px] min-[560px]:h-10 min-[560px]:w-[220px] min-[560px]:gap-1.5 min-[560px]:pl-3.5 min-[560px]:pr-1.5 min-[560px]:focus-within:w-[min(100%,320px)] min-[1040px]:w-[172px] min-[1040px]:focus-within:w-[204px] min-[1220px]:w-[200px] min-[1220px]:focus-within:w-[232px] min-[1440px]:w-[224px] min-[1440px]:focus-within:w-[256px]'
  const { matches: searchMatches, totalCount: searchTotalCount } = useStorySearch(searchQuery, language, searchOpen)

  const { canInstall, isInstalled, isOnline, promptInstall } = usePwaInstall()

  const closeSearch = () => {
    setSearchOpen(false)
  }

  const submitSearchToLibrary = (queryText = searchQuery) => {
    const trimmed = queryText.trim()
    closeSearch()
    onSearchInLibrary?.(trimmed)
  }

  const handleSelectSearchStory = (story) => {
    closeSearch()
    if (story.canRead !== false && typeof onChooseStory === 'function') {
      onChooseStory(story)
      return
    }
    onSearchInLibrary?.(getStoryTitle(story, language))
  }

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeSearch()
      event.currentTarget.blur()
    }
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    if (!searchQuery.trim()) {
      onCloseProfile()
      setSearchOpen(true)
      searchInputRef.current?.focus()
      return
    }
    submitSearchToLibrary(searchQuery)
    searchInputRef.current?.blur()
  }

  useEffect(() => {
    if (!searchOpen) return undefined
    const closeOnOutsidePress = (event) => {
      if (searchRef.current?.contains(event.target)) {
        return
      }
      setSearchOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [searchOpen])

  useEffect(() => {
    if (profileOpen) {
      refreshGardenSummary()
    }
  }, [profileOpen, refreshGardenSummary])

  useEffect(() => {
    if (!profileOpen) return undefined
    const closeOnOutsidePress = (event) => {
      if (!profileControlRef.current?.contains(event.target)) onCloseProfile()
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      onCloseProfile()
      profileButtonRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [onCloseProfile, profileOpen])

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-[#dde8f5] bg-white/95 shadow-[0_4px_16px_rgba(24,52,92,0.06)] backdrop-blur-md transition-colors duration-500 ease-in-out warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 warm:shadow-[0_4px_14px_rgba(115,98,78,0.12)] dark:border-[#f5e5c8]/12 dark:bg-[#151311]/95 dark:shadow-[0_6px_18px_rgba(0,0,0,0.42)]"
    >
      <div className={`grid min-h-[68px] w-full grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] items-center gap-3 px-5 py-2 max-wide:gap-2.5 max-wide:px-4 ${headerGridResponsiveClass} max-compact:px-2.5 max-compact:py-1.5`}>
        <button
          className={`inline-flex min-w-0 max-w-[230px] shrink-0 justify-self-start cursor-pointer items-center gap-[clamp(6px,0.95vw,12px)] rounded-xl border-0 bg-transparent p-0 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${brandMaxWidthClass}`}
          type="button"
          onClick={() => {
            closeSearch()
            onNavigate('home')
          }}
          aria-label={`${text.home}: ${text.brand}`}
        >
          <img
            className="block h-[clamp(30px,3.4vw,44px)] w-auto shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(30,53,94,0.12)]"
            src="/ooyin-logo.png"
            alt=""
            aria-hidden="true"
          />
          <strong className="min-w-0 truncate font-story text-[clamp(16px,1.9vw,23px)] font-bold leading-[1.1] tracking-[-0.02em] text-[#1c355e] my:py-0.5 my:text-[clamp(15.5px,1.75vw,21px)] my:leading-[1.4] my:tracking-normal warm:text-[#3E3226] dark:text-[#F7EFE2]">
            {text.brand}
          </strong>
        </button>

        <nav
          className={`flex max-w-full items-center justify-center justify-self-center gap-[clamp(4px,0.55vw,8px)] rounded-full border border-[#dce7f6] bg-[#f1f6fd] p-1.5 shadow-[inset_0_1px_2px_rgba(24,52,92,0.06)] warm:border-[#C6A76E]/80 warm:bg-[#E7D5B4] warm:shadow-[inset_0_1px_2px_rgba(92,68,38,0.08)] dark:border-[#f5e5c8]/12 dark:bg-[#24201C] ${navResponsiveClass} max-compact:gap-1 max-compact:rounded-[14px] max-compact:p-1`}
          aria-label={text.navLabel}
        >
          {navItems.map((item) => {
            const isActive = section === item.id && !isStoryOpen
            const navStateClasses = isActive
              ? 'bg-[#ffdc62] text-[#1a3159] shadow-[0_3px_0_#dfa42c] warm:bg-[#C6D8B9] warm:text-[#2F251B] warm:shadow-[0_3px_0_#91AE7F] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] max-compact:shadow-[0_2px_0_#dfa42c] max-compact:warm:shadow-[0_2px_0_#91AE7F] max-compact:dark:shadow-[0_2px_0_#A87B22]'
              : 'bg-transparent text-[#334b70] hover:-translate-y-0.5 hover:bg-[#fff2bd] hover:text-[#1a3159] hover:shadow-[0_3px_0_#ebd07b] active:translate-y-0.5 active:shadow-none warm:text-[#3E3226] warm:hover:bg-[#D4E3C8] warm:hover:text-[#2B2623] warm:hover:shadow-[0_3px_0_#A8BE99] dark:text-[#E5DAC9] dark:hover:bg-[#EAB952]/22 dark:hover:text-[#F8DA92] dark:hover:shadow-[0_3px_0_rgba(168,123,34,0.45)] max-compact:hover:translate-y-0 max-compact:hover:shadow-none'

            return (
              <button
                className={`inline-flex min-h-[clamp(38px,3.6vw,46px)] shrink-0 cursor-pointer items-center justify-center gap-[clamp(6px,0.7vw,9px)] whitespace-nowrap rounded-full border-0 px-[clamp(11px,1.5vw,20px)] py-[clamp(6px,0.75vw,10px)] text-[clamp(12px,1.12vw,14.5px)] font-extrabold transition-[transform,background,color,box-shadow] duration-150 active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus my:px-[clamp(9px,1.2vw,16px)] ${navButtonResponsiveClass} max-compact:min-h-[44px] max-compact:flex-col max-compact:gap-0.5 max-compact:rounded-[10px] max-compact:px-1 max-compact:py-1.5 max-compact:whitespace-normal max-compact:text-[10.5px] ${navStateClasses}`}
                key={item.id}
                type="button"
                onClick={() => {
                  closeSearch()
                  onNavigate(item.id)
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.Icon className="size-[clamp(15px,1.5vw,19px)] shrink-0" />
                <span className="leading-none my:leading-[1.48] max-compact:leading-tight my:max-compact:leading-[1.45]">{text[item.label]}</span>
              </button>
            )
          })}
        </nav>

        <div className={`flex shrink-0 flex-nowrap items-center justify-end gap-[clamp(6px,1vw,8px)] justify-self-end ${rightClusterResponsiveClass}`}>
          {/* Inline search pill visible beside the profile button across all screen sizes */}
          <div ref={searchRef} className={`relative max-tablet:static ${searchWrapperResponsiveClass}`}>
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className={`flex items-center rounded-full border border-[#dce6f5] bg-[#f6f9ff] text-[#5b7192] transition-[width,border-color,background,box-shadow] duration-200 focus-within:border-[#315fce] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#315fce]/18 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#73624E] warm:focus-within:border-[#B3934E] warm:focus-within:bg-[#F2E6CE] warm:focus-within:ring-[#DBC282]/45 dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#B9AEA0] dark:focus-within:border-[#EAB952] dark:focus-within:bg-[#1E1B18] dark:focus-within:ring-[#EAB952]/20 ${searchWidthClass}`}
            >
              <label htmlFor="header-story-search" className="sr-only">
                {text.openSearch}
              </label>
              <input
                id="header-story-search"
                ref={searchInputRef}
                type="text"
                enterKeyHint="search"
                value={searchQuery}
                onFocus={() => {
                  onCloseProfile()
                  setSearchOpen(true)
                }}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setSearchOpen(true)
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={text.navSearchPlaceholder}
                className="w-full min-w-0 border-0 bg-transparent text-xs font-semibold text-ink outline-none placeholder:text-[#6f82a0] focus:outline-none focus-visible:outline-none my:leading-[1.6] warm:text-[#3E3226] warm:placeholder:text-[#73624E]/80 dark:text-[#F3ECE1] dark:placeholder:text-[#9E9284] max-compact:text-[11.5px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    searchInputRef.current?.focus()
                  }}
                  aria-label={text.clearSearch}
                  className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#dfe8f6] text-[#354c73] transition-colors hover:bg-[#cddbf2] warm:bg-[#DFCA9E] warm:text-[#3E3226] warm:hover:bg-[#D1B784] dark:bg-[#332E28] dark:text-[#E7DDD0] dark:hover:bg-[#433C34]"
                >
                  <CloseIcon className="size-3" />
                </button>
              )}
              <button
                type="submit"
                aria-label={text.openSearch}
                title={text.openSearch}
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#315fce] text-white transition-[transform,background] duration-150 hover:bg-[#264eaf] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus warm:bg-[#4F7A52] warm:text-[#FAF4E8] warm:hover:bg-[#416844] dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666] max-compact:size-[26px]"
              >
                <SearchIcon className="size-3.5" />
              </button>
            </form>

            {searchOpen && searchQuery.trim() && (
              <SearchResultsDropdown
                className="absolute top-[calc(100%+10px)] right-0 w-[min(390px,calc(100vw-24px))] max-tablet:top-[56px] max-tablet:right-2.5 max-tablet:left-2.5 max-tablet:mx-auto max-tablet:w-auto max-tablet:max-w-[460px] max-compact:top-[48px]"
                query={searchQuery}
                matches={searchMatches}
                totalCount={searchTotalCount}
                language={language}
                text={text}
                onSelectStory={handleSelectSearchStory}
                onViewAllInLibrary={() => submitSearchToLibrary(searchQuery)}
              />
            )}
          </div>

          <div className="relative z-20 shrink-0" ref={profileControlRef}>
            <button
              ref={profileButtonRef}
              className={`inline-flex min-h-[clamp(36px,3.4vw,44px)] cursor-pointer items-center gap-[clamp(6px,0.65vw,8px)] rounded-full border py-1 pr-[clamp(8px,0.9vw,10px)] pl-1 text-sm font-bold transition-[transform,background,border-color,color,box-shadow] duration-150 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus max-tablet:grid max-tablet:size-[clamp(32px,5vw,40px)] max-tablet:min-h-0 max-tablet:place-items-center max-tablet:p-0.5 ${profileOpen ? 'border-[#ffdc62] bg-[#ffdc62] text-[#1e355e] shadow-[0_3px_0_#e2a832] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] dark:border-[#EAB952] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22]' : 'border-[#dce6f5] bg-[#f6f9ff] text-[#1e355e] hover:border-[#f0cb54] hover:bg-[#fff0b3] hover:text-[#1e355e] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:border-[#A7C098] warm:hover:bg-[#D4E3C8] warm:hover:text-[#2B2623] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#F3ECE1] dark:hover:border-[#EAB952]/55 dark:hover:bg-[#EAB952]/20 dark:hover:text-[#F5D284]'}`}
              type="button"
              onClick={() => {
                closeSearch()
                onToggleProfile()
              }}
              aria-label={profileOpen ? text.closeProfile : text.openProfile}
              aria-expanded={profileOpen}
              aria-controls="navigation-profile-menu"
            >
              <span
                className="grid size-[clamp(30px,2.8vw,36px)] shrink-0 place-items-center overflow-hidden rounded-full ring-2 ring-white/80 dark:ring-[#1D1710]/60 max-tablet:size-full max-tablet:ring-0"
                aria-hidden="true"
              >
                <AnimalAvatar avatarId={displayAvatar} className="size-full" />
              </span>
              <span className="flex min-w-0 flex-col items-start justify-center gap-0.5 text-left max-tablet:hidden">
                <span className="max-w-[clamp(64px,7vw,92px)] truncate text-[clamp(11.5px,1.05vw,13px)] font-extrabold leading-none my:leading-[1.35]">
                  {displayName}
                </span>
                {!gardenUnavailable && (
                  <span
                    className={`inline-flex items-center gap-1 text-[clamp(10px,0.9vw,11px)] font-extrabold leading-none ${gardenBadgeBumping ? 'stars-bump' : ''} ${profileOpen ? 'text-[#1e355e]/85 warm:text-[#3E3226]/85 dark:text-[#1D1710]/85' : 'text-[#216e42] warm:text-[#42663c] dark:text-[#A9DFBA]'}`}
                    aria-hidden="true"
                    onAnimationEnd={() => setGardenBadgeBumping(false)}
                  >
                    <SproutIcon className="size-[clamp(12px,1.1vw,14px)] shrink-0" />
                    <span>{completedLearningCount}</span>
                  </span>
                )}
              </span>
              <ChevronDownIcon className={`size-3.5 transition-transform duration-150 max-tablet:hidden ${profileOpen ? 'rotate-180' : ''}`} />
            </button>

            {profileOpen && (
              <div id="navigation-profile-menu">
                <ProfileMenu
                  text={text}
                  language={language}
                  onLanguageChange={onLanguageChange}
                  theme={theme}
                  onThemeChange={onThemeChange}
                  fontStyle={fontStyle}
                  onFontChange={onFontChange}
                  nickname={profileName}
                  avatarId={profileAvatar}
                  completedLearningCount={completedLearningCount}
                  gardenUnavailable={gardenUnavailable}
                  onSaveNickname={onSaveNickname}
                  onSelectAvatar={onSelectAvatar}
                  authUser={authUser}
                  syncStatus={syncStatus}
                  onOpenAccount={onOpenAccount}
                  onOpenGarden={() => {
                    onCloseProfile()
                    onNavigate('garden')
                  }}
                  canInstallPwa={canInstall}
                  isInstalledPwa={isInstalled}
                  onInstallPwa={promptInstall}
                  offlineStatus={offlineStatus}
                  isOnline={isOnline}
                  onClose={onCloseProfile}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
