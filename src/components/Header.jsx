import { useEffect, useRef, useState } from 'react'
import { AnimalAvatar, DEFAULT_AVATAR_ID } from './AnimalAvatars.jsx'
import { SearchResultsDropdown, useStorySearch } from './HeaderSearch.jsx'
import ProfileMenu from './ProfileMenu.jsx'
import SyncMenu from './SyncMenu.jsx'
import {
  BookmarkIcon,
  BookOpenIcon,
  ChevronDownIcon,
  CloseIcon,
  FeatherPenIcon,
  HelpCircleIcon,
  SearchIcon,
  SproutIcon,
  UserIcon,
} from './Icons.jsx'
import { useGardenSummary } from '../lib/useGardenSummary.js'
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
  syncMenuOpen = false,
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
  onCloseSyncMenu,
  onToggleSyncMenu,
  onSearchInLibrary,
  onChooseStory,
  onOpenAccount,
  authUser = null,
  syncStatus = 'idle',
  childProfiles = [],
  activeChildId = '',
  onSyncNow,
  onSwitchChild,
  onAddChild,
  onSignOut,
  onNavigate,
}) {
  const profileControlRef = useRef(null)
  const profileButtonRef = useRef(null)
  const syncControlRef = useRef(null)
  const syncButtonRef = useRef(null)
  const desktopSearchRef = useRef(null)
  const compactSearchRef = useRef(null)
  const compactSearchToggleRef = useRef(null)
  const compactSearchInputRef = useRef(null)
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
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false)
  const [compactSearchOpen, setCompactSearchOpen] = useState(false)
  const trimmedName = profileName.trim()
  const displayAvatar = authUser ? profileAvatar : DEFAULT_AVATAR_ID
  const displayName = authUser ? (trimmedName || text.profileShort) : text.profileGuestName
  const isBurmese = language === 'my'
  const desktopSearchVisibilityClass = isBurmese ? 'hidden min-[1400px]:block' : 'hidden min-[1260px]:block'
  const compactSearchVisibilityClass = isBurmese ? 'min-[1400px]:hidden' : 'min-[1260px]:hidden'
  const desktopSearchWidthClass = isBurmese
    ? 'w-[184px] focus-within:w-[208px] min-[1560px]:w-[216px] min-[1560px]:focus-within:w-[248px]'
    : 'w-[196px] focus-within:w-[224px] min-[1440px]:w-[220px] min-[1440px]:focus-within:w-[252px]'
  const isSearchActive = desktopSearchOpen || compactSearchOpen
  const { matches: searchMatches, totalCount: searchTotalCount } = useStorySearch(searchQuery, language, isSearchActive)

  const offlineLabel = {
    preparing: text.offlinePreparing,
    ready: text.offlineSaved,
    partial: text.offlinePartial,
    unsupported: text.offlineUnsupported,
  }[offlineStatus] || text.brandSub

  const closeSearch = () => {
    setDesktopSearchOpen(false)
    setCompactSearchOpen(false)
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
      if (compactSearchOpen) compactSearchToggleRef.current?.focus()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      submitSearchToLibrary(searchQuery)
      event.currentTarget.blur()
    }
  }

  useEffect(() => {
    if (compactSearchOpen) {
      compactSearchInputRef.current?.focus()
    }
  }, [compactSearchOpen])

  useEffect(() => {
    if (!isSearchActive) return undefined
    const closeOnOutsidePress = (event) => {
      const target = event.target
      if (
        desktopSearchRef.current?.contains(target) ||
        compactSearchRef.current?.contains(target) ||
        compactSearchToggleRef.current?.contains(target)
      ) {
        return
      }
      setDesktopSearchOpen(false)
      setCompactSearchOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [isSearchActive])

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

  useEffect(() => {
    if (!syncMenuOpen) return undefined
    const closeOnOutsidePress = (event) => {
      if (!syncControlRef.current?.contains(event.target)) onCloseSyncMenu?.()
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      onCloseSyncMenu?.()
      syncButtonRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [onCloseSyncMenu, syncMenuOpen])

  return (
    <header
      className="sticky top-0 z-40 w-full border-b border-[#dde8f5] bg-white/95 shadow-[0_4px_16px_rgba(24,52,92,0.06)] backdrop-blur-md transition-colors duration-500 ease-in-out warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 warm:shadow-[0_4px_14px_rgba(115,98,78,0.12)] dark:border-[#f5e5c8]/12 dark:bg-[#151311]/95 dark:shadow-[0_6px_18px_rgba(0,0,0,0.42)]"
    >
      <div className="grid min-h-[68px] w-full grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] items-center gap-3 px-5 py-2 max-wide:gap-2.5 max-wide:px-4 max-[960px]:min-h-0 max-[960px]:grid-cols-[minmax(0,1fr)_auto] max-[960px]:gap-x-2 max-[960px]:gap-y-2 max-[960px]:px-3.5 max-[960px]:py-2 max-compact:px-2.5 max-compact:py-1.5">
        <button
          className="inline-flex min-w-0 max-w-[230px] justify-self-start cursor-pointer items-center gap-[clamp(6px,0.95vw,12px)] rounded-xl border-0 bg-transparent p-0 text-left focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus xl:max-w-[270px] max-[960px]:max-w-full"
          type="button"
          onClick={() => {
            closeSearch()
            onNavigate('home')
          }}
          aria-label={`${text.home}: ${text.brand}`}
        >
          <span
            className="grid size-[clamp(34px,3.2vw,42px)] shrink-0 place-items-center overflow-hidden rounded-[clamp(10px,1.2vw,14px)] border border-[#e8d9a3] bg-[#fff3c4] shadow-[0_4px_10px_rgba(30,53,94,0.1)] warm:border-[#C6A76E] warm:bg-[#DFCA9E] warm:shadow-[0_3px_8px_rgba(115,98,78,0.14)] dark:border-[#EAB952]/30 dark:bg-[#2B251C]"
            aria-hidden="true"
          >
            <img className="block size-full" src="/storybook.svg" alt="" />
          </span>
          <span className="grid min-w-0 leading-[1.12] text-[#1c355e] my:gap-0.5 my:leading-[1.45] warm:text-[#3E3226] dark:text-[#F7EFE2]">
            <strong className="truncate font-story text-[clamp(14px,1.45vw,18px)] tracking-[-0.025em] my:py-0.5 my:tracking-normal">{text.brand}</strong>
            <small className="mt-0.5 truncate text-[clamp(10px,0.95vw,12px)] font-semibold text-[#5b7192] my:mt-0 my:py-0.5 warm:text-[#73624E] dark:text-[#B9AEA0]" role="status" aria-live="polite" title={offlineLabel}>{offlineLabel}</small>
          </span>
        </button>

        <nav
          className="flex max-w-full items-center justify-center justify-self-center gap-[clamp(2px,0.35vw,4px)] rounded-full border border-[#e3ecf7] bg-[#f3f7fc] p-1 warm:border-[#C6A76E]/75 warm:bg-[#E7D5B4] dark:border-[#f5e5c8]/10 dark:bg-[#24201C] max-[960px]:order-3 max-[960px]:col-span-2 max-[960px]:grid max-[960px]:w-full max-[960px]:grid-cols-5 max-[960px]:gap-1 max-[960px]:rounded-2xl max-compact:rounded-[14px] max-compact:p-1"
          aria-label={text.navLabel}
        >
          {navItems.map((item) => {
            const isActive = section === item.id && !isStoryOpen
            const navStateClasses = isActive
              ? 'bg-[#ffdc62] text-[#1e355e] shadow-[0_3px_0_#e2a832] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] max-compact:shadow-[0_2px_0_#e2a832] max-compact:warm:shadow-[0_2px_0_#95B185] max-compact:dark:shadow-[0_2px_0_#A87B22]'
              : 'bg-transparent text-[#3d5478] hover:bg-[#fff0b3] hover:text-[#1e355e] warm:text-[#3E3226] warm:hover:bg-[#D4E3C8] warm:hover:text-[#2B2623] dark:text-[#E5DAC9] dark:hover:bg-[#EAB952]/20 dark:hover:text-[#F5D284]'

            return (
              <button
                className={`inline-flex min-h-[clamp(34px,3.3vw,44px)] shrink-0 cursor-pointer items-center justify-center gap-[clamp(4px,0.55vw,8px)] whitespace-nowrap rounded-full border-0 px-[clamp(8px,1.25vw,16px)] py-[clamp(5px,0.65vw,9px)] text-[clamp(11px,1.05vw,14px)] font-bold transition-[transform,background,color] duration-150 active:scale-[0.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus my:px-[clamp(7px,1vw,14px)] max-[960px]:rounded-xl max-[960px]:px-2 max-compact:min-h-[42px] max-compact:flex-col max-compact:gap-0.5 max-compact:rounded-[10px] max-compact:px-1 max-compact:py-1.5 max-compact:whitespace-normal max-compact:text-[10px] ${navStateClasses}`}
                key={item.id}
                type="button"
                onClick={() => {
                  closeSearch()
                  onNavigate(item.id)
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.Icon className="size-[clamp(14px,1.4vw,18px)] shrink-0" />
                <span className="leading-none my:leading-[1.45] max-compact:leading-tight my:max-compact:leading-[1.45]">{text[item.label]}</span>
              </button>
            )
          })}
        </nav>

        <div className="flex shrink-0 flex-nowrap items-center justify-end gap-[clamp(5px,1vw,8px)] justify-self-end">
          {/* Always-visible compact search bar on wide desktop */}
          <div ref={desktopSearchRef} className={`relative ${desktopSearchVisibilityClass}`}>
            <label className={`flex h-10 items-center gap-2 rounded-full border border-[#dce6f5] bg-[#f6f9ff] px-3 text-[#5b7192] transition-[width,border-color,background,box-shadow] duration-150 focus-within:border-[#315fce] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#315fce]/18 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#73624E] warm:focus-within:border-[#B3934E] warm:focus-within:bg-[#F2E6CE] warm:focus-within:ring-[#DBC282]/45 dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#B9AEA0] dark:focus-within:border-[#EAB952] dark:focus-within:bg-[#1E1B18] dark:focus-within:ring-[#EAB952]/20 ${desktopSearchWidthClass}`}>
              <SearchIcon className="size-4 shrink-0" />
              <span className="sr-only">{text.openSearch}</span>
              <input
                type="text"
                value={searchQuery}
                onFocus={() => {
                  onCloseProfile()
                  onCloseSyncMenu?.()
                  setDesktopSearchOpen(true)
                }}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setDesktopSearchOpen(true)
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={text.navSearchPlaceholder}
                className="w-full min-w-0 border-0 bg-transparent text-xs font-semibold text-ink outline-none placeholder:text-[#6f82a0] focus:outline-none focus-visible:outline-none my:leading-[1.6] warm:text-[#3E3226] warm:placeholder:text-[#73624E]/80 dark:text-[#F3ECE1] dark:placeholder:text-[#9E9284]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={text.clearSearch}
                  className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#dfe8f6] text-[#354c73] transition-colors hover:bg-[#cddbf2] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#332E28] dark:text-[#E7DDD0]"
                >
                  <CloseIcon className="size-3" />
                </button>
              )}
            </label>

            {desktopSearchOpen && searchQuery.trim() && (
              <SearchResultsDropdown
                className="absolute top-[calc(100%+10px)] right-0 w-[min(390px,calc(100vw-24px))]"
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

          {/* Click-to-expand search icon button on smaller desktop, tablet, and phone */}
          <button
            ref={compactSearchToggleRef}
            type="button"
            onClick={() => {
              onCloseProfile()
              onCloseSyncMenu?.()
              setCompactSearchOpen((open) => !open)
            }}
            aria-label={text.openSearch}
            aria-expanded={compactSearchOpen}
            title={text.openSearch}
            className={`grid size-[clamp(32px,5vw,40px)] shrink-0 cursor-pointer place-items-center rounded-full border transition-[transform,background,border-color,color] duration-150 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${compactSearchVisibilityClass} ${
              compactSearchOpen
                ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#EAB952] dark:bg-[#332A1B] dark:text-[#F6D78F]'
                : 'border-[#dce6f5] bg-[#f6f9ff] text-[#354c73] hover:border-[#315fce]/45 hover:bg-[#e8f0ff] hover:text-[#1e355e] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:border-[#A7C098] warm:hover:bg-[#D4E3C8] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#E5DAC9] dark:hover:border-[#EAB952]/50 dark:hover:bg-[#EAB952]/20 dark:hover:text-[#F5D284]'
            }`}
          >
            {compactSearchOpen ? (
              <CloseIcon className="size-4" />
            ) : (
              <SearchIcon className="size-[18px] max-compact:size-4" />
            )}
          </button>

          {authUser ? (
            <div className="relative z-20 shrink-0" ref={syncControlRef}>
              <button
                ref={syncButtonRef}
                type="button"
                onClick={() => {
                  closeSearch()
                  onCloseProfile()
                  onToggleSyncMenu?.()
                }}
                aria-label={syncMenuOpen ? text.closeSyncMenu : text.openSyncMenu}
                aria-expanded={syncMenuOpen}
                aria-controls="navigation-sync-menu"
                className={`inline-flex min-h-[clamp(32px,5vw,40px)] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-[clamp(8px,1.6vw,12px)] py-1 text-[clamp(10.5px,1.6vw,12px)] font-extrabold leading-none transition-[transform,background,border-color,box-shadow] duration-150 hover:-translate-y-px active:translate-y-px focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus my:leading-[1.45] ${
                  syncMenuOpen
                    ? 'border-[#2a9d5c] bg-[#d6f2e0] text-[#174f30] shadow-[0_3px_0_rgba(42,157,92,0.28)] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:text-[#2B2623] warm:shadow-[0_3px_0_#95B185] dark:border-[#6FA684] dark:bg-[#2B4333] dark:text-[#D5F4DF] dark:shadow-[0_3px_0_rgba(0,0,0,0.45)]'
                    : 'border-[#c5e2cf] bg-[#ecf8f0] text-[#1e663f] hover:bg-[#dff3e6] warm:border-[#95B185] warm:bg-[#D4E4C8] warm:text-[#3E3226] warm:hover:bg-[#C6D8B9] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA] dark:hover:bg-[#2A4031]'
                }`}
                title={
                  syncStatus === 'offline'
                    ? text.cloudSyncOffline
                    : syncStatus === 'error'
                      ? text.cloudSyncError
                      : authUser.email || text.cloudSyncTitle
                }
              >
                <span
                  className={`size-2 shrink-0 rounded-full ${
                    syncStatus === 'syncing'
                      ? 'animate-pulse bg-[#e69a1d] dark:bg-[#EAB952]'
                      : syncStatus === 'offline' || syncStatus === 'error'
                        ? 'bg-[#c96e4b] dark:bg-[#e58d74]'
                        : 'bg-[#2a9d5c] dark:bg-[#6FA684]'
                  }`}
                  aria-hidden="true"
                />
                <span className="max-compact:hidden">
                  {syncStatus === 'syncing'
                    ? text.cloudSyncSyncing
                    : syncStatus === 'offline'
                      ? (text.cloudSyncOfflineShort || text.cloudSyncOffline)
                      : syncStatus === 'error'
                        ? (text.cloudSyncErrorShort || text.cloudSyncError)
                        : text.cloudSyncSynced}
                </span>
                <ChevronDownIcon className={`size-3 shrink-0 transition-transform duration-150 max-compact:hidden ${syncMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {syncMenuOpen && (
                <div id="navigation-sync-menu">
                  <SyncMenu
                    text={text}
                    language={language}
                    authUser={authUser}
                    syncStatus={syncStatus}
                    childProfiles={childProfiles}
                    activeChildId={activeChildId}
                    onOpenAccount={onOpenAccount}
                    onSyncNow={onSyncNow}
                    onSwitchChild={onSwitchChild}
                    onAddChild={onAddChild}
                    onSignOut={onSignOut}
                    onClose={onCloseSyncMenu}
                  />
                </div>
              )}
            </div>
          ) : typeof onOpenAccount === 'function' ? (
            <button
              type="button"
              onClick={() => {
                closeSearch()
                onCloseProfile()
                onCloseSyncMenu?.()
                onOpenAccount()
              }}
              className="inline-flex min-h-[clamp(32px,5vw,40px)] shrink-0 cursor-pointer items-center gap-[clamp(4px,0.9vw,6px)] whitespace-nowrap rounded-full border border-[#cfe0fa] bg-[#eef4ff] px-[clamp(8px,1.8vw,14px)] py-1 text-[clamp(10.5px,1.6vw,13px)] font-extrabold leading-none text-[#244ba6] shadow-[0_2px_0_rgba(49,95,206,0.12)] transition-[transform,background,border-color,color] duration-150 hover:-translate-y-px hover:border-[#315fce]/55 hover:bg-[#e1ecff] active:translate-y-px active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus my:px-[clamp(8px,1.6vw,12px)] my:text-[clamp(10.5px,1.5vw,12px)] my:leading-[1.45] warm:border-[#B3934E] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_2px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:border-[#EAB952]/45 dark:bg-[#332A1B] dark:text-[#F6D78F] dark:shadow-[0_2px_0_rgba(0,0,0,0.35)] dark:hover:border-[#EAB952] dark:hover:bg-[#3E321F]"
            >
              <UserIcon className="size-4 shrink-0 max-compact:size-3.5" />
              <span>{text.accountSignInPill}</span>
            </button>
          ) : null}

          <div className="relative z-20 shrink-0" ref={profileControlRef}>
            <button
              ref={profileButtonRef}
              className={`inline-flex min-h-[clamp(36px,3.4vw,44px)] cursor-pointer items-center gap-[clamp(6px,0.65vw,8px)] rounded-full border py-1 pr-[clamp(8px,0.9vw,10px)] pl-1 text-sm font-bold transition-[transform,background,border-color,color,box-shadow] duration-150 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus max-tablet:grid max-tablet:size-[clamp(32px,5vw,40px)] max-tablet:min-h-0 max-tablet:place-items-center max-tablet:p-0.5 ${profileOpen ? 'border-[#ffdc62] bg-[#ffdc62] text-[#1e355e] shadow-[0_3px_0_#e2a832] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] dark:border-[#EAB952] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22]' : 'border-[#dce6f5] bg-[#f6f9ff] text-[#1e355e] hover:border-[#f0cb54] hover:bg-[#fff0b3] hover:text-[#1e355e] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:border-[#A7C098] warm:hover:bg-[#D4E3C8] warm:hover:text-[#2B2623] dark:border-[#f5e5c8]/15 dark:bg-[#24201C] dark:text-[#F3ECE1] dark:hover:border-[#EAB952]/55 dark:hover:bg-[#EAB952]/20 dark:hover:text-[#F5D284]'}`}
              type="button"
              onClick={() => {
                closeSearch()
                onCloseSyncMenu?.()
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
                  onOpenAccount={onOpenAccount}
                  onOpenGarden={() => {
                    onCloseProfile()
                    onNavigate('garden')
                  }}
                  onClose={onCloseProfile}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable search strip for smaller desktop, tablet, and mobile */}
      {compactSearchOpen && (
        <div
          ref={compactSearchRef}
          className={`border-t border-[#e3ecf7] bg-white/98 px-4 py-2.5 ${compactSearchVisibilityClass} warm:border-[#C6A76E] warm:bg-[#F2E6CE]/98 dark:border-[#f5e5c8]/12 dark:bg-[#151311]/98 max-compact:px-2.5 max-compact:py-2`}
        >
          <div className="mx-auto max-w-[680px]">
            <label className="flex h-11 w-full items-center gap-2.5 rounded-full border border-[#cddaf0] bg-[#f6f9ff] px-3.5 text-[#5b7192] focus-within:border-[#315fce] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#315fce]/18 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#73624E] warm:focus-within:border-[#B3934E] warm:focus-within:bg-[#F2E6CE] dark:border-line dark:bg-[#24201C] dark:text-[#B9AEA0] dark:focus-within:border-[#EAB952] max-compact:h-10 max-compact:px-3">
              <SearchIcon className="size-4 shrink-0" />
              <span className="sr-only">{text.openSearch}</span>
              <input
                ref={compactSearchInputRef}
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={text.searchPlaceholder}
                className="w-full min-w-0 border-0 bg-transparent text-sm font-semibold text-ink outline-none placeholder:text-[#6f82a0] focus:outline-none focus-visible:outline-none my:leading-[1.6] warm:text-[#3E3226] warm:placeholder:text-[#73624E]/80 dark:text-[#F3ECE1] dark:placeholder:text-[#9E9284] max-compact:text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={text.clearSearch}
                  className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#dfe8f6] text-[#354c73] transition-colors hover:bg-[#cddbf2] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#332E28] dark:text-[#E7DDD0]"
                >
                  <CloseIcon className="size-3.5" />
                </button>
              )}
            </label>

            {searchQuery.trim() && (
              <SearchResultsDropdown
                className="mt-2 w-full"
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
        </div>
      )}
    </header>
  )
}
