import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import OwlMascot from './OwlMascot.jsx'
import { ArrowRightIcon, ChevronLeftIcon, CloseIcon, SparklesIcon } from './Icons.jsx'
import { primaryButtonClasses, secondaryButtonClasses } from './buttonClasses.js'

const HOME_TOUR_SEEN_KEY = 'story-library-home-spotlight-tour-v3'
const CALLOUT_DISMISSED_KEY = 'story-library-owl-callout-dismissed'

export function hasSeenHomeTour() {
  try {
    return window.localStorage.getItem(HOME_TOUR_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markHomeTourSeen() {
  try {
    window.localStorage.setItem(HOME_TOUR_SEEN_KEY, '1')
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
}

function hasDismissedCallout() {
  try {
    return window.sessionStorage.getItem(CALLOUT_DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

function markCalloutDismissed() {
  try {
    window.sessionStorage.setItem(CALLOUT_DISMISSED_KEY, '1')
  } catch {
    // Ignore storage failures in restricted browsing modes.
  }
}

function measureSpotlightRect(targetEl, targetId) {
  if (!targetEl) return null
  const rect = targetEl.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return null

  const vw = window.innerWidth
  const vh = window.innerHeight
  const isFullWidthEdge = targetId === 'home-nav' || targetId === 'home-offline'
  const padX = isFullWidthEdge ? 2 : Math.min(14, Math.max(6, Math.round(vw * 0.012)))
  const padY = isFullWidthEdge ? 2 : 10

  const left = Math.max(4, Math.round(rect.left - padX))
  const right = Math.min(vw - 4, Math.round(rect.right + padX))
  const top = Math.max(4, Math.round(rect.top - padY))
  const bottom = Math.min(vh - 4, Math.round(rect.bottom + padY))

  return {
    left,
    top,
    right,
    bottom,
    width: Math.max(48, right - left),
    height: Math.max(44, bottom - top),
    centerX: Math.round((left + right) / 2),
    radius: isFullWidthEdge ? 14 : 24,
  }
}

export default function OwlGuideOverlay({
  text,
  language = 'en',
  onLanguageChange,
  onNavigate,
  suppressAutoOpen = false,
  onOpenChange,
}) {
  const [open, setOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [calloutDismissed, setCalloutDismissed] = useState(hasDismissedCallout)
  const [spotRect, setSpotRect] = useState(null)
  const [cardSize, setCardSize] = useState({ width: 640, height: 224 })
  const cardRef = useRef(null)
  const autoStartedRef = useRef(false)

  const allSteps = useMemo(
    () => (Array.isArray(text.owlHomeTourSteps) ? text.owlHomeTourSteps : []),
    [text.owlHomeTourSteps],
  )

  const [activeSteps, setActiveSteps] = useState(allSteps)

  // Keep translated step text synced when language changes while open.
  useEffect(() => {
    if (!open) {
      setActiveSteps(allSteps)
      return
    }
    const available = allSteps.filter((step) => Boolean(document.querySelector(`[data-tour-target="${step.targetId}"]`)))
    setActiveSteps(available.length > 0 ? available : allSteps)
  }, [allSteps, open])

  const currentStep = activeSteps[Math.min(stepIndex, Math.max(0, activeSteps.length - 1))] || null

  const startTour = useCallback(() => {
    const available = allSteps.filter((step) => Boolean(document.querySelector(`[data-tour-target="${step.targetId}"]`)))
    const stepsToRun = available.length > 0 ? available : allSteps
    if (stepsToRun.length === 0) return
    setActiveSteps(stepsToRun)
    setStepIndex(0)
    setOpen(true)
  }, [allSteps])

  const closeTour = useCallback(() => {
    markHomeTourSeen()
    setOpen(false)
  }, [])

  // Report open state to parent so first-visit dialogs wait until the tour ends.
  useEffect(() => {
    onOpenChange?.(open)
  }, [onOpenChange, open])

  useEffect(() => () => onOpenChange?.(false), [onOpenChange])

  // Auto-start immediately on a first-time visit to Home (StrictMode-safe).
  useEffect(() => {
    if (autoStartedRef.current || open || suppressAutoOpen || allSteps.length === 0) return undefined
    if (hasSeenHomeTour()) {
      autoStartedRef.current = true
      return undefined
    }
    const frameId = window.requestAnimationFrame(() => {
      autoStartedRef.current = true
      startTour()
    })
    return () => window.cancelAnimationFrame(frameId)
  }, [allSteps.length, open, startTour, suppressAutoOpen])

  const dismissCallout = (event) => {
    event.stopPropagation()
    markCalloutDismissed()
    setCalloutDismissed(true)
  }

  // Smoothly scroll the active Home section into the best spotlight position.
  useEffect(() => {
    if (!open || !currentStep) return undefined

    const targetEl = document.querySelector(`[data-tour-target="${currentStep.targetId}"]`)
    if (!targetEl) {
      setSpotRect(null)
      return undefined
    }

    const prefersReducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scrollBehavior = prefersReducedMotion ? 'auto' : 'smooth'

    if (currentStep.targetId === 'home-nav') {
      window.scrollTo({ top: 0, behavior: scrollBehavior })
    } else if (currentStep.targetId === 'home-offline') {
      const rect = targetEl.getBoundingClientRect()
      const targetDocBottom = rect.bottom + window.scrollY
      const desiredTop = Math.max(0, targetDocBottom - window.innerHeight + 28)
      window.scrollTo({ top: desiredTop, behavior: scrollBehavior })
    } else {
      const headerEl = document.querySelector('[data-tour-target="home-nav"]')
      const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 72
      const rect = targetEl.getBoundingClientRect()
      const targetDocTop = rect.top + window.scrollY
      const desiredTop = Math.max(0, Math.round(targetDocTop - headerHeight - 18))
      window.scrollTo({ top: desiredTop, behavior: scrollBehavior })
    }

    let rafId = 0
    let trackingFrames = 0
    const syncRect = () => {
      const el = document.querySelector(`[data-tour-target="${currentStep.targetId}"]`)
      setSpotRect(measureSpotlightRect(el, currentStep.targetId))
    }

    const trackSmoothScroll = () => {
      syncRect()
      trackingFrames += 1
      if (trackingFrames < 42) {
        rafId = window.requestAnimationFrame(trackSmoothScroll)
      }
    }

    rafId = window.requestAnimationFrame(trackSmoothScroll)

    const onViewportChange = () => {
      window.cancelAnimationFrame(rafId)
      rafId = window.requestAnimationFrame(syncRect)
    }

    window.addEventListener('scroll', onViewportChange, { passive: true })
    window.addEventListener('resize', onViewportChange)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onViewportChange)
      window.removeEventListener('resize', onViewportChange)
    }
  }, [currentStep, open])

  // Measure the owl speech-bubble container so smart above/below placement is exact.
  useLayoutEffect(() => {
    if (!open || !cardRef.current) return
    const { width, height } = cardRef.current.getBoundingClientRect()
    if (width > 0 && height > 0) {
      setCardSize((prev) => (
        Math.abs(prev.width - width) > 2 || Math.abs(prev.height - height) > 2
          ? { width, height }
          : prev
      ))
    }
  }, [open, stepIndex, currentStep, spotRect])

  // Keyboard navigation while tour is active.
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeTour()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setStepIndex((current) => (current < activeSteps.length - 1 ? current + 1 : current))
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setStepIndex((current) => (current > 0 ? current - 1 : current))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeSteps.length, closeTour, open])

  const goNext = () => {
    if (stepIndex < activeSteps.length - 1) {
      setStepIndex((current) => current + 1)
    } else {
      closeTour()
    }
  }

  const goPrev = () => {
    setStepIndex((current) => Math.max(0, current - 1))
  }

  const jumpToAction = (sectionId) => {
    if (!sectionId) return
    closeTour()
    onNavigate?.(sectionId)
  }

  // Compute smart anchored position for the big pointing owl + speech bubble.
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const maxCardW = Math.min(680, vw - 24)
  const measuredH = cardSize.height || 224
  const gap = 16

  let placement = 'below' // 'below' | 'above' | 'docked-bottom'
  let cardTop = Math.max(16, vh - measuredH - 16)
  let cardLeft = Math.max(12, Math.round((vw - maxCardW) / 2))

  if (spotRect) {
    const spaceBelow = vh - spotRect.bottom
    const spaceAbove = spotRect.top

    if (currentStep?.targetId === 'home-nav' || spaceBelow >= measuredH + gap + 12) {
      placement = 'below'
      cardTop = Math.min(vh - measuredH - 12, Math.max(12, spotRect.bottom + gap))
    } else if (spaceAbove >= measuredH + gap + 12) {
      placement = 'above'
      cardTop = Math.max(12, spotRect.top - measuredH - gap)
    } else {
      placement = 'docked-bottom'
      cardTop = Math.max(12, vh - measuredH - 14)
    }

    cardLeft = Math.min(
      Math.max(12, Math.round(spotRect.centerX - maxCardW / 2)),
      Math.max(12, vw - maxCardW - 12),
    )
  }

  // Calculate pointer triangle X offset relative to the speech bubble so it aims at the spotlight center.
  const pointerLeftPx = spotRect
    ? Math.min(Math.max(36, spotRect.centerX - cardLeft - (vw >= 640 ? 154 : 0)), Math.max(48, maxCardW - 56))
    : 120

  return (
    <>
      {/* Persistent bottom-left Home Tour owl launcher + friendly callout bubble */}
      {!open && (
        <div className="fixed left-5 bottom-[max(1.15rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-start gap-2.5 max-tablet:left-3.5">
          {!calloutDismissed && (
            <div className="relative flex items-center gap-1.5 rounded-2xl border-2 border-[#cfe0f8] bg-[#fffef9] py-1.5 pr-1.5 pl-3 text-xs font-extrabold text-[#1e3863] shadow-[0_10px_24px_rgba(24,52,92,0.18)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_10px_22px_rgba(84,65,40,0.2)] dark:border-[#EAB952]/55 dark:bg-[#24201C] dark:text-[#F7EFE2] dark:shadow-[0_10px_24px_rgba(0,0,0,0.48)]">
              <button
                type="button"
                onClick={startTour}
                className="cursor-pointer border-0 bg-transparent p-0 text-left text-xs font-extrabold text-inherit hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {text.owlTourCallout}
              </button>
              <button
                type="button"
                onClick={dismissCallout}
                aria-label={text.owlTourDismissCallout}
                className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#edf2fa] text-[#516686] transition-colors hover:bg-[#dce6f7] warm:bg-[#DFCA9E] warm:text-[#3E3226] warm:hover:bg-[#d2b886] dark:bg-[#332D27] dark:text-[#D5C9BA] dark:hover:bg-[#413931]"
              >
                <CloseIcon className="size-3.5" />
              </button>
              <span
                className="pointer-events-none absolute -bottom-[7px] left-6 size-3 rotate-45 rounded-[2px] border-r-2 border-b-2 border-[#cfe0f8] bg-[#fffef9] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-[#EAB952]/55 dark:bg-[#24201C]"
                aria-hidden="true"
              />
            </div>
          )}

          <button
            type="button"
            onClick={startTour}
            aria-label={text.owlTourButtonLabel}
            title={text.owlTourButtonLabel}
            className="group relative inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-white bg-[#fffdf7] py-1.5 pr-4 pl-1.5 text-xs font-extrabold text-[#1e3863] shadow-[0_6px_0_rgba(49,95,206,0.22),0_12px_24px_rgba(24,52,92,0.22)] transition-[transform,box-shadow,background,border-color] duration-200 hover:-translate-y-1 hover:border-[#315fce]/50 hover:bg-white active:translate-y-0 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_5px_0_#B3934E,0_12px_22px_rgba(84,65,40,0.24)] warm:hover:bg-[#FAF1DE] dark:border-[#EAB952]/55 dark:bg-[#24201C] dark:text-[#F7EFE2] dark:shadow-[0_5px_0_#A87B22,0_12px_26px_rgba(0,0,0,0.52)] dark:hover:bg-[#2E2924] max-compact:p-1"
          >
            <span className="grid size-11 place-items-center rounded-full bg-[#e6f1ff] transition-transform duration-200 group-hover:scale-105 warm:bg-[#E7D5B4] dark:bg-[#332B1E]">
              <OwlMascot pose="pointing" className="size-10" loading="eager" />
            </span>
            <span className="max-compact:hidden">{text.owlTourButtonShort}</span>
          </button>
        </div>
      )}

      {/* Interactive Home Spotlight Walkthrough */}
      {open && currentStep && (
        <div
          className="fixed inset-0 z-[70]"
          role="dialog"
          aria-modal="true"
          aria-label={text.owlGuideDialogLabel}
        >
          {/* Click shield prevents accidental clicks on dimmed areas while allowing Esc/buttons */}
          <div
            className="fixed inset-0 z-[70] bg-transparent"
            aria-hidden="true"
          />

          {/* Glowing bright cutout spotlight frame around the active Home section */}
          {spotRect ? (
            <div
              className="pointer-events-none fixed z-[71] transition-[top,left,width,height,border-radius] duration-300 ease-out"
              style={{
                top: `${spotRect.top}px`,
                left: `${spotRect.left}px`,
                width: `${spotRect.width}px`,
                height: `${spotRect.height}px`,
                borderRadius: `${spotRect.radius}px`,
                boxShadow:
                  '0 0 0 9999px rgba(15, 23, 42, 0.64), 0 0 0 4px rgba(255, 214, 92, 0.96), 0 0 32px rgba(255, 214, 92, 0.48)',
              }}
              aria-hidden="true"
            />
          ) : (
            <div
              className="pointer-events-none fixed inset-0 z-[71] bg-[#0f172a]/64"
              aria-hidden="true"
            />
          )}

          {/* Big Pointing Owl + Speech Bubble Card docked beside the spotlighted section */}
          <div
            ref={cardRef}
            className="fixed z-[75] grid grid-cols-[152px_minmax(0,1fr)] items-end gap-3.5 transition-[top,left] duration-300 ease-out max-compact:grid-cols-1 max-compact:justify-items-center max-compact:gap-2"
            style={{
              top: `${cardTop}px`,
              left: `${cardLeft}px`,
              width: `${maxCardW}px`,
            }}
          >
            {/* Big Pointing Owl */}
            <div className="relative grid place-items-center">
              <div
                className={`grid size-[148px] place-items-center rounded-full border-[4px] border-white/95 bg-[radial-gradient(circle_at_35%_30%,_#fffdf5_0%,_#e8f3ff_72%,_#d6e8fb_100%)] shadow-[0_16px_34px_rgba(15,23,42,0.36)] warm:border-[#F2E6CE] warm:bg-[radial-gradient(circle_at_35%_30%,_#FAF1DE_0%,_#E7D5B4_72%,_#D6BC8D_100%)] dark:border-[#EAB952]/70 dark:bg-[radial-gradient(circle_at_35%_30%,_#383024_0%,_#24201C_75%,_#1A1714_100%)] max-compact:size-[96px] max-compact:border-[3px] ${
                  placement === 'above' ? 'translate-y-1' : ''
                }`}
              >
                <OwlMascot
                  pose="pointing"
                  className={`size-[134px] transition-transform duration-300 max-compact:size-[86px] ${
                    placement === 'above' ? 'rotate-[22deg]' : '-rotate-[6deg]'
                  }`}
                  loading="eager"
                />
              </div>
            </div>

            {/* Speech-Bubble Text Area */}
            <div className="relative w-full rounded-[24px] border-2 border-[#d4e3f6] bg-[#fffef9] p-5 shadow-[0_20px_44px_rgba(12,24,48,0.36)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_20px_42px_rgba(44,30,14,0.42)] dark:border-[#EAB952]/50 dark:bg-[#221F1C] dark:shadow-[0_24px_48px_rgba(0,0,0,0.68)] max-compact:rounded-[20px] max-compact:p-4">
              {/* Directional speech pointer aiming directly at the spotlighted section */}
              {placement === 'below' && (
                <span
                  className="pointer-events-none absolute -top-[10px] size-4 rotate-45 rounded-[2px] border-t-2 border-l-2 border-[#d4e3f6] bg-[#fffef9] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-[#EAB952]/50 dark:bg-[#221F1C] max-compact:left-1/2 max-compact:-translate-x-1/2"
                  style={{ left: `${pointerLeftPx}px` }}
                  aria-hidden="true"
                />
              )}
              {placement === 'above' && (
                <span
                  className="pointer-events-none absolute -bottom-[10px] size-4 rotate-45 rounded-[2px] border-r-2 border-b-2 border-[#d4e3f6] bg-[#fffef9] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-[#EAB952]/50 dark:bg-[#221F1C] max-compact:left-1/2 max-compact:-translate-x-1/2"
                  style={{ left: `${pointerLeftPx}px` }}
                  aria-hidden="true"
                />
              )}

              {/* Header row: Owl badge + Step counter + Language toggle + Close */}
              <div className="relative z-[1] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1ff] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#2850ad] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#332A1B] dark:text-[#F5D284]">
                    <SparklesIcon className="size-3.5" />
                    <span>{text.owlGuideBadge}</span>
                  </span>
                  <span className="rounded-full bg-[#f1f5fb] px-2.5 py-1 text-[11px] font-extrabold text-[#475d7c] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:bg-[#2E2924] dark:text-[#D9CEBE]">
                    {text.owlGuideStepOf
                      .replace('{current}', String(stepIndex + 1))
                      .replace('{total}', String(activeSteps.length))}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {typeof onLanguageChange === 'function' && (
                    <div
                      className="inline-flex items-center rounded-full border border-[#d6e2f4] bg-[#f1f5fb] p-0.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]"
                      role="group"
                      aria-label={text.selectLanguage}
                    >
                      <button
                        type="button"
                        aria-pressed={language === 'en'}
                        onClick={() => onLanguageChange('en')}
                        className={`min-h-7 cursor-pointer rounded-full border-0 px-2.5 py-0.5 text-[11px] font-extrabold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus ${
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
                        className={`min-h-7 cursor-pointer rounded-full border-0 px-2.5 py-0.5 text-[11px] font-extrabold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus ${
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
                    onClick={closeTour}
                    aria-label={text.close}
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#edf2fa] text-[#455a79] transition-colors hover:bg-[#dfe8f7] warm:bg-[#DFCA9E] warm:text-[#3E3226] warm:hover:bg-[#d3ba88] dark:bg-[#2E2924] dark:text-[#E5DAC9] dark:hover:bg-[#3A342D]"
                  >
                    <CloseIcon className="size-4" />
                  </button>
                </div>
              </div>

              {/* Section Title + Cozy Guidance Text Area */}
              <div className="relative z-[1] mt-2.5">
                <h2 className="m-0 font-story text-[clamp(18px,2.3vw,22px)] font-bold leading-[1.25] text-[#1c355e] my:leading-[1.55] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                  {currentStep.title}
                </h2>
                <div
                  className="mt-2 rounded-2xl border border-[#dce6f4] bg-[#f7faff] px-3.5 py-3 text-[14.5px] leading-[1.65] font-semibold text-[#364d6d] warm:border-[#D4B882] warm:bg-[#FAF1DE] warm:text-[#3E3226] dark:border-[#f5e5c8]/12 dark:bg-[#191714] dark:text-[#E5DAC9] max-compact:px-3 max-compact:py-2.5 max-compact:text-[13px]"
                  aria-live="polite"
                >
                  {currentStep.body}
                </div>
              </div>

              {/* Step dots + optional quick-jump + Back/Next controls */}
              <div className="relative z-[1] mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeTour}
                    className="min-h-9 cursor-pointer rounded-full border-0 bg-transparent px-2.5 text-xs font-extrabold text-[#5c718f] transition-colors hover:bg-[#edf2fa] hover:text-[#21385e] warm:text-[#73624E] warm:hover:bg-[#E7D5B4] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:bg-[#2E2924] dark:hover:text-[#F3ECE1]"
                  >
                    {text.owlGuideSkip}
                  </button>
                  <div className="flex items-center gap-1.5" role="tablist" aria-label={text.owlGuideDialogLabel}>
                    {activeSteps.map((step, index) => {
                      const active = index === stepIndex
                      return (
                        <button
                          key={step.targetId}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          aria-label={text.owlGuideStepOf
                            .replace('{current}', String(index + 1))
                            .replace('{total}', String(activeSteps.length))}
                          onClick={() => setStepIndex(index)}
                          className={`h-2 cursor-pointer rounded-full border-0 transition-all duration-200 ${
                            active
                              ? 'w-6 bg-[#315fce] warm:bg-[#8C6D32] dark:bg-[#EAB952]'
                              : 'w-2 bg-[#cfdbee] hover:bg-[#a9c0e6] warm:bg-[#C6A76E]/65 dark:bg-[#49423A]'
                          }`}
                        />
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 max-compact:w-full max-compact:justify-end">
                  {currentStep.actionSection && currentStep.actionLabel && (
                    <button
                      type="button"
                      onClick={() => jumpToAction(currentStep.actionSection)}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-[#cfe0f8] bg-[#eef5ff] px-3 py-1.5 text-xs font-extrabold text-[#254ea8] transition-colors hover:bg-[#e1edff] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-[#EAB952]/40 dark:bg-[#2E271C] dark:text-[#F5D284] dark:hover:bg-[#393022]"
                    >
                      <span>{currentStep.actionLabel}</span>
                    </button>
                  )}

                  {stepIndex > 0 && (
                    <button
                      type="button"
                      onClick={goPrev}
                      className={`${secondaryButtonClasses} min-h-9 px-3.5 text-xs`}
                    >
                      <ChevronLeftIcon className="size-4" />
                      <span>{text.owlGuidePrev}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={goNext}
                    className={`${primaryButtonClasses} min-h-9 px-4 text-xs`}
                  >
                    <span>{stepIndex < activeSteps.length - 1 ? text.owlGuideNext : text.owlGuideDone}</span>
                    <ArrowRightIcon className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
