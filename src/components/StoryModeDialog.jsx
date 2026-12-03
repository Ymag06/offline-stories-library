import { useEffect, useRef } from 'react'
import { getStoryTitle } from '../lib/storyContent.js'
import CompanionBanner from './CompanionBanner.jsx'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CloseIcon,
  HeadphonesIcon,
} from './Icons.jsx'

export default function StoryModeDialog({ story, language, text, onChoose, onCancel }) {
  const readButtonRef = useRef(null)
  const voiceLanguage = story.userCreated ? (story.language || language) : language
  const recordedAvailable = story.audioEnabled !== false && Boolean(story.audioFiles?.[voiceLanguage])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    readButtonRef.current?.focus()
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  const options = [
    { mode: 'read', title: text.storyModeRead, help: text.storyModeReadHelp, Icon: BookOpenIcon, enabled: true, recommended: true },
    { mode: 'readAlong', title: text.storyModeReadAlong, help: text.storyModeReadAlongHelp, Icon: HeadphonesIcon, enabled: recordedAvailable },
  ]

  return (
    <div className="dialog-backdrop-in fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(17,31,58,0.55)] p-5 backdrop-blur-[5px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <section
        className="dialog-panel-in w-full max-w-[490px] rounded-[24px] border border-[#d6e0f0] bg-card p-[clamp(22px,5vw,32px)] text-ink shadow-[0_24px_70px_rgba(17,31,58,0.28)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:shadow-[0_26px_72px_rgba(0,0,0,0.55)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-mode-title"
        aria-describedby="story-mode-description"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#315fce] warm:text-[#73624E] dark:text-[#EAB952]">{text.brand}</span>
            <h2 className="mt-[6px] mb-1.5 font-story text-[clamp(22px,5vw,28px)] leading-[1.25] text-green-dark my:mb-2.5 my:leading-[1.58]" id="story-mode-title">{text.storyModeTitle}</h2>
          </div>
          <button
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#38322C]"
            type="button"
            onClick={onCancel}
            aria-label={text.cancel}
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <p className="m-0 text-[13px] leading-[1.6] text-muted" id="story-mode-description">{text.storyModeDescription}</p>
        <strong className="mt-3.5 mb-2.5 block font-story text-[16px] text-ink">{getStoryTitle(story, language)}</strong>
        <CompanionBanner
          pose="curious"
          name={text.companionName}
          message={(recordedAvailable ? text.companionStoryStartAudio : text.companionStoryStartRead).replace(
            '{title}',
            getStoryTitle(story, language),
          )}
          tone="warm"
          compact
          className="mb-3.5"
        />
        <div className="grid gap-[10px]">
          {options.map((option, index) => {
            const unavailable = !option.enabled
            return (
              <button
                key={option.mode}
                ref={index === 0 ? readButtonRef : undefined}
                className={`grid min-h-[76px] cursor-pointer grid-cols-[44px_minmax(0,1fr)_18px] items-center gap-3 rounded-[16px] border px-[15px] py-3 text-left text-ink transition-[border-color,background,transform,box-shadow] duration-150 hover:-translate-y-px disabled:cursor-not-allowed disabled:hover:transform-none max-compact:grid-cols-[38px_minmax(0,1fr)_14px] max-compact:gap-[9px] max-compact:p-[11px] ${
                  unavailable
                    ? 'border-[rgba(180,55,49,0.25)] bg-[#fff4f1] warm:border-[#c99584] warm:bg-[#ecd8cb] dark:border-[rgba(229,141,116,0.35)] dark:bg-[#322220]'
                    : option.recommended
                      ? 'border-[#315fce]/35 bg-[#f4f8ff] hover:border-[#315fce] hover:shadow-[0_6px_16px_rgba(49,95,206,0.12)] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:hover:border-[#B3934E] dark:border-[#EAB952]/40 dark:bg-[#2D261B] dark:hover:border-[#EAB952]'
                      : 'border-[#d6e0f0] bg-white hover:border-[#315fce] hover:bg-[#f8faff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#1B1917] dark:hover:border-[#EAB952]/65 dark:hover:bg-[#26221E]'
                }`}
                type="button"
                onClick={() => onChoose(option.mode)}
                disabled={!option.enabled}
              >
                <span
                  className={`grid size-11 place-items-center rounded-[13px] max-compact:size-9 ${
                    unavailable
                      ? 'bg-[#f9dfdb] text-[#a33e38] dark:bg-[#4D2E2A] dark:text-[#ffd0cc]'
                      : option.recommended
                        ? 'bg-[#ffdc62] text-[#253b69] warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]'
                        : 'bg-[#e8efff] text-[#315fce] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#2A3A30] dark:text-[#BFE3CA]'
                  }`}
                  aria-hidden="true"
                >
                  <option.Icon className="size-5" />
                </span>
                <span className="grid gap-[3px]">
                  <span className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm text-green-dark">{unavailable ? text.storyModeReadAlongUnavailable : option.title}</strong>
                    {option.recommended && (
                      <span className="rounded-full bg-[#ffdc62] px-2 py-0.5 text-[10px] font-extrabold text-[#253b69] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]">
                        {text.recommendedBadge}
                      </span>
                    )}
                  </span>
                  <small className="text-[11px] leading-[1.45] text-muted">{unavailable ? text.storyReadAlongUnavailableHelp : option.help}</small>
                </span>
                <span className={`${unavailable ? 'text-[#ad4942] dark:text-[#ffc3bc]' : 'text-[#315fce] warm:text-[#3E3226] dark:text-[#EAB952]'}`} aria-hidden="true">
                  {unavailable ? <CloseIcon className="size-4" /> : <ArrowRightIcon className="size-4" />}
                </span>
              </button>
            )
          })}
        </div>
        <button className="mx-auto mt-3.5 block min-h-10 cursor-pointer rounded-[10px] border-0 bg-transparent px-[14px] text-xs font-bold text-muted hover:text-ink" type="button" onClick={onCancel}>{text.cancel}</button>
      </section>
    </div>
  )
}
