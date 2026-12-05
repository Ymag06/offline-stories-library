import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FoxMascot from '../components/FoxMascot.jsx'
import {
  ArrowRightIcon,
  BookOpenIcon,
  ChevronLeftIcon,
  FeatherPenIcon,
  HelpCircleIcon,
  SparklesIcon,
  SproutIcon,
  WifiOffIcon,
} from '../components/Icons.jsx'
import { primaryButtonClasses, secondaryButtonClasses } from '../components/buttonClasses.js'

const WELCOME_SEEN_KEY = 'story-library-welcome-seen-v1'
const WELCOME_STEP_SESSION_KEY = 'story-library-welcome-step-v1'

export function hasSeenWelcome() {
  try {
    return window.localStorage.getItem(WELCOME_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

export function markWelcomeSeen() {
  try {
    window.localStorage.setItem(WELCOME_SEEN_KEY, '1')
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
}

function readSavedWelcomeStep() {
  try {
    const raw = window.sessionStorage.getItem(WELCOME_STEP_SESSION_KEY)
    const parsed = Number.parseInt(raw || '', 10)
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : 0
  } catch {
    return 0
  }
}

function saveWelcomeStep(step) {
  try {
    window.sessionStorage.setItem(WELCOME_STEP_SESSION_KEY, String(step))
  } catch {
    // Slide persistence still works in memory if sessionStorage is unavailable.
  }
}

export function clearSavedWelcomeStep() {
  try {
    window.sessionStorage.removeItem(WELCOME_STEP_SESSION_KEY)
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
}

const STEP_VISUALS = {
  welcome: {
    pose: 'celebrating',
    Icon: SparklesIcon,
    badgeTone:
      'bg-[#e2eeff] text-[#244ba6] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#3A2F1C] dark:text-[#F5D284]',
    medallionGlow:
      'bg-[#ffd966]/35 warm:bg-[#DBC282]/50 dark:bg-[#EAB952]/22',
    iconBadgeTone:
      'border-white bg-[#ffdc62] text-[#1e355e] warm:border-[#FAF1DE] warm:bg-[#DBC282] warm:text-[#3E3226] dark:border-[#24201C] dark:bg-[#EAB952] dark:text-[#1D1710]',
  },
  read: {
    pose: 'reading',
    Icon: BookOpenIcon,
    badgeTone:
      'bg-[#e1f1ff] text-[#1e5299] warm:bg-[#D5DFC8] warm:text-[#3E3226] dark:bg-[#233247] dark:text-[#A9D1FF]',
    medallionGlow:
      'bg-[#8ec5ff]/30 warm:bg-[#C6D8B9]/45 dark:bg-[#5E97D8]/20',
    iconBadgeTone:
      'border-white bg-[#315fce] text-white warm:border-[#FAF1DE] warm:bg-[#6E8B63] warm:text-[#FAF1DE] dark:border-[#24201C] dark:bg-[#5E97D8] dark:text-[#121923]',
  },
  quiz: {
    pose: 'thinking',
    Icon: HelpCircleIcon,
    badgeTone:
      'bg-[#fff0cc] text-[#8f5b00] warm:bg-[#E5CE95] warm:text-[#3E3226] dark:bg-[#3A2F1C] dark:text-[#F6D78F]',
    medallionGlow:
      'bg-[#ffcf66]/35 warm:bg-[#DBC282]/50 dark:bg-[#EAB952]/22',
    iconBadgeTone:
      'border-white bg-[#f3a829] text-white warm:border-[#FAF1DE] warm:bg-[#C69C47] warm:text-[#FAF1DE] dark:border-[#24201C] dark:bg-[#EAB952] dark:text-[#1D1710]',
  },
  garden: {
    pose: 'pointing',
    Icon: SproutIcon,
    badgeTone:
      'bg-[#e1f6e8] text-[#1f6a40] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#223529] dark:text-[#A9DFBA]',
    medallionGlow:
      'bg-[#7ad49b]/32 warm:bg-[#B2CC9F]/50 dark:bg-[#6FA684]/22',
    iconBadgeTone:
      'border-white bg-[#2c9a5e] text-white warm:border-[#FAF1DE] warm:bg-[#5D8755] warm:text-[#FAF1DE] dark:border-[#24201C] dark:bg-[#6FA684] dark:text-[#111D15]',
  },
  create: {
    pose: 'writing',
    Icon: FeatherPenIcon,
    badgeTone:
      'bg-[#f1e8ff] text-[#5e38a8] warm:bg-[#E3CFA9] warm:text-[#3E3226] dark:bg-[#332744] dark:text-[#D5BCFF]',
    medallionGlow:
      'bg-[#c4a6ff]/30 warm:bg-[#D4B483]/45 dark:bg-[#A688E2]/20',
    iconBadgeTone:
      'border-white bg-[#7c52d1] text-white warm:border-[#FAF1DE] warm:bg-[#A6784B] warm:text-[#FAF1DE] dark:border-[#24201C] dark:bg-[#B695F5] dark:text-[#1C142B]',
  },
  offline: {
    pose: 'searching',
    Icon: WifiOffIcon,
    badgeTone:
      'bg-[#dff5f3] text-[#156560] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#1E3333] dark:text-[#98DFDA]',
    medallionGlow:
      'bg-[#7cd9d1]/30 warm:bg-[#B7CFA7]/45 dark:bg-[#5FAEA8]/20',
    iconBadgeTone:
      'border-white bg-[#1e887f] text-white warm:border-[#FAF1DE] warm:bg-[#4F7B6C] warm:text-[#FAF1DE] dark:border-[#24201C] dark:bg-[#66BCB5] dark:text-[#111F1E]',
  },
}

const AMBIENT_MOTES = [
  { id: 'wm-1', left: '8%', top: '18%', size: 7, dur: '6.4s', delay: '0s' },
  { id: 'wm-2', left: '19%', top: '76%', size: 6, dur: '7.2s', delay: '-2.1s' },
  { id: 'wm-3', left: '34%', top: '12%', size: 5, dur: '6.8s', delay: '-3.7s' },
  { id: 'wm-4', left: '72%', top: '15%', size: 6, dur: '7.5s', delay: '-1.4s' },
  { id: 'wm-5', left: '86%', top: '74%', size: 7, dur: '6.3s', delay: '-2.9s' },
  { id: 'wm-6', left: '91%', top: '30%', size: 5, dur: '7.0s', delay: '-4.6s' },
]

export default function WelcomePage({
  text,
  language = 'en',
  onLanguageChange,
  onFinish,
}) {
  const steps = useMemo(
    () => (Array.isArray(text.welcomeSteps) ? text.welcomeSteps : []),
    [text.welcomeSteps],
  )
  const [stepIndex, setStepIndex] = useState(readSavedWelcomeStep)
  const touchStartXRef = useRef(null)

  const safeIndex = Math.min(stepIndex, Math.max(0, steps.length - 1))
  const currentStep = steps[safeIndex] || null
  const isFirstStep = safeIndex === 0
  const isLastStep = safeIndex >= steps.length - 1
  const visual = (currentStep && STEP_VISUALS[currentStep.id]) || STEP_VISUALS.welcome
  const StepIcon = visual.Icon

  useEffect(() => {
    saveWelcomeStep(safeIndex)
  }, [safeIndex])

  const completeWelcome = useCallback(() => {
    clearSavedWelcomeStep()
    markWelcomeSeen()
    onFinish?.()
  }, [onFinish])

  const goNext = useCallback(() => {
    if (isLastStep) {
      completeWelcome()
      return
    }
    setStepIndex((current) => Math.min(steps.length - 1, current + 1))
  }, [completeWelcome, isLastStep, steps.length])

  const goPrev = useCallback(() => {
    setStepIndex((current) => Math.max(0, current - 1))
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        completeWelcome()
      } else if (event.key === 'ArrowRight') {
        if (safeIndex < steps.length - 1) {
          event.preventDefault()
          setStepIndex((current) => Math.min(steps.length - 1, current + 1))
        }
      } else if (event.key === 'ArrowLeft') {
        if (safeIndex > 0) {
          event.preventDefault()
          setStepIndex((current) => Math.max(0, current - 1))
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [completeWelcome, safeIndex, steps.length])

  const handleTouchStart = (event) => {
    touchStartXRef.current = event.touches?.[0]?.clientX ?? null
  }

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null) return
    const endX = event.changedTouches?.[0]?.clientX
    const deltaX = typeof endX === 'number' ? endX - touchStartXRef.current : 0
    touchStartXRef.current = null
    if (Math.abs(deltaX) < 48) return
    if (deltaX < 0 && !isLastStep) {
      goNext()
    } else if (deltaX > 0 && !isFirstStep) {
      goPrev()
    }
  }

  if (!currentStep) return null

  const progressPercent = steps.length > 0 ? Math.round(((safeIndex + 1) / steps.length) * 100) : 100

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-gradient-to-b from-[#e4f3ff] via-[#f4f9ff] to-[#eaf6ef] text-ink transition-colors duration-500 warm:bg-none warm:bg-gradient-to-b warm:from-[#E7D5B4] warm:via-[#EFE0C3] warm:to-[#E2CE9F] warm:text-[#3E3226] dark:bg-none dark:bg-gradient-to-b dark:from-[#171513] dark:via-[#1F1B17] dark:to-[#151311] dark:text-[#F3ECE1]">
      {/* Subtle decorative ambient motes / dark-mode fireflies */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
        {AMBIENT_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="banner-mote absolute rounded-full bg-[#ffd666]/70 shadow-[0_0_12px_rgba(255,214,102,0.75)] warm:bg-[#D6B46C]/65 dark:bg-[#F5D284]/75 dark:shadow-[0_0_14px_rgba(234,185,82,0.8)]"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              '--banner-dur': mote.dur,
              '--banner-delay': mote.delay,
            }}
          />
        ))}
      </div>

      {/* Clean full-screen top bar: Brand + Language switch + Skip */}
      <header className="relative z-10 mx-auto flex w-full max-w-[960px] items-center justify-between gap-3 px-6 pt-5 pb-2 max-tablet:px-4 max-compact:px-3.5 max-compact:pt-4">
        <div className="inline-flex min-w-0 items-center gap-2.5">
          <img
            className="block h-[clamp(34px,4.2vw,44px)] w-auto shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(30,53,94,0.12)]"
            src="/ooyin-logo.png"
            alt=""
            aria-hidden="true"
          />
          <span className="truncate font-story text-[clamp(17px,2.5vw,22px)] font-bold tracking-[-0.02em] text-[#1c355e] my:py-0.5 my:tracking-normal warm:text-[#3E3226] dark:text-[#F7EFE2]">
            {text.brand}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {typeof onLanguageChange === 'function' && (
            <div
              className="inline-flex items-center rounded-full border border-[#d6e2f4] bg-white/85 p-0.5 shadow-xs warm:border-[#C6A76E] warm:bg-[#F2E6CE]/90 dark:border-line dark:bg-[#24201C]"
              role="group"
              aria-label={text.selectLanguage}
            >
              <button
                type="button"
                aria-pressed={language === 'en'}
                onClick={() => onLanguageChange('en')}
                className={`min-h-9 cursor-pointer rounded-full border-0 px-3.5 py-1 text-[13px] font-extrabold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus ${
                  language === 'en'
                    ? 'bg-[#315fce] text-white shadow-xs warm:bg-[#C6D8B9] warm:text-[#2B2623] dark:bg-[#EAB952] dark:text-[#1D1710]'
                    : 'bg-transparent text-[#475d7c] hover:text-[#1c355e] warm:text-[#5B4935] warm:hover:text-[#2B2623] dark:text-[#C5B9A8] dark:hover:text-[#F7EFE2]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={language === 'my'}
                onClick={() => onLanguageChange('my')}
                className={`min-h-9 cursor-pointer rounded-full border-0 px-3.5 py-1 text-[13px] font-extrabold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus ${
                  language === 'my'
                    ? 'bg-[#315fce] text-white shadow-xs warm:bg-[#C6D8B9] warm:text-[#2B2623] dark:bg-[#EAB952] dark:text-[#1D1710]'
                    : 'bg-transparent text-[#475d7c] hover:text-[#1c355e] warm:text-[#5B4935] warm:hover:text-[#2B2623] dark:text-[#C5B9A8] dark:hover:text-[#F7EFE2]'
                }`}
              >
                မြန်မာ
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={completeWelcome}
            className="min-h-9 cursor-pointer rounded-full border border-[#d6e2f4] bg-white/80 px-4 text-[13px] font-extrabold text-[#475d7c] transition-colors hover:bg-white hover:text-[#1c355e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus warm:border-[#C6A76E] warm:bg-[#F2E6CE]/85 warm:text-[#5B4935] warm:hover:bg-[#FAF1DE] warm:hover:text-[#3E3226] dark:border-line dark:bg-[#24201C] dark:text-[#D5C9BA] dark:hover:bg-[#312B25] dark:hover:text-[#F7EFE2]"
          >
            {text.welcomeSkip}
          </button>
        </div>
      </header>

      {/* Main centered interactive Welcome card */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-5 max-tablet:px-4 max-compact:px-3 max-compact:py-3">
        <section
          className="dialog-panel-in w-full max-w-[840px] overflow-hidden rounded-[clamp(22px,3.4vw,34px)] border-2 border-[#d4e3f6] bg-[#fffef9]/96 shadow-[0_24px_60px_rgba(24,52,92,0.16)] backdrop-blur-sm warm:border-[#C6A76E] warm:bg-[#F2E6CE]/96 warm:shadow-[0_24px_56px_rgba(84,65,40,0.22)] dark:border-[#EAB952]/40 dark:bg-[#221F1C]/96 dark:shadow-[0_28px_64px_rgba(0,0,0,0.62)]"
          aria-label={text.welcomePageLabel}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Step progress strip */}
          <div className="flex items-center justify-between gap-4 border-b border-[#e5eef9] bg-[#f7faff]/90 px-[clamp(16px,3.2vw,34px)] py-3.5 warm:border-[#D4B882] warm:bg-[#EBD9B5]/70 dark:border-[#f5e5c8]/10 dark:bg-[#1B1815]">
            <span className="inline-flex items-center gap-1.5 text-[clamp(12.5px,1.7vw,14.5px)] font-extrabold text-[#475d7c] warm:text-[#5B4935] dark:text-[#D5C9BA]">
              <SparklesIcon className="size-4 text-[#315fce] warm:text-[#8C6D32] dark:text-[#EAB952]" />
              <span>
                {text.welcomeStepOf
                  .replace('{current}', String(safeIndex + 1))
                  .replace('{total}', String(steps.length))}
              </span>
            </span>

            <div
              className="h-2.5 w-[clamp(110px,28vw,230px)] overflow-hidden rounded-full bg-[#dde8f7] warm:bg-[#D8BF8E] dark:bg-[#322C26]"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-[#315fce] transition-[width] duration-300 ease-out warm:bg-[#7A9A6B] dark:bg-[#EAB952]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Animated active slide body */}
          <div
            key={currentStep.id}
            className="ui-fade-up grid grid-cols-[minmax(190px,246px)_minmax(0,1fr)] items-center gap-[clamp(18px,3.4vw,38px)] px-[clamp(16px,3.6vw,40px)] pt-[clamp(20px,3.8vw,40px)] pb-[clamp(18px,3.2vw,32px)] max-tablet:grid-cols-1 max-tablet:justify-items-center max-tablet:gap-4 max-tablet:text-center max-compact:gap-3.5 max-compact:px-4 max-compact:py-5"
            aria-live="polite"
          >
            {/* Fox Mascot Medallion */}
            <div className="relative grid place-items-center">
              <div
                className={`pointer-events-none absolute size-[clamp(142px,26vw,224px)] rounded-full blur-2xl ${visual.medallionGlow}`}
                aria-hidden="true"
              />
              <SparklesIcon
                className="banner-twinkle pointer-events-none absolute top-1 -left-3 size-5 text-[#e2a124]/80 dark:text-[#F5D284]/80 max-compact:left-0"
                aria-hidden="true"
                style={{ '--banner-dur': '3.5s', '--banner-delay': '0s' }}
              />
              <SparklesIcon
                className="banner-twinkle pointer-events-none absolute right-0 bottom-5 size-4 text-[#e2a124]/70 dark:text-[#F5D284]/70"
                aria-hidden="true"
                style={{ '--banner-dur': '4.2s', '--banner-delay': '-1.6s' }}
              />

              <FoxMascot
                pose={visual.pose}
                className="relative z-[1] size-[clamp(136px,28vw,216px)] drop-shadow-[0_14px_26px_rgba(24,52,92,0.18)]"
                loading="eager"
              />
            </div>

            {/* Slide Title & Short Fox Speech Bubble */}
            <div className="min-w-0 w-full max-tablet:flex max-tablet:flex-col max-tablet:items-center">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[clamp(12px,1.5vw,13.5px)] font-extrabold uppercase tracking-[0.07em] ${visual.badgeTone}`}>
                <StepIcon className="size-4 shrink-0" />
                <span>{currentStep.badge}</span>
              </span>

              <h1 className="mt-3 mb-0 font-story text-[clamp(26px,4.5vw,40px)] font-extrabold leading-[1.16] text-[#1c355e] my:leading-[1.48] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                {currentStep.title}
              </h1>

              {currentStep.subtitle && (
                <p className="mt-2 mb-0 font-story text-[clamp(15.5px,2.2vw,19.5px)] font-bold leading-[1.4] text-[#4b678d] my:leading-[1.62] warm:text-[#7A5E3B] dark:text-[#EAB952]">
                  {currentStep.subtitle}
                </p>
              )}

              <p className="mt-4 mb-0 w-full rounded-2xl border border-[#dce6f4] bg-[#f7faff] px-[clamp(16px,2.6vw,22px)] py-[clamp(14px,2.2vw,18px)] text-left text-[clamp(16.5px,2.3vw,20.5px)] leading-[1.58] font-semibold text-[#364d6d] my:leading-[1.82] warm:border-[#D4B882] warm:bg-[#FAF1DE] warm:text-[#3E3226] dark:border-[#f5e5c8]/12 dark:bg-[#191714] dark:text-[#E5DAC9] max-tablet:text-center">
                {currentStep.highlightName && currentStep.body.includes(currentStep.highlightName)
                  ? (() => {
                      const [before, ...rest] = currentStep.body.split(currentStep.highlightName)
                      return (
                        <>
                          {before}
                          <span className="font-extrabold text-[#c85a17] warm:text-[#a84610] dark:text-[#F5B041]">
                            {currentStep.highlightName}
                          </span>
                          {rest.join(currentStep.highlightName)}
                        </>
                      )
                    })()
                  : currentStep.body}
              </p>
            </div>
          </div>

          {/* Bottom controls: Back, Clickable Step Dots, Next / Start Exploring */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5eef9] bg-[#f7faff]/80 px-[clamp(16px,3.2vw,34px)] py-4 warm:border-[#D4B882] warm:bg-[#EBD9B5]/60 dark:border-[#f5e5c8]/10 dark:bg-[#1B1815]">
            <div className="flex min-w-[96px] items-center max-compact:min-w-0">
              {!isFirstStep && (
                <button
                  type="button"
                  onClick={goPrev}
                  className={`${secondaryButtonClasses} min-h-[clamp(44px,5.6vw,48px)] px-[clamp(16px,2.4vw,22px)] text-[clamp(14px,1.75vw,15.5px)]`}
                >
                  <ChevronLeftIcon className="size-4.5" />
                  <span>{text.welcomePrev}</span>
                </button>
              )}
            </div>

            <div
              className="flex items-center gap-2 max-compact:order-first max-compact:w-full max-compact:justify-center"
              role="tablist"
              aria-label={text.welcomePageLabel}
            >
              {steps.map((step, index) => {
                const active = index === safeIndex
                return (
                  <button
                    key={step.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={text.welcomeStepOf
                      .replace('{current}', String(index + 1))
                      .replace('{total}', String(steps.length))}
                    onClick={() => setStepIndex(index)}
                    className={`h-2.5 cursor-pointer rounded-full border-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                      active
                        ? 'w-7 bg-[#315fce] warm:bg-[#7A9A6B] dark:bg-[#EAB952]'
                        : 'w-2.5 bg-[#cbd9ef] hover:bg-[#9fb8e2] warm:bg-[#C6A76E]/70 warm:hover:bg-[#A6894E] dark:bg-[#49423A] dark:hover:bg-[#6E6457]'
                    }`}
                  />
                )
              })}
            </div>

            <div className="flex min-w-[96px] items-center justify-end max-compact:min-w-0">
              <button
                type="button"
                onClick={goNext}
                className={`${primaryButtonClasses} min-h-[clamp(44px,5.8vw,50px)] px-[clamp(18px,3vw,26px)] text-[clamp(14.5px,1.85vw,16.5px)]`}
              >
                {isLastStep && <SparklesIcon className="size-4.5 shrink-0" />}
                <span>{isLastStep ? text.welcomeStart : text.welcomeNext}</span>
                <ArrowRightIcon className="size-4.5 shrink-0" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
