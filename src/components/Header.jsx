import { useEffect, useRef, useState } from 'react'
import ProfileMenu from './ProfileMenu.jsx'
import {
  BookOpenIcon,
  ChevronDownIcon,
  ClockBookIcon,
  FeatherPenIcon,
  HelpCircleIcon,
  SparklesIcon,
  UserIcon,
} from './Icons.jsx'
import { getTotalPoints, POINTS_UPDATED_EVENT } from '../lib/points.js'

const navItems = [
  { id: 'library', label: 'readNav', Icon: BookOpenIcon },
  { id: 'quiz', label: 'quizNav', Icon: HelpCircleIcon },
  { id: 'myStories', label: 'createNav', Icon: FeatherPenIcon },
  { id: 'progress', label: 'readingNav', Icon: ClockBookIcon },
]

export default function Header({
  text,
  section,
  isStoryOpen,
  offlineStatus,
  profileOpen,
  profileName = '',
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  onSaveNickname,
  onCloseProfile,
  onToggleProfile,
  onNavigate,
}) {
  const profileControlRef = useRef(null)
  const profileButtonRef = useRef(null)
  const [totalPoints, setTotalPoints] = useState(0)
  const [pointsUnavailable, setPointsUnavailable] = useState(false)
  const trimmedName = profileName.trim()
  const offlineLabel = {
    preparing: text.offlinePreparing,
    ready: text.offlineSaved,
    partial: text.offlinePartial,
    unsupported: text.offlineUnsupported,
  }[offlineStatus] || text.brandSub

  useEffect(() => {
    let active = true
    const loadPoints = () => {
      getTotalPoints()
        .then((points) => {
          if (!active) return
          setTotalPoints(points)
          setPointsUnavailable(false)
        })
        .catch(() => {
          if (active) setPointsUnavailable(true)
        })
    }
    const handlePointsUpdated = (event) => {
      const nextPoints = Number(event.detail?.totalPoints)
      if (Number.isFinite(nextPoints)) {
        setTotalPoints(nextPoints)
        setPointsUnavailable(false)
      } else {
        loadPoints()
      }
    }

    loadPoints()
    window.addEventListener(POINTS_UPDATED_EVENT, handlePointsUpdated)
    return () => {
      active = false
      window.removeEventListener(POINTS_UPDATED_EVENT, handlePointsUpdated)
    }
  }, [profileOpen])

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
    <header className="sticky top-0 z-30 border-b border-white/20 bg-[#56a4e8] transition-colors duration-700 ease-in-out warm:border-[#D9BC83] warm:bg-[#FFF8E9] dark:border-line dark:bg-[#142653]">
      <div className="grid min-h-[78px] w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-5 px-7 max-wide:gap-3 max-wide:px-5 max-tablet:flex max-tablet:min-h-0 max-tablet:flex-wrap max-tablet:items-center max-tablet:justify-between max-tablet:gap-x-3 max-tablet:gap-y-2 max-tablet:px-4 max-tablet:pt-3 max-tablet:pb-2">
        <button className="inline-flex min-h-12 min-w-0 justify-self-start cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent p-0 text-left" type="button" onClick={() => onNavigate('home')} aria-label={`${text.home}: ${text.brand}`}>
          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#fff0b2] shadow-[0_5px_14px_rgba(45,74,139,0.14)] warm:border warm:border-[#D9BC83] warm:bg-[#F0DFAE] warm:shadow-[0_4px_10px_rgba(133,116,95,0.14)] max-tablet:size-10" aria-hidden="true"><img className="block size-full" src="/storybook.svg" alt="" /></span>
          <span className="grid min-w-0 leading-[1.15] text-white warm:text-[#3E3226]"><strong className="truncate font-story text-[17px] tracking-[-0.025em] max-compact:text-[15px]">{text.brand}</strong><small className="mt-1 truncate text-xs text-white/85 warm:text-[#85745F] max-compact:text-[11px]" role="status" aria-live="polite">{offlineLabel}</small></span>
        </button>

        <nav className="flex items-center justify-center justify-self-center gap-1 rounded-full bg-[#f1f4fa] p-1 warm:border warm:border-[#D9BC83]/70 warm:bg-[#F5E6C8] dark:bg-[#252f47] max-tablet:order-3 max-tablet:grid max-tablet:w-full max-tablet:grid-cols-4 max-tablet:rounded-2xl max-tablet:p-1" aria-label={text.navLabel}>
          {navItems.map((item) => {
            const isActive = section === item.id && !isStoryOpen
            const navStateClasses = isActive
              ? 'bg-[#ffdc62] text-[#253b69] shadow-[0_3px_0_#e9a942] warm:bg-[#D4E4C8] warm:text-[#3E3226] warm:shadow-[0_3px_0_#A5C096] dark:bg-[#ffdc62] dark:text-[#253b69]'
              : 'bg-transparent text-[#405575] hover:bg-white/75 hover:text-[#243d78] warm:text-[#3E3226] warm:hover:bg-[#FFF8E9] warm:hover:text-[#2B2623] dark:text-[#dce6ff] dark:hover:bg-white/15'

            return (
              <button
                className={`inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-0 px-5 py-2.5 text-[14px] font-bold transition-[transform,background,color] duration-150 active:scale-[0.97] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus max-wide:px-4 max-tablet:rounded-xl max-tablet:px-2 max-tablet:py-2 max-tablet:text-[13px] max-compact:min-h-[54px] max-compact:flex-col max-compact:gap-0.5 max-compact:whitespace-normal max-compact:text-[11px] ${navStateClasses}`}
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.Icon className="size-[18px] max-compact:size-[17px]" />
                <span className="leading-none max-compact:leading-tight">{text[item.label]}</span>
              </button>
            )
          })}
        </nav>

        <div className="relative z-20 shrink-0 justify-self-end max-tablet:ml-auto" ref={profileControlRef}>
          <button
            ref={profileButtonRef}
            className={`inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full border py-1.5 pr-3.5 pl-1.5 text-sm font-bold transition-[transform,background,border-color,color] duration-150 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus max-tablet:grid max-tablet:size-11 max-tablet:min-h-0 max-tablet:place-items-center max-tablet:p-0 ${profileOpen ? 'border-[#ffdc62] bg-[#ffdc62] text-[#253b69] shadow-[0_3px_0_#e9a942] warm:border-[#A5C096] warm:bg-[#D4E4C8] warm:text-[#3E3226] warm:shadow-[0_3px_0_#A5C096] dark:border-[#ffdc62] dark:bg-[#ffdc62] dark:text-[#253b69]' : 'border-white/45 bg-white/15 text-white hover:bg-white/25 warm:border-[#D9BC83] warm:bg-[#F5E6C8] warm:text-[#3E3226] warm:hover:bg-[#F0DFAE] dark:border-white/25 dark:bg-white/10 dark:hover:bg-white/20'}`}
            type="button"
            onClick={onToggleProfile}
            aria-label={profileOpen ? text.closeProfile : text.openProfile}
            aria-expanded={profileOpen}
            aria-controls="navigation-profile-menu"
          >
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-extrabold max-tablet:size-full ${profileOpen ? 'bg-[#253b69] text-[#ffdc62] warm:bg-[#3E3226] warm:text-[#FFF8E9]' : 'bg-white/25 text-white warm:bg-[#E8D39A] warm:text-[#3E3226] dark:bg-white/15'}`}
              aria-hidden="true"
            >
              {trimmedName
                ? trimmedName.slice(0, 1).toLocaleUpperCase()
                : <UserIcon className="size-5" />}
            </span>
            <span className="max-w-[116px] truncate leading-none max-tablet:hidden">
              {trimmedName || text.profileShort}
            </span>
            {!pointsUnavailable && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-extrabold leading-none max-wide:hidden ${profileOpen ? 'bg-[#253b69]/12 text-[#253b69] warm:bg-[#3E3226]/12 warm:text-[#3E3226]' : 'bg-[#ffdc62] text-[#253b69] warm:bg-[#E8D39A] warm:text-[#3E3226]'}`}
                aria-hidden="true"
              >
                <SparklesIcon className="size-3.5" />
                <span>{totalPoints}</span>
              </span>
            )}
            <ChevronDownIcon className={`size-4 transition-transform duration-150 max-tablet:hidden ${profileOpen ? 'rotate-180' : ''}`} />
          </button>

          {profileOpen && (
            <div id="navigation-profile-menu">
              <ProfileMenu
                text={text}
                language={language}
                onLanguageChange={onLanguageChange}
                theme={theme}
                onThemeChange={onThemeChange}
                nickname={profileName}
                totalPoints={totalPoints}
                pointsUnavailable={pointsUnavailable}
                onSaveNickname={onSaveNickname}
                onClose={onCloseProfile}
              />
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
