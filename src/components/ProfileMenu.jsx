import { useEffect, useRef, useState } from 'react'
import { ANIMAL_AVATARS, AnimalAvatar, DEFAULT_AVATAR_ID } from './AnimalAvatars.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CloseIcon,
  CoinIcon,
  FeatherPenIcon,
  InfoIcon,
  MoonIcon,
  SparklesIcon,
  SunIcon,
} from './Icons.jsx'

export default function ProfileMenu({
  text,
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  nickname,
  avatarId = DEFAULT_AVATAR_ID,
  totalPoints = 0,
  pointsUnavailable = false,
  onSaveNickname,
  onSelectAvatar,
  onOpenAbout,
  onClose,
}) {
  const [isEditingNickname, setIsEditingNickname] = useState(false)
  const [isPickingAvatar, setIsPickingAvatar] = useState(false)
  const [nicknameDraft, setNicknameDraft] = useState(nickname)
  const [saveState, setSaveState] = useState('idle')
  const nicknameInputRef = useRef(null)
  const trimmedNickname = nickname.trim()

  useEffect(() => {
    setNicknameDraft(nickname)
  }, [nickname])

  useEffect(() => {
    if (isEditingNickname) {
      nicknameInputRef.current?.focus()
      nicknameInputRef.current?.select()
    }
  }, [isEditingNickname])

  const startEditing = () => {
    setNicknameDraft(nickname)
    setSaveState('idle')
    setIsPickingAvatar(false)
    setIsEditingNickname(true)
  }

  const toggleAvatarPicker = () => {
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
      className="absolute top-[calc(100%+10px)] right-0 z-50 max-h-[min(80dvh,560px)] w-[min(352px,calc(100vw-24px))] overflow-y-auto rounded-[24px] border border-[#d6e0f0] bg-[#fffefa] p-4 text-[#23334d] shadow-[0_20px_48px_rgba(20,38,83,0.24)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_18px_44px_rgba(115,98,78,0.24)] dark:border-line dark:bg-[#221F1C] dark:text-[#F3ECE1] dark:shadow-[0_22px_52px_rgba(0,0,0,0.5)] max-compact:p-3.5"
      role="dialog"
      aria-label={text.profileTitle}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={toggleAvatarPicker}
            aria-expanded={isPickingAvatar}
            aria-label={text.profileChooseAvatar}
            title={text.profileChooseAvatar}
            className={`group relative grid size-12 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full ring-2 transition-[transform,box-shadow] hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${isPickingAvatar ? 'ring-[#315fce] warm:ring-[#6b4e24] dark:ring-[#EAB952]' : 'ring-[#d6e0f0] warm:ring-[#C6A76E] dark:ring-[#EAB952]/35'}`}
          >
            <AnimalAvatar avatarId={avatarId} className="size-full" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="m-0 truncate font-story text-[18px] font-extrabold leading-tight">
                {trimmedNickname || text.profileFallbackName}
              </h2>
              {!isEditingNickname && (
                <button
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#d6e0f0] bg-[#f4f7fc] px-2 py-0.5 text-[11px] font-bold text-[#315fce] shadow-[0_2px_0_rgba(49,95,206,0.1)] transition-[transform,background] hover:-translate-y-px hover:bg-[#e7effd] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DBC282] dark:border-line dark:bg-[#2B2723] dark:text-[#F0C86E] dark:hover:bg-[#37312A]"
                  type="button"
                  onClick={startEditing}
                  aria-label={`${text.profileEditNickname}: ${text.profileNickname}`}
                >
                  <FeatherPenIcon className="size-3" />
                  <span>{text.profileEditNickname}</span>
                </button>
              )}
              <button
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold shadow-[0_2px_0_rgba(49,95,206,0.08)] transition-[transform,background] hover:-translate-y-px active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${isPickingAvatar ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F]' : 'border-[#d6e0f0] bg-[#f4f7fc] text-[#315fce] hover:bg-[#e7effd] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DBC282] dark:border-line dark:bg-[#2B2723] dark:text-[#F0C86E] dark:hover:bg-[#37312A]'}`}
                type="button"
                onClick={toggleAvatarPicker}
                aria-expanded={isPickingAvatar}
              >
                <span>{text.profileChangeAvatar}</span>
              </button>
            </div>
            <p className="mt-1 mb-0 text-[11px] leading-4 text-[#64748f] warm:text-[#73624E] dark:text-[#B9AEA0]">
              {text.profileLocal}
            </p>
          </div>
        </div>
        <button
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
          type="button"
          onClick={onClose}
          aria-label={text.closeProfile}
        >
          <CloseIcon className="size-4" />
        </button>
      </header>

      {isPickingAvatar && (
        <div
          className="mt-3 rounded-2xl border border-[#d6e0f0] bg-[#f5f8fe] p-3 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]"
          role="group"
          aria-label={text.profileChooseAvatar}
        >
          <span className="block text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#516380] warm:text-[#73624E] dark:text-[#B9AEA0]">
            {text.profileChooseAvatar}
          </span>
          <div className="mt-2.5 grid grid-cols-4 gap-2">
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
                  className={`relative flex cursor-pointer flex-col items-center gap-1 rounded-2xl border p-1.5 text-center transition-[transform,background,border-color,box-shadow] hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${selected ? 'border-[#315fce] bg-[#e6eeff] shadow-[0_3px_0_rgba(49,95,206,0.2)] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:shadow-[0_3px_0_#95B185] dark:border-[#EAB952] dark:bg-[#3B301C] dark:shadow-[0_3px_0_#A87B22]' : 'border-transparent bg-white/80 hover:border-[#cdd7ea] hover:bg-white warm:bg-[#F2E6CE]/85 warm:hover:border-[#C6A76E] warm:hover:bg-[#F2E6CE] dark:bg-[#221F1C] dark:hover:border-[#f5e5c8]/25 dark:hover:bg-[#312B25]'}`}
                >
                  <span className="relative block size-11 overflow-hidden rounded-full ring-2 ring-white/85 dark:ring-[#171513]/70">
                    <AnimalAvatar avatarId={item.id} className="size-full" />
                  </span>
                  {selected && (
                    <span className="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-[#315fce] text-white warm:bg-[#3E3226] warm:text-[#F2E6CE] dark:bg-[#EAB952] dark:text-[#1D1710]" aria-hidden="true">
                      <CheckCircleIcon className="size-3" />
                    </span>
                  )}
                  <span className="w-full truncate text-[10px] font-bold leading-tight text-[#23334d] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                    {label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {isEditingNickname && (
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

      <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-[#f2d68a] bg-[#fff3cf] px-4 py-3 text-[#5b4111] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:border-[#6A5226] dark:bg-[#332A1B] dark:text-[#F6D78F]">
        <span className="flex items-center gap-2 text-xs font-extrabold">
          <span className="grid size-7 place-items-center rounded-full bg-[#ffdc62] text-[#4a330a] warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#4F3F20] dark:text-[#F6D78F]" aria-hidden="true">
            <CoinIcon className="size-4" />
          </span>
          {text.profileTotalPoints}
        </span>
        <strong className="font-story text-2xl font-extrabold leading-none">{totalPoints}</strong>
      </div>
      {pointsUnavailable && (
        <p className="mt-1.5 mb-0 text-[11px] text-[#a14d44] dark:text-[#ffaaa0]" role="status">
          {text.profilePointsError}
        </p>
      )}

      <div className="mt-3.5 grid gap-3 rounded-2xl border border-[#e2e8f4] bg-[#f6f8fd] p-3.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#64748f] warm:text-[#73624E] dark:text-[#B9AEA0]">
          {text.profilePreferences}
        </span>

        <div className="flex items-center justify-between gap-3" role="group" aria-labelledby="profile-language-label">
          <strong className="text-xs font-extrabold" id="profile-language-label">{text.language}</strong>
          <LanguageSwitcher text={text} language={language} onChange={onLanguageChange} />
        </div>

        <div className="grid gap-2 border-t border-[#e2e8f4] pt-3 warm:border-[#C6A76E] dark:border-line" aria-labelledby="profile-theme-label">
          <strong className="text-xs font-extrabold" id="profile-theme-label">{text.theme}</strong>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={text.theme}>
            <button
              type="button"
              className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'light' ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_3px_0_rgba(49,95,206,0.2)]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA] dark:hover:bg-[#35302B]'}`}
              onClick={() => onThemeChange('light')}
              aria-pressed={theme === 'light'}
            >
              <SunIcon className="size-3.5" />{text.lightTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'warm' ? 'border-[#95B185] bg-[#C6D8B9] text-[#3E3226] shadow-[0_3px_0_#95B185]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA] dark:hover:bg-[#35302B]'}`}
              onClick={() => onThemeChange('warm')}
              aria-pressed={theme === 'warm'}
            >
              <SparklesIcon className="size-3.5" />{text.warmTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'dark' ? 'border-[#EAB952] bg-[#3B301C] text-[#F6D78F] shadow-[0_3px_0_#A87B22]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E]'}`}
              onClick={() => onThemeChange('dark')}
              aria-pressed={theme === 'dark'}
            >
              <MoonIcon className="size-3.5" />{text.darkTheme}
            </button>
          </div>
        </div>
      </div>

      {typeof onOpenAbout === 'function' && (
        <button
          type="button"
          onClick={onOpenAbout}
          className="mt-3 flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[#e2e8f4] bg-[#f6f8fd] px-3.5 py-2.5 text-xs font-extrabold text-[#23334d] transition-[transform,background,border-color] hover:-translate-y-px hover:border-[#315fce]/40 hover:bg-[#edf3ff] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#35302B]"
        >
          <span className="inline-flex items-center gap-2">
            <InfoIcon className="size-4 text-[#315fce] warm:text-[#6B4E24] dark:text-[#EAB952]" />
            <span>{text.aboutNav}</span>
          </span>
          <ArrowRightIcon className="size-3.5 text-muted" />
        </button>
      )}
    </section>
  )
}
