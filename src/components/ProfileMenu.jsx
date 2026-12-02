import { useEffect, useState } from 'react'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import { getTotalPoints } from '../lib/points.js'

export default function ProfileMenu({
  text,
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  nickname,
  onSaveNickname,
  onClose,
}) {
  const [totalPoints, setTotalPoints] = useState(0)
  const [pointsUnavailable, setPointsUnavailable] = useState(false)
  const [nicknameDraft, setNicknameDraft] = useState(nickname)
  const [saveState, setSaveState] = useState('idle')

  useEffect(() => {
    let active = true
    getTotalPoints()
      .then((points) => {
        if (active) setTotalPoints(points)
      })
      .catch(() => {
        if (active) setPointsUnavailable(true)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    setNicknameDraft(nickname)
  }, [nickname])

  const submitNickname = (event) => {
    event.preventDefault()
    setSaveState(onSaveNickname(nicknameDraft) ? 'saved' : 'error')
  }

  return (
    <section
      className="absolute top-[calc(100%+10px)] right-0 z-50 max-h-[min(78dvh,560px)] w-[min(360px,calc(100vw-24px))] overflow-y-auto rounded-[22px] border border-[#d9e0ec] bg-[#fffefa] p-4 text-[#28334a] shadow-[0_18px_48px_rgba(22,37,67,0.24)] dark:border-line dark:bg-[#20283a] dark:text-[#f1f3fa] max-compact:p-3"
      role="dialog"
      aria-label={text.profileTitle}
    >
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e8efff] text-lg font-extrabold text-[#315fce] dark:bg-[#344465] dark:text-[#dbe5ff]" aria-hidden="true">
            {nickname.trim()
              ? nickname.trim().slice(0, 1).toLocaleUpperCase()
              : <svg className="size-[22px]" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" /><path d="M5 20c.5-3.5 3.2-5.5 7-5.5s6.5 2 7 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>}
          </span>
          <div className="min-w-0">
            <h2 className="m-0 truncate font-story text-lg font-extrabold leading-tight">{nickname || text.profileFallbackName}</h2>
            <p className="mt-1 mb-0 text-[11px] leading-4 text-[#68758a] dark:text-[#bcc6da]">{text.profileLocal}</p>
          </div>
        </div>
        <button
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d9e0ec] bg-white text-lg text-[#42516c] hover:bg-[#edf2fb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] dark:border-line dark:bg-[#293247] dark:text-white dark:hover:bg-[#35415a]"
          type="button"
          onClick={onClose}
          aria-label={text.closeProfile}
        >
          ×
        </button>
      </header>

      <div className="mb-3 flex items-center justify-between gap-3 rounded-[16px] bg-[#fff1ce] px-4 py-3 text-[#594117] dark:bg-[#40351f] dark:text-[#ffe1a4]">
        <span className="flex items-center gap-2 text-xs font-extrabold"><span aria-hidden="true">✦</span>{text.profileTotalPoints}</span>
        <strong className="text-lg font-extrabold">{totalPoints}</strong>
      </div>
      {pointsUnavailable && <p className="-mt-1 mb-3 text-[11px] text-[#a14d44] dark:text-[#ffaaa0]" role="status">{text.profilePointsError}</p>}

      <form className="grid gap-2 border-t border-[#e1e5ed] py-3 dark:border-line" onSubmit={submitNickname}>
        <label className="text-xs font-extrabold" htmlFor="profile-nickname">{text.profileNickname}</label>
        <div className="flex gap-2">
          <input
            className="min-h-10 min-w-0 flex-1 rounded-xl border border-[#d3dbe8] bg-white px-3 text-sm text-[#28334a] outline-none focus:border-[#557de0] focus:ring-2 focus:ring-[#557de0]/20 dark:border-line dark:bg-[#171e2d] dark:text-[#f1f3fa]"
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
          <button className="min-h-10 shrink-0 cursor-pointer rounded-xl border-0 bg-[#315fce] px-3 text-xs font-extrabold text-white hover:bg-[#264eaf] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce]" type="submit">{text.profileSaveNickname}</button>
        </div>
        {saveState === 'saved' && <p className="m-0 text-[11px] font-semibold text-[#28724a] dark:text-[#9bd7ae]" role="status">{text.profileNicknameSaved}</p>}
        {saveState === 'error' && <p className="m-0 text-[11px] font-semibold text-[#a14d44] dark:text-[#ffaaa0]" role="status">{text.profileNicknameSaveError}</p>}
      </form>

      <section className="grid gap-2 border-t border-[#e1e5ed] py-3 dark:border-line" aria-labelledby="profile-language-label">
        <div className="flex items-center justify-between gap-2">
          <strong className="text-xs font-extrabold" id="profile-language-label">{text.language}</strong>
          <LanguageSwitcher text={text} language={language} onChange={onLanguageChange} />
        </div>
      </section>

      <section className="grid gap-2 border-t border-[#e1e5ed] pt-3 dark:border-line" aria-labelledby="profile-theme-label">
        <strong className="text-xs font-extrabold" id="profile-theme-label">{text.theme}</strong>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label={text.theme}>
          <button
            type="button"
            className={`min-h-10 cursor-pointer rounded-xl border px-3 text-xs font-bold ${theme === 'light' ? 'border-[#79a581] bg-[#e6f2e5] text-[#284c31] dark:border-[#83c49a] dark:bg-[#314438] dark:text-[#e4f2e7]' : 'border-[#d9e0ec] bg-white text-[#596780] dark:border-line dark:bg-[#293247] dark:text-[#d2d9e8]'}`}
            onClick={() => onThemeChange('light')}
            aria-pressed={theme === 'light'}
          >
            <span className="mr-1.5" aria-hidden="true">☼</span>{text.lightTheme}
          </button>
          <button
            type="button"
            className={`min-h-10 cursor-pointer rounded-xl border px-3 text-xs font-bold ${theme === 'dark' ? 'border-[#79a581] bg-[#e6f2e5] text-[#284c31] dark:border-[#83c49a] dark:bg-[#314438] dark:text-[#e4f2e7]' : 'border-[#d9e0ec] bg-white text-[#596780] dark:border-line dark:bg-[#293247] dark:text-[#d2d9e8]'}`}
            onClick={() => onThemeChange('dark')}
            aria-pressed={theme === 'dark'}
          >
            <span className="mr-1.5" aria-hidden="true">◐</span>{text.darkTheme}
          </button>
        </div>
      </section>
    </section>
  )
}
