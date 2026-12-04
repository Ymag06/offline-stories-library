import { useEffect, useRef, useState } from 'react'
import { ANIMAL_AVATARS, AnimalAvatar, DEFAULT_AVATAR_ID } from './AnimalAvatars.jsx'
import FoxMascot from './FoxMascot.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import {
  CheckCircleIcon,
  ChevronRightIcon,
  CloseIcon,
  FeatherPenIcon,
  MoonIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SproutIcon,
  SunIcon,
  UserIcon,
} from './Icons.jsx'
import { GARDEN_REWARD_PROGRESSION } from '../data/gardenCatalog.js'

const FONT_PREVIEW_FAMILIES = {
  sans: '"Nunito", "Noto Sans Myanmar", system-ui, -apple-system, "Segoe UI", "Myanmar Text", "Pyidaungsu", sans-serif',
  serif: '"Lora", "Noto Serif Myanmar", Georgia, "Myanmar Text", "Pyidaungsu", serif',
}

export default function ProfileMenu({
  text,
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  fontStyle = 'sans',
  onFontChange,
  nickname,
  avatarId = DEFAULT_AVATAR_ID,
  completedLearningCount = 0,
  gardenUnavailable = false,
  onSaveNickname,
  onSelectAvatar,
  authUser = null,
  syncStatus = 'idle',
  onOpenAccount,
  onOpenGarden,
  canInstallPwa = false,
  isInstalledPwa = false,
  onInstallPwa,
  offlineStatus = 'idle',
  isOnline = true,
  onClose,
}) {
  const [isEditingNickname, setIsEditingNickname] = useState(false)
  const [isPickingAvatar, setIsPickingAvatar] = useState(false)
  const [nicknameDraft, setNicknameDraft] = useState(nickname)
  const [saveState, setSaveState] = useState('idle')
  const nicknameInputRef = useRef(null)
  const isGuest = !authUser
  const trimmedNickname = nickname.trim()
  const displayAvatar = isGuest ? DEFAULT_AVATAR_ID : avatarId
  const displayName = isGuest ? text.profileGuestName : (trimmedNickname || text.profileFallbackName)

  useEffect(() => {
    setNicknameDraft(nickname)
  }, [nickname])

  useEffect(() => {
    if (isGuest) {
      setIsEditingNickname(false)
      setIsPickingAvatar(false)
    }
  }, [isGuest])

  useEffect(() => {
    if (isEditingNickname) {
      nicknameInputRef.current?.focus()
      nicknameInputRef.current?.select()
    }
  }, [isEditingNickname])

  const startEditing = () => {
    if (isGuest) return
    setNicknameDraft(nickname)
    setSaveState('idle')
    setIsPickingAvatar(false)
    setIsEditingNickname(true)
  }

  const toggleAvatarPicker = () => {
    if (isGuest) return
    setIsEditingNickname(false)
    setIsPickingAvatar((open) => !open)
  }

  const cancelEditing = () => {
    setNicknameDraft(nickname)
    setSaveState('idle')
    setIsEditingNickname(false)
  }

  const submitNickname = (event) => {
    event.preventDefault()
    const saved = onSaveNickname(nicknameDraft)
    if (saved) {
      setSaveState('saved')
      setIsEditingNickname(false)
    } else {
      setSaveState('error')
    }
  }

  const chooseAvatar = (nextAvatarId) => {
    onSelectAvatar?.(nextAvatarId)
  }

  return (
    <section
      className="absolute top-[calc(100%+8px)] right-0 z-50 max-h-[calc(100dvh-84px)] w-[min(clamp(292px,88vw,368px),calc(100vw-20px))] overflow-y-auto rounded-[clamp(18px,3vw,22px)] border border-[#d6e0f0] bg-[#fffefa] p-3.5 text-[#1f304d] shadow-[0_20px_48px_rgba(20,38,83,0.24)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#35291E] warm:shadow-[0_18px_44px_rgba(115,98,78,0.24)] dark:border-line dark:bg-[#221F1C] dark:text-[#F5EFE6] dark:shadow-[0_22px_52px_rgba(0,0,0,0.5)]"
      role="dialog"
      aria-label={text.profileTitle}
    >
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {isGuest ? (
            <span
              className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full ring-2 ring-[#d6e0f0] warm:ring-[#C6A76E] dark:ring-[#EAB952]/35"
              aria-hidden="true"
            >
              <AnimalAvatar avatarId={displayAvatar} className="size-full" />
            </span>
          ) : (
            <button
              type="button"
              onClick={toggleAvatarPicker}
              aria-expanded={isPickingAvatar}
              aria-label={text.profileChooseAvatar}
              title={text.profileChooseAvatar}
              className={`group relative grid size-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full ring-2 transition-[transform,box-shadow] hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${isPickingAvatar ? 'ring-[#315fce] warm:ring-[#6b4e24] dark:ring-[#EAB952]' : 'ring-[#d6e0f0] warm:ring-[#C6A76E] dark:ring-[#EAB952]/35'}`}
            >
              <AnimalAvatar avatarId={displayAvatar} className="size-full" />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-[clamp(4px,1vw,6px)]">
              <h2 className="m-0 truncate font-story text-[clamp(14.5px,2.4vw,18px)] font-extrabold leading-tight my:py-0.5 my:leading-[1.45]">
                {displayName}
              </h2>
              {isGuest ? (
                <span className="inline-flex shrink-0 items-center rounded-full border border-[#d6e0f0] bg-[#f4f7fc] px-2 py-0.5 text-[10px] font-extrabold text-[#516380] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#5B4631] dark:border-line dark:bg-[#2B2723] dark:text-[#C7BEB1]">
                  {text.profileGuestBadge}
                </span>
              ) : (
                <>
                  {!isEditingNickname && (
                    <button
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#d6e0f0] bg-[#f4f7fc] px-[clamp(6px,1.2vw,8px)] py-0.5 text-[clamp(10px,1.5vw,11px)] font-bold text-[#315fce] shadow-[0_2px_0_rgba(49,95,206,0.1)] transition-[transform,background] hover:-translate-y-px hover:bg-[#e7effd] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DBC282] dark:border-line dark:bg-[#2B2723] dark:text-[#F0C86E] dark:hover:bg-[#37312A]"
                      type="button"
                      onClick={startEditing}
                      aria-label={`${text.profileEditNickname}: ${text.profileNickname}`}
                    >
                      <FeatherPenIcon className="size-3" />
                      <span>{text.profileEditNickname}</span>
                    </button>
                  )}
                  <button
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-[clamp(6px,1.2vw,8px)] py-0.5 text-[clamp(10px,1.5vw,11px)] font-bold shadow-[0_2px_0_rgba(49,95,206,0.08)] transition-[transform,background] hover:-translate-y-px active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${isPickingAvatar ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F]' : 'border-[#d6e0f0] bg-[#f4f7fc] text-[#315fce] hover:bg-[#e7effd] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DBC282] dark:border-line dark:bg-[#2B2723] dark:text-[#F0C86E] dark:hover:bg-[#37312A]'}`}
                    type="button"
                    onClick={toggleAvatarPicker}
                    aria-expanded={isPickingAvatar}
                  >
                    <span>{text.profileChangeAvatar}</span>
                  </button>
                </>
              )}
            </div>
            <p className="mt-1 mb-0 text-xs font-medium leading-[1.45] text-[#4b5e7c] my:leading-[1.7] warm:text-[#5B4631] dark:text-[#CFC4B5]">
              {isGuest ? text.profileLocal : text.profileCloudSynced}
            </p>
          </div>
        </div>
        <button
          className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
          type="button"
          onClick={onClose}
          aria-label={text.closeProfile}
        >
          <CloseIcon className="size-3.5" />
        </button>
      </header>

      {isGuest && typeof onOpenAccount === 'function' && (
        <div className="mt-2.5 grid gap-2 rounded-2xl border border-[#cfe0fa] bg-[#f4f8ff] p-3 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-[#EAB952]/35 dark:bg-[#2A251F]">
          <p className="m-0 text-[13px] font-bold leading-[1.5] text-[#273c61] my:leading-[1.75] warm:text-[#443220] dark:text-[#EAE0D2]">
            {text.profileGuestSignInLink}
          </p>
          <button
            type="button"
            onClick={() => {
              onClose?.()
              onOpenAccount('signUp')
            }}
            className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 bg-[#315fce] px-3 py-1.5 text-[13px] font-extrabold text-white shadow-[0_2px_0_#224499] transition-[transform,background] hover:-translate-y-px hover:bg-[#264eaf] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:bg-[#DBC282] warm:text-[#35291E] warm:shadow-[0_2px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22] dark:hover:bg-[#F2C666]"
          >
            <UserIcon className="size-4 shrink-0" />
            <span>{text.accountSignUpCta}</span>
          </button>
          <p className="m-0 flex flex-wrap items-center justify-center gap-1.5 text-center text-xs font-bold text-[#445674] my:leading-[1.7] warm:text-[#574430] dark:text-[#D5C9B9]">
            <span>{text.accountAlreadyHaveAccountPrompt}</span>
            <button
              type="button"
              onClick={() => {
                onClose?.()
                onOpenAccount('signIn')
              }}
              className="cursor-pointer border-0 bg-transparent p-0 text-xs font-extrabold text-[#2a54bd] underline decoration-[#2a54bd]/50 underline-offset-2 transition-colors hover:text-[#1c3d94] warm:text-[#5E411A] warm:decoration-[#5E411A]/50 warm:hover:text-[#35291E] dark:text-[#F4CE74] dark:decoration-[#F4CE74]/50 dark:hover:text-[#FFE39F]"
            >
              {text.accountAlreadyHaveAccountAction}
            </button>
          </p>
        </div>
      )}

      {!isGuest && isPickingAvatar && (
        <div
          className="mt-[clamp(8px,1.6vw,12px)] rounded-2xl border border-[#d6e0f0] bg-[#f5f8fe] p-[clamp(8px,1.8vw,12px)] warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]"
          role="group"
          aria-label={text.profileChooseAvatar}
        >
          <span className="block text-[clamp(10px,1.5vw,11px)] font-extrabold uppercase tracking-[0.04em] text-[#516380] warm:text-[#73624E] dark:text-[#B9AEA0]">
            {text.profileChooseAvatar}
          </span>
          <div className="mt-2 grid grid-cols-4 gap-[clamp(5px,1.2vw,8px)]">
            {ANIMAL_AVATARS.map((item) => {
              const selected = item.id === avatarId
              const label = item.label[language] || item.label.en
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => chooseAvatar(item.id)}
                  aria-pressed={selected}
                  aria-label={label}
                  className={`relative flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-[clamp(4px,1vw,6px)] text-center transition-[transform,background,border-color,box-shadow] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${selected ? 'border-[#315fce] bg-[#e6eeff] shadow-[0_3px_0_rgba(49,95,206,0.2)] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:shadow-[0_3px_0_#95B185] dark:border-[#EAB952] dark:bg-[#3B301C] dark:shadow-[0_3px_0_#A87B22]' : 'border-transparent bg-white/80 hover:border-[#cdd7ea] hover:bg-white warm:bg-[#F2E6CE]/85 warm:hover:border-[#C6A76E] warm:hover:bg-[#F2E6CE] dark:bg-[#221F1C] dark:hover:border-[#f5e5c8]/25 dark:hover:bg-[#312B25]'}`}
                >
                  <span className="relative block size-[clamp(32px,6vw,44px)] overflow-hidden rounded-full ring-2 ring-white/85 dark:ring-[#171513]/70">
                    <AnimalAvatar avatarId={item.id} className="size-full" />
                  </span>
                  {selected && (
                    <span className="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-[#315fce] text-white warm:bg-[#3E3226] warm:text-[#F2E6CE] dark:bg-[#EAB952] dark:text-[#1D1710]" aria-hidden="true">
                      <CheckCircleIcon className="size-3" />
                    </span>
                  )}
                  <span className="w-full truncate text-[clamp(9.5px,1.4vw,10px)] font-bold leading-tight text-[#23334d] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                    {label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {!isGuest && isEditingNickname && (
        <form className="mt-3 grid gap-2 rounded-2xl border border-[#d6e0f0] bg-[#f5f8fe] p-3 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]" onSubmit={submitNickname}>
          <label className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#516380] warm:text-[#73624E] dark:text-[#B9AEA0]" htmlFor="profile-nickname">
            {text.profileNickname}
          </label>
          <input
            ref={nicknameInputRef}
            className="min-h-10 w-full rounded-xl border border-[#cdd7ea] bg-white px-3 text-sm text-[#23334d] outline-none focus:border-[#315fce] focus:ring-2 focus:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:focus:border-[#B3934E] warm:focus:ring-[#DBC282]/50 dark:border-line dark:bg-[#1A1816] dark:text-[#F3ECE1] dark:focus:border-[#EAB952] dark:focus:ring-[#EAB952]/25"
            id="profile-nickname"
            type="text"
            autoComplete="nickname"
            maxLength={24}
            value={nicknameDraft}
            placeholder={text.profilePlaceholder}
            onChange={(event) => {
              setNicknameDraft(event.target.value)
              setSaveState('idle')
            }}
          />
          <div className="flex items-center justify-end gap-2">
            <button
              className="min-h-9 cursor-pointer rounded-xl border border-[#cdd7ea] bg-white px-3 text-xs font-bold text-[#495a78] transition-colors hover:bg-[#edf2fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#332E29] dark:text-[#E7DDD0] dark:hover:bg-[#3F3933]"
              type="button"
              onClick={cancelEditing}
            >
              {text.cancel}
            </button>
            <button
              className="min-h-9 cursor-pointer rounded-xl border-0 bg-[#315fce] px-4 text-xs font-extrabold text-white shadow-[0_3px_0_#224499] transition-[transform,background] hover:-translate-y-px hover:bg-[#264eaf] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_3px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] dark:hover:bg-[#F2C666]"
              type="submit"
            >
              {text.profileSaveNickname}
            </button>
          </div>
          {saveState === 'error' && (
            <p className="m-0 text-[11px] font-semibold text-[#a14d44] dark:text-[#ffaaa0]" role="status">
              {text.profileNicknameSaveError}
            </p>
          )}
        </form>
      )}

      {!isEditingNickname && saveState === 'saved' && (
        <p className="mt-2.5 mb-0 rounded-xl bg-[#e8f6ee] px-3 py-1.5 text-[11px] font-semibold text-[#236943] dark:bg-[#24362B] dark:text-[#A9DFBA]" role="status">
          {text.profileNicknameSaved}
        </p>
      )}

      <div className="mt-2.5 grid gap-2 rounded-2xl border border-[#b9e1c4] bg-[#ecf9ef] p-3 text-[#1b5030] warm:border-[#95B185] warm:bg-[#DFCA9E]/85 warm:text-[#35291E] dark:border-[#3A5C44] dark:bg-[#223226] dark:text-[#B9EBCA]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FoxMascot
              pose={isGuest ? 'encouraging' : 'gardening'}
              className="size-12 shrink-0"
              loading="eager"
            />
            <span className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-extrabold leading-snug my:leading-[1.6]">
              <SproutIcon className="size-4 shrink-0" />
              <span>{text.profileLearningGardenTitle}</span>
            </span>
          </div>
          <strong className="shrink-0 font-story text-[17px] font-extrabold leading-none">
            {Math.min(completedLearningCount, GARDEN_REWARD_PROGRESSION.length)}
            <span className="text-xs font-bold opacity-75"> / {GARDEN_REWARD_PROGRESSION.length}</span>
          </strong>
        </div>
        {typeof onOpenGarden === 'function' && (
          <button
            type="button"
            onClick={onOpenGarden}
            className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#9fd4ae] bg-white/95 px-3 py-1.5 text-[13px] font-extrabold text-[#1b5633] shadow-[0_2px_0_rgba(31,98,58,0.12)] transition-[transform,background,box-shadow] hover:-translate-y-px hover:bg-white active:translate-y-px active:shadow-none warm:border-[#8BA879] warm:bg-[#F2E6CE] warm:text-[#35291E] warm:shadow-[0_2px_0_#95B185] warm:hover:bg-[#FAF1DE] dark:border-[#3A5C44] dark:bg-[#19241C] dark:text-[#B9EBCA] dark:hover:bg-[#202F24]"
          >
            <span>{text.visitYourGarden}</span>
            <ChevronRightIcon className="size-4 shrink-0" />
          </button>
        )}
      </div>
      {gardenUnavailable && (
        <p className="mt-1 mb-0 text-xs text-[#a14d44] dark:text-[#ffaaa0]" role="status">
          {text.gardenLoadError}
        </p>
      )}

      <div className="mt-2.5 grid gap-2.5 rounded-2xl border border-[#e2e8f4] bg-[#f6f8fd] p-3 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#4a5c7a] warm:text-[#574430] dark:text-[#CFC4B5]">
          {text.profilePreferences}
        </span>

        <div className="flex items-center justify-between gap-2" role="group" aria-labelledby="profile-language-label">
          <strong className="text-[13px] font-extrabold" id="profile-language-label">{text.language}</strong>
          <LanguageSwitcher text={text} language={language} onChange={onLanguageChange} />
        </div>

        <div className="grid gap-1.5 border-t border-[#e2e8f4] pt-2.5 warm:border-[#C6A76E] dark:border-line" aria-labelledby="profile-theme-label">
          <strong className="text-[13px] font-extrabold" id="profile-theme-label">{text.theme}</strong>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={text.theme}>
            <button
              type="button"
              className={`inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'light' ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_2px_0_rgba(49,95,206,0.2)]' : 'border-[#d6e0f0] bg-white text-[#445674] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#35291E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:text-[#E2D8CA] dark:hover:bg-[#35302B]'}`}
              onClick={() => onThemeChange('light')}
              aria-pressed={theme === 'light'}
            >
              <SunIcon className="size-3.5 shrink-0" />{text.lightTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'warm' ? 'border-[#95B185] bg-[#C6D8B9] text-[#35291E] shadow-[0_2px_0_#95B185]' : 'border-[#d6e0f0] bg-white text-[#445674] hover:bg-[#edf2fb] dark:border-line dark:bg-[#221F1C] dark:text-[#E2D8CA] dark:hover:bg-[#35302B]'}`}
              onClick={() => onThemeChange('warm')}
              aria-pressed={theme === 'warm'}
            >
              <SparklesIcon className="size-3.5 shrink-0" />{text.warmTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'dark' ? 'border-[#EAB952] bg-[#3B301C] text-[#F6D78F] shadow-[0_2px_0_#A87B22]' : 'border-[#d6e0f0] bg-white text-[#445674] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#35291E] warm:hover:bg-[#DFCA9E]'}`}
              onClick={() => onThemeChange('dark')}
              aria-pressed={theme === 'dark'}
            >
              <MoonIcon className="size-3.5 shrink-0" />{text.darkTheme}
            </button>
          </div>
        </div>

        {typeof onFontChange === 'function' && (
          <div className="grid gap-1.5 border-t border-[#e2e8f4] pt-2.5 warm:border-[#C6A76E] dark:border-line" aria-labelledby="profile-font-label">
            <strong className="text-[13px] font-extrabold" id="profile-font-label">{text.fontPreference}</strong>
            <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={text.fontPreference}>
              <button
                type="button"
                style={{ fontFamily: FONT_PREVIEW_FAMILIES.sans }}
                className={`inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${
                  fontStyle === 'sans'
                    ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_2px_0_rgba(49,95,206,0.2)] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#35291E] warm:shadow-[0_2px_0_#95B185] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F] dark:shadow-[0_2px_0_#A87B22]'
                    : 'border-[#d6e0f0] bg-white text-[#445674] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#35291E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:text-[#E2D8CA] dark:hover:bg-[#35302B]'
                }`}
                onClick={() => onFontChange('sans')}
                aria-pressed={fontStyle === 'sans'}
              >
                {text.fontSans}
              </button>
              <button
                type="button"
                style={{ fontFamily: FONT_PREVIEW_FAMILIES.serif }}
                className={`inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${
                  fontStyle === 'serif'
                    ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_2px_0_rgba(49,95,206,0.2)] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#35291E] warm:shadow-[0_2px_0_#95B185] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F] dark:shadow-[0_2px_0_#A87B22]'
                    : 'border-[#d6e0f0] bg-white text-[#445674] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#35291E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:text-[#E2D8CA] dark:hover:bg-[#35302B]'
                }`}
                onClick={() => onFontChange('serif')}
                aria-pressed={fontStyle === 'serif'}
              >
                {text.fontSerif}
              </button>
            </div>
          </div>
        )}
      </div>

      {typeof onOpenAccount === 'function' && (
        <button
          type="button"
          onClick={() => {
            onClose?.()
            onOpenAccount()
          }}
          className="mt-2.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[#d6e0f0] bg-[#f4f7fe] px-3 py-2.5 text-left transition-colors hover:border-[#315fce]/45 hover:bg-[#eaf0fd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:hover:bg-[#342F2A]"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-[#315fce] shadow-[0_2px_0_rgba(49,95,206,0.08)] warm:bg-[#F2E6CE] warm:text-[#35291E] dark:bg-[#221F1C] dark:text-[#EAB952]"
              aria-hidden="true"
            >
              <ShieldCheckIcon className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-extrabold leading-tight text-[#1e355e] my:leading-[1.55] warm:text-[#35291E] dark:text-[#F5EFE6]">
                {text.accountAndBackupTitle}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-bold text-[#465a7b] my:leading-[1.6] warm:text-[#5B4631] dark:text-[#CFC4B5]">
                {authUser ? (
                  <>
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
                    <span className="truncate">
                      {syncStatus === 'syncing'
                        ? text.cloudSyncSyncing
                        : syncStatus === 'offline'
                          ? (text.cloudSyncOfflineShort || text.cloudSyncOffline)
                          : syncStatus === 'error'
                            ? (text.cloudSyncErrorShort || text.cloudSyncError)
                            : text.cloudSyncSynced}
                      {authUser.email ? ` · ${authUser.email}` : ''}
                    </span>
                  </>
                ) : (
                  <span className="truncate">{text.accountAndBackupGuestHint}</span>
                )}
              </span>
            </span>
          </span>
          <ChevronRightIcon className="size-4 shrink-0 text-[#465a7b] warm:text-[#5B4631] dark:text-[#CFC4B5]" />
        </button>
      )}

      {(canInstallPwa || isInstalledPwa || offlineStatus === 'ready' || !isOnline) && (
        <div className="mt-2.5 flex flex-col gap-2 rounded-2xl border border-[#cde3d2] bg-[#eef8f1] px-3 py-2.5 warm:border-[#9AB589] warm:bg-[#DFECCF]/85 dark:border-[#36523E] dark:bg-[#1D2A21]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1b5a34] my:leading-[1.6] warm:text-[#2B3B24] dark:text-[#B9EBCA]">
              <span className="size-2 shrink-0 rounded-full bg-[#2a9d5c] dark:bg-[#7ED9A1]" aria-hidden="true" />
              <span>{!isOnline ? text.offlineActiveNow : isInstalledPwa ? text.pwaInstalledBadge : text.offlineSaved}</span>
            </span>
          </div>
          {canInstallPwa && typeof onInstallPwa === 'function' && (
            <button
              type="button"
              onClick={() => onInstallPwa()}
              className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-[#2f8f5b] px-3 py-1 text-[13px] font-extrabold text-white shadow-[0_2px_0_#206941] transition-[transform,background] hover:bg-[#277b4d] active:translate-y-px warm:bg-[#3A7D56] warm:shadow-[0_2px_0_#26563B] warm:hover:bg-[#316B49] dark:bg-[#4B9B6C] dark:text-[#0F1B14] dark:hover:bg-[#5CAE7E]"
            >
              <SparklesIcon className="size-4 shrink-0" />
              <span>{text.pwaInstallButton}</span>
            </button>
          )}
        </div>
      )}
    </section>
  )
}
