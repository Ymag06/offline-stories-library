import { useEffect } from 'react'
import CelebrationBurst from './CelebrationBurst.jsx'
import FoxMascot from './FoxMascot.jsx'
import { GardenRewardVisual } from './GardenArt.jsx'
import { ArrowRightIcon, CloseIcon, HelpCircleIcon, SparklesIcon, SproutIcon } from './Icons.jsx'
import {
  getAnimalCompanion,
  getLocalizedGardenText,
} from '../data/gardenCatalog.js'
import { getStoryTitle } from '../lib/storyContent.js'

export default function LearningRewardModal({
  open,
  reward,
  completedLearningCount = 1,
  story,
  activityType = null,
  language,
  text,
  onVisitGarden,
  onStartQuiz,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, open])

  if (!open || !reward) return null

  const activeCompanion = getAnimalCompanion('fox')
  const rewardName = getLocalizedGardenText(reward.name, language)
  const companionName = text.companionName || getLocalizedGardenText(activeCompanion.name, language)
  const companionMessage = getLocalizedGardenText(reward.celebrationMessage, language)
  const storyTitle = story ? getStoryTitle(story, language) : ''
  const pipPose =
    reward.learningNumber === 15 || reward.learningNumber === 10 || reward.learningNumber === 5
      ? 'celebrating'
      : 'gardening'

  return (
    <div
      className="dialog-backdrop-in fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(17,31,58,0.58)] p-4 backdrop-blur-[6px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="learning-complete-heading"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.()
        }
      }}
    >
      <div className="dialog-panel-in relative w-full max-w-[490px] overflow-hidden rounded-[28px] border-2 border-[#bfe4c7] bg-[#fffef9] shadow-[0_28px_64px_rgba(24,48,30,0.34)] warm:border-[#C6A76E] warm:bg-[#F5EBD6] dark:border-[#496A52] dark:bg-[#1E221D]">
        <button
          type="button"
          onClick={onClose}
          aria-label={text.cancel}
          className="absolute top-3.5 right-3.5 z-10 grid size-9 cursor-pointer place-items-center rounded-full border border-[#d6e9da] bg-white/90 text-[#345940] transition-colors hover:bg-white warm:border-[#C6A76E] warm:bg-[#F2E6CE]/90 warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-[#3A5441] dark:bg-[#273129]/90 dark:text-[#E5DAC9] dark:hover:bg-[#313E34]"
        >
          <CloseIcon className="size-4.5" />
        </button>

        {/* Celebration & Reward Growth Animation Header */}
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-[#dcf6e4] via-[#eefbf1] to-[#fffef9] px-6 pt-7 pb-4 warm:from-[#D4E4C8] warm:via-[#E8E2C6] warm:to-[#F5EBD6] dark:from-[#223929] dark:via-[#202D24] dark:to-[#1E221D]">
          <CelebrationBurst />
          <div
            className="pointer-events-none absolute top-8 size-36 rounded-full bg-[#ffe68a]/40 blur-2xl warm:bg-[#DBC282]/45 dark:bg-[#6FA684]/25"
            aria-hidden="true"
          />

          <span className="relative z-[1] inline-flex items-center gap-1.5 rounded-full border border-[#b4dfc0] bg-white/90 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-[#1f6a3c] uppercase shadow-[0_3px_10px_rgba(31,106,60,0.1)] warm:border-[#8BA879] warm:bg-[#F2E6CE] warm:text-[#2F3E28] dark:border-[#3E6349] dark:bg-[#233629] dark:text-[#A9DFBA]">
            <SparklesIcon className="size-3.5 shrink-0" />
            <span>
              {text.learningCompleteBadge.replace('{count}', String(completedLearningCount))}
            </span>
          </span>

          <div className="garden-reward-grow relative z-[1] mt-3 flex size-32 items-center justify-center rounded-full border-2 border-[#c8e9cf] bg-gradient-to-b from-[#f4fcf6] to-[#ddf5e3] p-3 shadow-[0_12px_28px_rgba(47,143,91,0.18)] warm:border-[#B3A070] warm:from-[#FAF2E1] warm:to-[#E5D5AE] dark:border-[#3D5E46] dark:from-[#26392C] dark:to-[#1B2B21] max-compact:size-28">
            <GardenRewardVisual reward={reward} className="size-full" />
          </div>

          <h2
            id="learning-complete-heading"
            className="relative z-[1] mt-3.5 mb-0 text-center font-story text-[clamp(21px,4vw,26px)] leading-snug font-extrabold text-[#1a432c] my:leading-[1.55] warm:text-[#2E251C] dark:text-[#F7EFE2]"
          >
            {text.learningCompleteTitle}
          </h2>
          <p className="relative z-[1] mt-1 mb-0 text-center text-sm font-extrabold text-[#2f7d4f] warm:text-[#5B4631] dark:text-[#A9DFBA]">
            {text.learningRewardUnlockedLabel.replace('{reward}', rewardName)}
          </p>
          {storyTitle && (
            <p className="relative z-[1] mt-1 mb-0 text-center text-xs font-semibold text-[#5e7466] warm:text-[#73624E] dark:text-[#B9AEA0]">
              {activityType === 'story'
                ? text.gardenEarnedFromStory.replace('{story}', storyTitle)
                : activityType === 'quiz'
                  ? text.gardenEarnedFromQuiz.replace('{story}', storyTitle)
                  : activityType === 'read'
                    ? text.gardenEarnedFromRead.replace('{story}', storyTitle)
                    : activityType === 'write'
                      ? (text.gardenEarnedFromWrite || text.gardenEarnedFromStory).replace('{story}', storyTitle)
                      : storyTitle}
            </p>
          )}
        </div>

        {/* Animal Companion Speech Bubble */}
        <div className="px-6 pt-2 pb-6 max-compact:px-5 max-compact:pb-5">
          <div className="ui-fade-up flex items-center gap-3.5 rounded-[22px] border border-[#dcebd9] bg-[#f4fbf5] p-3.5 text-left shadow-[0_6px_16px_rgba(32,94,54,0.06)] warm:border-[#C6A76E] warm:bg-[#EDE0C2] dark:border-[#374E3E] dark:bg-[#242E27]">
            <div className="grid size-[clamp(64px,14vw,78px)] shrink-0 place-items-center">
              <FoxMascot
                pose={pipPose}
                className="size-full drop-shadow-[0_4px_10px_rgba(24,52,36,0.14)]"
                loading="eager"
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-extrabold tracking-wide text-[#2b6f45] uppercase warm:text-[#6B5028] dark:text-[#EAB952]">
                {companionName}
              </span>
              <p className="mt-1 mb-0 text-[clamp(12.5px,2.1vw,14px)] leading-relaxed font-semibold text-[#233a2c] my:leading-[1.75] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                “{companionMessage}”
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            {typeof onVisitGarden === 'function' && (
              <button
                type="button"
                onClick={() => {
                  onClose?.()
                  onVisitGarden()
                }}
                className="inline-flex min-h-[clamp(42px,6vw,50px)] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#2f8f5b] px-5 py-2.5 text-[clamp(13px,2vw,15px)] font-extrabold text-white shadow-[0_4px_0_#206941,0_10px_22px_rgba(47,143,91,0.24)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#277b4d] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:bg-[#3A7D56] warm:shadow-[0_4px_0_#26563B] warm:hover:bg-[#316B49] dark:bg-[#4B9B6C] dark:text-[#0F1B14] dark:shadow-[0_4px_0_#2A6141] dark:hover:bg-[#5CAE7D]"
              >
                <SproutIcon className="size-4.5 shrink-0" />
                <span>{text.visitYourGarden}</span>
                <ArrowRightIcon className="size-4 shrink-0" />
              </button>
            )}
            {typeof onStartQuiz === 'function' && (
              <button
                type="button"
                onClick={() => {
                  onClose?.()
                  onStartQuiz()
                }}
                className="inline-flex min-h-[clamp(40px,5.6vw,46px)] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#315fce] px-5 py-2 text-[clamp(12.5px,1.9vw,14px)] font-extrabold text-white shadow-[0_3px_0_#224499,0_8px_18px_rgba(49,95,206,0.2)] transition-[transform,background] duration-150 hover:-translate-y-0.5 hover:bg-[#264eaf] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_3px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] dark:hover:bg-[#F2C666]"
              >
                <HelpCircleIcon className="size-4 shrink-0" />
                <span>{text.startQuiz}</span>
                <ArrowRightIcon className="size-4 shrink-0" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] w-full cursor-pointer rounded-full border-0 bg-transparent px-4 py-2 text-xs font-extrabold text-[#5b7164] transition-colors hover:bg-[#edf5ef] warm:text-[#73624E] warm:hover:bg-[#E7D5B4] dark:text-[#B9AEA0] dark:hover:bg-[#2A332D]"
            >
              {text.learningStayHere}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
