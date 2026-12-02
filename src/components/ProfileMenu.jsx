import { useEffect, useRef, useState } from 'react'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import {
  CloseIcon,
  FeatherPenIcon,
  MoonIcon,
  SparklesIcon,
  SunIcon,
  UserIcon,
} from './Icons.jsx'

export default function ProfileMenu({
  text,
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  nickname,
  totalPoints = 0,
  pointsUnavailable = false,
  onSaveNickname,
  onClose,
}) {
  const [isEditingNickname, setIsEditingNickname] = useState(false)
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
    setIsEditingNickname(true)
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

  return (
    <section
      className="absolute top-[calc(100%+10px)] right-0 z-50 max-h-[min(80dvh,560px)] w-[min(352px,calc(100vw-24px))] overflow-y-auto rounded-[24px] border border-[#d6e0f0] bg-[#fffefa] p-4 text-[#23334d] shadow-[0_20px_48px_rgba(20,38,83,0.24)] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:shadow-[0_18px_44px_rgba(133,116,95,0.24)] dark:border-line dark:bg-[#1e273c] dark:text-[#eef3ff] max-compact:p-3.5"
      role="dialog"
      aria-label={text.profileTitle}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span
            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#e6eeff] text-lg font-extrabold text-[#315fce] shadow-[inset_0_0_0_1px_rgba(49,95,206,0.14)] warm:bg-[#F0DFAE] warm:text-[#3E3226] warm:shadow-[inset_0_0_0_1px_#D9BC83] dark:bg-[#2d3d61] dark:text-[#dce6ff]"
            aria-hidden="true"
          >
            {trimmedNickname
              ? trimmedNickname.slice(0, 1).toLocaleUpperCase()
              : <UserIcon className="size-6" />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="m-0 truncate font-story text-[18px] font-extrabold leading-tight">
                {trimmedNickname || text.profileFallbackName}
              </h2>
              {!isEditingNickname && (
                <button
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[#d6e0f0] bg-[#f4f7fc] px-2.5 py-1 text-[11px] font-bold text-[#315fce] shadow-[0_2px_0_rgba(49,95,206,0.1)] transition-[transform,background] hover:-translate-y-px hover:bg-[#e7effd] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#D9BC83] warm:bg-[#F5E6C8] warm:text-[#3E3226] warm:hover:bg-[#E8D39A] dark:border-line dark:bg-[#2a3652] dark:text-[#a8c3ff] dark:hover:bg-[#354466]"
                  type="button"
                  onClick={startEditing}
                  aria-label={`${text.profileEditNickname}: ${text.profileNickname}`}
                >
                  <FeatherPenIcon className="size-3" />
                  <span>{text.profileEditNickname}</span>
                </button>
              )}
            </div>
            <p className="mt-1 mb-0 text-[11px] leading-4 text-[#64748f] warm:text-[#85745F] dark:text-[#b4c0d8]">
              {text.profileLocal}
            </p>
          </div>
        </div>
        <button
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#D9BC83] warm:bg-[#F5E6C8] warm:text-[#3E3226] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#29334a] dark:text-white dark:hover:bg-[#35425f]"
          type="button"
          onClick={onClose}
          aria-label={text.closeProfile}
        >
          <CloseIcon className="size-4" />
        </button>
      </header>

      {isEditingNickname && (
        <form className="mt-3 grid gap-2 rounded-2xl border border-[#d6e0f0] bg-[#f5f8fe] p-3 warm:border-[#D9BC83] warm:bg-[#F5E6C8] dark:border-line dark:bg-[#253048]" onSubmit={submitNickname}>
          <label className="text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#516380] warm:text-[#85745F] dark:text-[#b7c5e0]" htmlFor="profile-nickname">
            {text.profileNickname}
          </label>
          <input
            ref={nicknameInputRef}
            className="min-h-10 w-full rounded-xl border border-[#cdd7ea] bg-white px-3 text-sm text-[#23334d] outline-none focus:border-[#315fce] focus:ring-2 focus:ring-[#315fce]/20 warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:focus:border-[#C7AA63] warm:focus:ring-[#E8D39A]/50 dark:border-line dark:bg-[#171f31] dark:text-[#eef3ff]"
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
              className="min-h-9 cursor-pointer rounded-xl border border-[#cdd7ea] bg-white px-3 text-xs font-bold text-[#495a78] transition-colors hover:bg-[#edf2fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#2b3752] dark:text-[#dbe5ff] dark:hover:bg-[#364465]"
              type="button"
              onClick={cancelEditing}
            >
              {text.cancel}
            </button>
            <button
              className="min-h-9 cursor-pointer rounded-xl border-0 bg-[#315fce] px-4 text-xs font-extrabold text-white shadow-[0_3px_0_#224499] transition-[transform,background] hover:-translate-y-px hover:bg-[#264eaf] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:bg-[#E8D39A] warm:text-[#3E3226] warm:shadow-[0_3px_0_#C7AA63] warm:hover:bg-[#DFC684]"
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
        <p className="mt-2.5 mb-0 rounded-xl bg-[#e8f6ee] px-3 py-1.5 text-[11px] font-semibold text-[#236943] dark:bg-[#1f3b2e] dark:text-[#9ee0b5]" role="status">
          {text.profileNicknameSaved}
        </p>
      )}

      <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl border border-[#f2d68a] bg-[#fff3cf] px-4 py-3 text-[#5b4111] dark:border-[#6a5628] dark:bg-[#3c321c] dark:text-[#ffe2a3]">
        <span className="flex items-center gap-2 text-xs font-extrabold">
          <span className="grid size-7 place-items-center rounded-full bg-[#ffdc62] text-[#4a330a] dark:bg-[#5e4c23] dark:text-[#ffe2a3]" aria-hidden="true">
            <SparklesIcon className="size-4" />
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

      <div className="mt-3.5 grid gap-3 rounded-2xl border border-[#e2e8f4] bg-[#f6f8fd] p-3.5 warm:border-[#D9BC83] warm:bg-[#F5E6C8] dark:border-line dark:bg-[#252f46]">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#64748f] warm:text-[#85745F] dark:text-[#a8b6d1]">
          {text.profilePreferences}
        </span>

        <div className="flex items-center justify-between gap-3" role="group" aria-labelledby="profile-language-label">
          <strong className="text-xs font-extrabold" id="profile-language-label">{text.language}</strong>
          <LanguageSwitcher text={text} language={language} onChange={onLanguageChange} />
        </div>

        <div className="grid gap-2 border-t border-[#e2e8f4] pt-3 warm:border-[#D9BC83] dark:border-line" aria-labelledby="profile-theme-label">
          <strong className="text-xs font-extrabold" id="profile-theme-label">{text.theme}</strong>
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={text.theme}>
            <button
              type="button"
              className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'light' ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_3px_0_rgba(49,95,206,0.2)] dark:border-[#83a9ff] dark:bg-[#2f4575] dark:text-[#eef3ff]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#1e273c] dark:text-[#c7d2e8] dark:hover:bg-[#2b3752]'}`}
              onClick={() => onThemeChange('light')}
              aria-pressed={theme === 'light'}
            >
              <SunIcon className="size-3.5" />{text.lightTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'warm' ? 'border-[#A5C096] bg-[#D4E4C8] text-[#3E3226] shadow-[0_3px_0_#A5C096]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] dark:border-line dark:bg-[#1e273c] dark:text-[#c7d2e8] dark:hover:bg-[#2b3752]'}`}
              onClick={() => onThemeChange('warm')}
              aria-pressed={theme === 'warm'}
            >
              <SparklesIcon className="size-3.5" />{text.warmTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border px-2 text-xs font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'dark' ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_3px_0_rgba(49,95,206,0.2)] dark:border-[#83a9ff] dark:bg-[#2f4575] dark:text-[#eef3ff]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:text-[#3E3226] warm:hover:bg-[#F0DFAE] dark:border-line dark:bg-[#1e273c] dark:text-[#c7d2e8] dark:hover:bg-[#2b3752]'}`}
              onClick={() => onThemeChange('dark')}
              aria-pressed={theme === 'dark'}
            >
              <MoonIcon className="size-3.5" />{text.darkTheme}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
