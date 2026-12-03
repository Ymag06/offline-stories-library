import { useEffect, useRef, useState } from 'react'
import { ANIMAL_AVATARS, AnimalAvatar, DEFAULT_AVATAR_ID } from './AnimalAvatars.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CloseIcon,
  FeatherPenIcon,
  InfoIcon,
  MoonIcon,
  PlusIcon,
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
  childProfiles = [],
  activeChildId = '',
  onOpenAccount,
  onSyncNow,
  onSwitchChild,
  onAddChild,
  onSignOut,
  onOpenGarden,
  onOpenAbout,
  onClose,
}) {
  const [isEditingNickname, setIsEditingNickname] = useState(false)
  const [isPickingAvatar, setIsPickingAvatar] = useState(false)
  const [isAddingChild, setIsAddingChild] = useState(false)
  const [newChildName, setNewChildName] = useState('')
  const [newChildAvatar, setNewChildAvatar] = useState(DEFAULT_AVATAR_ID)
  const [childActionBusy, setChildActionBusy] = useState(false)
  const [childActionError, setChildActionError] = useState('')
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

  const handleCreateChild = async (event) => {
    event.preventDefault()
    if (!onAddChild || childActionBusy) return
    setChildActionError('')
    setChildActionBusy(true)
    try {
      await onAddChild({ nickname: newChildName.trim(), avatarId: newChildAvatar })
      setNewChildName('')
      setNewChildAvatar(DEFAULT_AVATAR_ID)
      setIsAddingChild(false)
    } catch {
      setChildActionError(text.cloudSwitchChildError)
    } finally {
      setChildActionBusy(false)
    }
  }

  const handleSelectChild = async (child) => {
    if (!onSwitchChild || childActionBusy || child.id === activeChildId) return
    setChildActionError('')
    setChildActionBusy(true)
    try {
      await onSwitchChild(child)
    } catch {
      setChildActionError(text.cloudSwitchChildError)
    } finally {
      setChildActionBusy(false)
    }
  }

  const syncStatusLabel = {
    syncing: text.cloudSyncSyncing,
    synced: text.cloudSyncSynced,
    offline: text.cloudSyncOffline,
    error: text.cloudSyncError,
  }[syncStatus] || text.cloudSyncSynced

  return (
    <section
      className="absolute top-[calc(100%+8px)] right-0 z-50 max-h-[min(78dvh,540px)] w-[min(clamp(268px,84vw,336px),calc(100vw-20px))] overflow-y-auto rounded-[clamp(18px,3vw,24px)] border border-[#d6e0f0] bg-[#fffefa] p-[clamp(11px,2.4vw,16px)] text-[#23334d] shadow-[0_20px_48px_rgba(20,38,83,0.24)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_18px_44px_rgba(115,98,78,0.24)] dark:border-line dark:bg-[#221F1C] dark:text-[#F3ECE1] dark:shadow-[0_22px_52px_rgba(0,0,0,0.5)]"
      role="dialog"
      aria-label={text.profileTitle}
    >
      <header className="flex items-start justify-between gap-[clamp(8px,1.6vw,12px)]">
        <div className="flex min-w-0 flex-1 items-center gap-[clamp(8px,1.8vw,12px)]">
          <button
            type="button"
            onClick={toggleAvatarPicker}
            aria-expanded={isPickingAvatar}
            aria-label={text.profileChooseAvatar}
            title={text.profileChooseAvatar}
            className={`group relative grid size-[clamp(36px,6.5vw,48px)] shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full ring-2 transition-[transform,box-shadow] hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${isPickingAvatar ? 'ring-[#315fce] warm:ring-[#6b4e24] dark:ring-[#EAB952]' : 'ring-[#d6e0f0] warm:ring-[#C6A76E] dark:ring-[#EAB952]/35'}`}
          >
            <AnimalAvatar avatarId={avatarId} className="size-full" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-[clamp(4px,1vw,6px)]">
              <h2 className="m-0 truncate font-story text-[clamp(14.5px,2.4vw,18px)] font-extrabold leading-tight my:py-0.5 my:leading-[1.45]">
                {trimmedNickname || text.profileFallbackName}
              </h2>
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
            </div>
            <p className="mt-1 mb-0 text-[clamp(10px,1.5vw,11px)] leading-4 text-[#64748f] my:leading-[1.6] warm:text-[#73624E] dark:text-[#B9AEA0]">
              {text.profileLocal}
            </p>
          </div>
        </div>
        <button
          className="grid size-[clamp(28px,4.5vw,32px)] shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
          type="button"
          onClick={onClose}
          aria-label={text.closeProfile}
        >
          <CloseIcon className="size-[clamp(13px,2vw,16px)]" />
        </button>
      </header>

      {isPickingAvatar && (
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

      <div className="mt-[clamp(10px,2vw,14px)] grid gap-[clamp(6px,1.2vw,8px)] rounded-[clamp(14px,2.4vw,16px)] border border-[#b9e1c4] bg-[#ecf9ef] px-[clamp(10px,2.2vw,16px)] py-[clamp(8px,1.8vw,12px)] text-[#1f5836] warm:border-[#95B185] warm:bg-[#DFCA9E]/80 warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#223226] dark:text-[#A9DFBA]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="grid size-[clamp(24px,4vw,28px)] place-items-center rounded-full bg-[#c9efd3] text-[#1f6a3c] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#2E4836] dark:text-[#A9DFBA]" aria-hidden="true">
              <SproutIcon className="size-[clamp(13px,2vw,16px)]" />
            </span>
            <span className="block text-[clamp(11px,1.7vw,12px)] font-extrabold leading-tight">
              {text.profileLearningGardenTitle}
            </span>
          </div>
          <strong className="font-story text-[clamp(17px,3vw,22px)] font-extrabold leading-none">
            {Math.min(completedLearningCount, GARDEN_REWARD_PROGRESSION.length)}
            <span className="text-xs font-bold opacity-70"> / {GARDEN_REWARD_PROGRESSION.length}</span>
          </strong>
        </div>
        {typeof onOpenGarden === 'function' && (
          <button
            type="button"
            onClick={onOpenGarden}
            className="inline-flex min-h-[clamp(28px,4.4vw,32px)] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#9fd4ae] bg-white/85 px-2.5 py-1 text-[clamp(10.5px,1.6vw,11px)] font-extrabold text-[#1f623a] transition-colors hover:bg-white warm:border-[#8BA879] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#FAF1DE] dark:border-[#3A5C44] dark:bg-[#19241C] dark:text-[#A9DFBA] dark:hover:bg-[#202F24]"
          >
            <SproutIcon className="size-3.5 shrink-0" />
            <span>{text.visitYourGarden}</span>
          </button>
        )}
      </div>
      {gardenUnavailable && (
        <p className="mt-1.5 mb-0 text-[11px] text-[#a14d44] dark:text-[#ffaaa0]" role="status">
          {text.gardenLoadError}
        </p>
      )}

      <div className="mt-[clamp(10px,2vw,14px)] grid gap-[clamp(8px,1.8vw,12px)] rounded-[clamp(14px,2.4vw,16px)] border border-[#e2e8f4] bg-[#f6f8fd] p-[clamp(10px,2vw,14px)] warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]">
        <span className="text-[clamp(10px,1.5vw,11px)] font-extrabold uppercase tracking-[0.06em] text-[#64748f] warm:text-[#73624E] dark:text-[#B9AEA0]">
          {text.profilePreferences}
        </span>

        <div className="flex items-center justify-between gap-2" role="group" aria-labelledby="profile-language-label">
          <strong className="text-[clamp(11px,1.7vw,12px)] font-extrabold" id="profile-language-label">{text.language}</strong>
          <LanguageSwitcher text={text} language={language} onChange={onLanguageChange} />
        </div>

        <div className="grid gap-1.5 border-t border-[#e2e8f4] pt-[clamp(8px,1.6vw,12px)] warm:border-[#C6A76E] dark:border-line" aria-labelledby="profile-theme-label">
          <strong className="text-[clamp(11px,1.7vw,12px)] font-extrabold" id="profile-theme-label">{text.theme}</strong>
          <div className="grid grid-cols-3 gap-[clamp(4px,1vw,6px)]" role="group" aria-label={text.theme}>
            <button
              type="button"
              className={`inline-flex min-h-[clamp(32px,4.8vw,40px)] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-[clamp(5px,1.2vw,8px)] text-[clamp(10.5px,1.6vw,12px)] font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'light' ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_3px_0_rgba(49,95,206,0.2)]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA] dark:hover:bg-[#35302B]'}`}
              onClick={() => onThemeChange('light')}
              aria-pressed={theme === 'light'}
            >
              <SunIcon className="size-3.5 shrink-0" />{text.lightTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-[clamp(32px,4.8vw,40px)] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-[clamp(5px,1.2vw,8px)] text-[clamp(10.5px,1.6vw,12px)] font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'warm' ? 'border-[#95B185] bg-[#C6D8B9] text-[#3E3226] shadow-[0_3px_0_#95B185]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA] dark:hover:bg-[#35302B]'}`}
              onClick={() => onThemeChange('warm')}
              aria-pressed={theme === 'warm'}
            >
              <SparklesIcon className="size-3.5 shrink-0" />{text.warmTheme}
            </button>
            <button
              type="button"
              className={`inline-flex min-h-[clamp(32px,4.8vw,40px)] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-[clamp(5px,1.2vw,8px)] text-[clamp(10.5px,1.6vw,12px)] font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${theme === 'dark' ? 'border-[#EAB952] bg-[#3B301C] text-[#F6D78F] shadow-[0_3px_0_#A87B22]' : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E]'}`}
              onClick={() => onThemeChange('dark')}
              aria-pressed={theme === 'dark'}
            >
              <MoonIcon className="size-3.5 shrink-0" />{text.darkTheme}
            </button>
          </div>
        </div>

        {typeof onFontChange === 'function' && (
          <div className="grid gap-1.5 border-t border-[#e2e8f4] pt-[clamp(8px,1.6vw,12px)] warm:border-[#C6A76E] dark:border-line" aria-labelledby="profile-font-label">
            <strong className="text-[clamp(11px,1.7vw,12px)] font-extrabold" id="profile-font-label">{text.fontPreference}</strong>
            <div className="grid grid-cols-2 gap-[clamp(4px,1vw,6px)]" role="group" aria-label={text.fontPreference}>
              <button
                type="button"
                style={{ fontFamily: FONT_PREVIEW_FAMILIES.sans }}
                className={`inline-flex min-h-[clamp(32px,4.8vw,40px)] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-[clamp(6px,1.4vw,10px)] text-[clamp(10.5px,1.6vw,12px)] font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${
                  fontStyle === 'sans'
                    ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_3px_0_rgba(49,95,206,0.2)] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F] dark:shadow-[0_3px_0_#A87B22]'
                    : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA] dark:hover:bg-[#35302B]'
                }`}
                onClick={() => onFontChange('sans')}
                aria-pressed={fontStyle === 'sans'}
              >
                {text.fontSans}
              </button>
              <button
                type="button"
                style={{ fontFamily: FONT_PREVIEW_FAMILIES.serif }}
                className={`inline-flex min-h-[clamp(32px,4.8vw,40px)] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border px-[clamp(6px,1.4vw,10px)] text-[clamp(10.5px,1.6vw,12px)] font-bold transition-[transform,background,border-color,box-shadow] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] ${
                  fontStyle === 'serif'
                    ? 'border-[#315fce] bg-[#e6eeff] text-[#22459c] shadow-[0_3px_0_rgba(49,95,206,0.2)] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#95B185] dark:border-[#EAB952] dark:bg-[#3B301C] dark:text-[#F6D78F] dark:shadow-[0_3px_0_#A87B22]'
                    : 'border-[#d6e0f0] bg-white text-[#586884] hover:bg-[#edf2fb] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA] dark:hover:bg-[#35302B]'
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

      {authUser ? (
        <div className="mt-[clamp(10px,2vw,14px)] grid gap-2 rounded-[clamp(14px,2.4vw,16px)] border border-[#d7e8dc] bg-[#f2fbf5] p-[clamp(10px,2vw,14px)] warm:border-[#95B185] warm:bg-[#DFCA9E]/75 dark:border-[#3A5C44] dark:bg-[#1E2B22]">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#266942] warm:text-[#5B4631] dark:text-[#A9DFBA]">
                {text.cloudSyncTitle}
              </span>
              <span className="mt-0.5 block truncate text-xs font-bold text-[#1f3a2c] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                {authUser.email}
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold text-[#47725a] warm:text-[#73624E] dark:text-[#B9AEA0]">
                {syncStatusLabel}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {typeof onSyncNow === 'function' && (
                <button
                  type="button"
                  disabled={syncStatus === 'syncing'}
                  onClick={onSyncNow}
                  className="min-h-8 cursor-pointer rounded-xl border border-[#b7dcc3] bg-white px-2.5 text-[11px] font-extrabold text-[#1e663f] transition-colors hover:bg-[#e5f6ec] disabled:opacity-55 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-[#3A5C44] dark:bg-[#26382C] dark:text-[#A9DFBA]"
                >
                  {text.cloudSyncNow}
                </button>
              )}
              {typeof onSignOut === 'function' && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-8 cursor-pointer rounded-xl border border-ink/12 bg-white px-2.5 text-[11px] font-bold text-[#5a6980] transition-colors hover:bg-[#f2f4f8] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723] dark:text-[#D9CEBE]"
                >
                  {text.cloudSignOut}
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-[#d7e8dc] pt-2.5 warm:border-[#C6A76E] dark:border-[#3A5C44]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.05em] text-[#456854] warm:text-[#5B4631] dark:text-[#B9AEA0]">
                {text.cloudChildProfilesTitle}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsAddingChild((open) => !open)
                  setChildActionError('')
                }}
                className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border border-[#b7dcc3] bg-white px-2.5 text-[11px] font-extrabold text-[#1e663f] hover:bg-[#e5f6ec] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#26382C] dark:text-[#A9DFBA]"
              >
                <PlusIcon className="size-3" />
                <span>{text.cloudAddChild}</span>
              </button>
            </div>

            {childProfiles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {childProfiles.map((child) => {
                  const isActive = child.id === activeChildId
                  return (
                    <button
                      key={child.id}
                      type="button"
                      disabled={childActionBusy}
                      onClick={() => handleSelectChild(child)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-1 text-xs font-bold transition-colors disabled:opacity-60 ${
                        isActive
                          ? 'border-[#2a9d5c] bg-[#dff3e6] text-[#174f30] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:text-[#2B2623] dark:border-[#6FA684] dark:bg-[#2D4535] dark:text-[#F3ECE1]'
                          : 'border-[#d6e4da] bg-white/85 text-[#3b5245] hover:bg-white warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA]'
                      }`}
                    >
                      <span className="grid size-6 shrink-0 overflow-hidden rounded-full" aria-hidden="true">
                        <AnimalAvatar avatarId={child.avatar_id || DEFAULT_AVATAR_ID} className="size-full" />
                      </span>
                      <span className="max-w-[96px] truncate">{child.nickname || text.cloudChildFallback}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {isAddingChild && (
              <form className="mt-2.5 grid gap-2 rounded-xl border border-[#cde0d3] bg-white/90 p-2.5 warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C]" onSubmit={handleCreateChild}>
                <input
                  type="text"
                  maxLength={24}
                  value={newChildName}
                  onChange={(event) => setNewChildName(event.target.value)}
                  placeholder={text.cloudAddChildPlaceholder}
                  disabled={childActionBusy}
                  className="min-h-9 w-full rounded-lg border border-[#cdd7ea] bg-white px-2.5 text-xs text-ink outline-none focus:border-[#315fce] warm:border-[#C6A76E] warm:bg-[#FAF3E4] dark:border-line dark:bg-[#1A1816] dark:text-[#F3ECE1]"
                />
                <div className="flex flex-wrap items-center gap-1">
                  {ANIMAL_AVATARS.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setNewChildAvatar(item.id)}
                      aria-pressed={newChildAvatar === item.id}
                      aria-label={item.label[language] || item.label.en}
                      className={`grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border-2 p-0 ${
                        newChildAvatar === item.id
                          ? 'border-[#315fce] warm:border-[#7B996B] dark:border-[#EAB952]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <AnimalAvatar avatarId={item.id} className="size-full" />
                    </button>
                  ))}
                  <button
                    type="submit"
                    disabled={childActionBusy}
                    className="ml-auto min-h-8 cursor-pointer rounded-lg border-0 bg-[#315fce] px-3 text-xs font-extrabold text-white warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]"
                  >
                    {text.cloudAddChildSave}
                  </button>
                </div>
              </form>
            )}

            {childActionError && (
              <p className="mt-2 mb-0 text-[11px] font-semibold text-[#a14d44] dark:text-[#ffaaa0]" role="alert">
                {childActionError}
              </p>
            )}
          </div>
        </div>
      ) : typeof onOpenAccount === 'function' ? (
        <button
          type="button"
          onClick={() => {
            onClose?.()
            onOpenAccount()
          }}
          className="mt-[clamp(10px,2vw,14px)] flex min-h-[clamp(36px,5.4vw,44px)] w-full cursor-pointer items-center justify-between gap-2 rounded-[clamp(12px,2vw,16px)] border border-[#cfe0fa] bg-[#eef4ff] px-[clamp(10px,2vw,14px)] py-[clamp(6px,1.3vw,10px)] text-[clamp(11px,1.7vw,12px)] font-extrabold text-[#244ba6] transition-[transform,background] hover:-translate-y-px hover:bg-[#e1ecff] active:translate-y-0 warm:border-[#B3934E] warm:bg-[#DBC282] warm:text-[#3E3226] warm:hover:bg-[#D1B46D] dark:border-[#EAB952]/40 dark:bg-[#332A1B] dark:text-[#F6D78F] dark:hover:bg-[#3E321F]"
        >
          <span className="inline-flex items-center gap-2">
            <UserIcon className="size-4 shrink-0" />
            <span>{text.cloudSignInCta}</span>
          </span>
          <ArrowRightIcon className="size-3.5 shrink-0" />
        </button>
      ) : null}

      {typeof onOpenAbout === 'function' && (
        <button
          type="button"
          onClick={onOpenAbout}
          className="mt-[clamp(8px,1.6vw,12px)] flex min-h-[clamp(36px,5.4vw,44px)] w-full cursor-pointer items-center justify-between gap-2 rounded-[clamp(12px,2vw,16px)] border border-[#e2e8f4] bg-[#f6f8fd] px-[clamp(10px,2vw,14px)] py-[clamp(6px,1.3vw,10px)] text-[clamp(11px,1.7vw,12px)] font-extrabold text-[#23334d] transition-[transform,background,border-color] hover:-translate-y-px hover:border-[#315fce]/40 hover:bg-[#edf3ff] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#35302B]"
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
