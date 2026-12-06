import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import FoxMascot from '../components/FoxMascot.jsx'
import { GardenRewardVisual } from '../components/GardenArt.jsx'
import GardenScene2D from '../components/GardenScene2D.jsx'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  FeatherPenIcon,
  HelpCircleIcon,
  SparklesIcon,
  SproutIcon,
} from '../components/Icons.jsx'
import PageLoader from '../components/PageLoader.jsx'
import {
  COMPANION_GENERAL_MESSAGES,
  FLYING_BIRD_PROP,
  GARDEN_REWARD_PROGRESSION,
  getGardenRewardById,
  getLocalizedGardenText,
  getVisibleGardenSceneEntries,
  pickRewardTapMessage,
  pickWorldPropMessage,
} from '../data/gardenCatalog.js'
import { stories as builtInStories } from '../data/stories.js'
import { getStoryChallenge } from '../data/storyChallenges/index.js'
import { playBirdSongChirp, playShortBirdChirp } from '../lib/gardenSounds.js'
import {
  clearPendingRewardAnimation,
  GARDEN_UPDATED_EVENT,
  getGardenState,
  MAX_WRITTEN_STORY_GARDEN_CREDITS,
} from '../lib/garden.js'
import { getStoryTitle } from '../lib/storyContent.js'
import { getAllUserStories } from '../lib/userStories.js'

const BUILT_IN_STORY_MAP = new Map(builtInStories.map((story) => [story.id, story]))
const TOTAL_BUILT_IN_STORIES = builtInStories.length
const TOTAL_STORY_QUIZZES = builtInStories.filter((story) => Boolean(getStoryChallenge(story.id))).length

// Default to real live progress; keep the 0–15 Preview bar available for testing.
const DEFAULT_TEST_PREVIEW_COUNT = null

function buildPreviewEntries(count) {
  return GARDEN_REWARD_PROGRESSION.slice(0, Math.max(0, count)).map((reward) => ({
    rewardId: reward.id,
    learningNumber: reward.learningNumber,
    storyId: null,
    unlockedAt: '',
    reward,
    story: null,
  }))
}

export default function GardenPage({
  text,
  language,
  onNavigate,
  onBack,
}) {
  const [garden, setGarden] = useState(null)
  const [userStoryTitles, setUserStoryTitles] = useState(() => new Map())
  const [status, setStatus] = useState('loading')
  const [previewCount, setPreviewCount] = useState(DEFAULT_TEST_PREVIEW_COUNT)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [selectedRewardId, setSelectedRewardId] = useState(
    DEFAULT_TEST_PREVIEW_COUNT > 0
      ? GARDEN_REWARD_PROGRESSION[DEFAULT_TEST_PREVIEW_COUNT - 1]?.id || null
      : null,
  )
  const [gardenMessage, setGardenMessage] = useState('')
  const [tappedRewardId, setTappedRewardId] = useState(null)
  const [tapBurstNonce, setTapBurstNonce] = useState(0)
  const [tappedProp, setTappedProp] = useState(null)
  const [playEffect, setPlayEffect] = useState(null)
  const [newlyArrivedRewardId, setNewlyArrivedRewardId] = useState(null)
  const [skySparkle, setSkySparkle] = useState(false)
  const [soilSparkle, setSoilSparkle] = useState(false)
  const tapCountsRef = useRef({})
  const propTapCountsRef = useRef({})
  const tapTimerRef = useRef(null)
  const propTimerRef = useRef(null)
  const playTimerRef = useRef(null)
  const skyTimerRef = useRef(null)
  const soilTimerRef = useRef(null)

  const loadGarden = useCallback(async ({ syncHistory = false } = {}) => {
    try {
      const [nextGarden, savedUserStories] = await Promise.all([
        getGardenState({ syncFromLocalHistory: syncHistory }),
        getAllUserStories().catch(() => []),
      ])
      const titleMap = new Map()
      for (const story of savedUserStories) {
        if (story?.id && typeof story.title === 'string' && story.title.trim()) {
          titleMap.set(story.id, story.title.trim())
        }
      }
      setUserStoryTitles(titleMap)
      setGarden(nextGarden)
      setStatus('ready')
      return nextGarden
    } catch {
      setStatus('error')
      return null
    }
  }, [])

  useEffect(() => {
    let active = true
    loadGarden({ syncHistory: true }).then((loaded) => {
      if (!active || !loaded) return
      if (DEFAULT_TEST_PREVIEW_COUNT !== null) {
        if (DEFAULT_TEST_PREVIEW_COUNT > 0) {
          const latest = GARDEN_REWARD_PROGRESSION[DEFAULT_TEST_PREVIEW_COUNT - 1]
          setSelectedRewardId(latest.id)
          setGardenMessage(pickRewardTapMessage(latest, language, 0))
        } else {
          setSelectedRewardId(null)
          setGardenMessage(getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.emptyGarden, language))
        }
        return
      }
      if (loaded.pendingAnimationRewardId) {
        const reward = getGardenRewardById(loaded.pendingAnimationRewardId)
        setNewlyArrivedRewardId(loaded.pendingAnimationRewardId)
        setSelectedRewardId(loaded.pendingAnimationRewardId)
        if (reward) {
          setGardenMessage(getLocalizedGardenText(reward.celebrationMessage, language))
        }
        clearPendingRewardAnimation().catch(() => {})
      } else if (loaded.gardenItems.length > 0) {
        const latestItem = loaded.gardenItems[loaded.gardenItems.length - 1]
        const latestReward = getGardenRewardById(latestItem.rewardId)
        setSelectedRewardId(latestItem.rewardId)
        if (latestReward) {
          setGardenMessage(pickRewardTapMessage(latestReward, language, 0))
        }
      } else {
        setGardenMessage(getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.emptyGarden, language))
      }
    })
    return () => {
      active = false
    }
    // Only run initial arrival sync once on mount; language changes handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadGarden])

  useEffect(() => {
    const refresh = () => loadGarden({ syncHistory: false })
    window.addEventListener(GARDEN_UPDATED_EVENT, refresh)
    return () => window.removeEventListener(GARDEN_UPDATED_EVENT, refresh)
  }, [loadGarden])

  const isPreviewMode = previewCount !== null

  const realUnlockedEntries = useMemo(() => {
    return (garden?.gardenItems || [])
      .map((item) => {
        const reward = getGardenRewardById(item.rewardId)
        if (!reward) return null
        const builtInStory = item.storyId ? BUILT_IN_STORY_MAP.get(item.storyId) || null : null
        const resolvedTitle = builtInStory
          ? getStoryTitle(builtInStory, language)
          : item.storyTitle ||
            (item.storyId ? userStoryTitles.get(item.storyId) || '' : '') ||
            (item.activityType === 'write' ? text.writtenByYou : '')
        return {
          ...item,
          reward,
          story: builtInStory,
          displayStoryTitle: resolvedTitle,
        }
      })
      .filter(Boolean)
  }, [garden, language, text.writtenByYou, userStoryTitles])

  const unlockedEntries = useMemo(() => {
    if (isPreviewMode) {
      return buildPreviewEntries(previewCount)
    }
    return realUnlockedEntries
  }, [isPreviewMode, previewCount, realUnlockedEntries])

  const unlockedMap = useMemo(() => {
    const map = new Map()
    for (const entry of unlockedEntries) {
      map.set(entry.rewardId, entry)
    }
    return map
  }, [unlockedEntries])

  const activeCompletedCount = isPreviewMode
    ? previewCount
    : unlockedEntries.length

  // Keep message bar synced when switching app language (EN <-> MY).
  useEffect(() => {
    if (!garden) return
    if (selectedRewardId) {
      const reward = getGardenRewardById(selectedRewardId)
      if (reward) {
        const tapCount = tapCountsRef.current[reward.id] || 0
        setGardenMessage(
          newlyArrivedRewardId === reward.id
            ? getLocalizedGardenText(reward.celebrationMessage, language)
            : pickRewardTapMessage(reward, language, tapCount),
        )
        return
      }
    }
    if (activeCompletedCount === 0) {
      setGardenMessage(getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.emptyGarden, language))
    } else {
      setGardenMessage(getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.lockedHint, language))
    }
  }, [activeCompletedCount, garden, language, newlyArrivedRewardId, selectedRewardId])

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current)
      if (propTimerRef.current) window.clearTimeout(propTimerRef.current)
      if (playTimerRef.current) window.clearTimeout(playTimerRef.current)
      if (skyTimerRef.current) window.clearTimeout(skyTimerRef.current)
      if (soilTimerRef.current) window.clearTimeout(soilTimerRef.current)
    }
  }, [])

  const completedReadsCount = garden?.completedStoryReads?.length || 0
  const completedQuizzesCount = garden?.completedStoryQuizzes?.length || 0
  const completedWritesCount = garden?.completedStoryWrites?.length || 0
  const allGardenStagesUnlocked = realUnlockedEntries.length >= GARDEN_REWARD_PROGRESSION.length

  const selectedEntry = useMemo(() => {
    if (!selectedRewardId) return null
    return unlockedEntries.find((entry) => entry.rewardId === selectedRewardId) || null
  }, [selectedRewardId, unlockedEntries])

  const displayedStageNumber = useMemo(() => {
    const visible = getVisibleGardenSceneEntries(unlockedEntries, selectedRewardId)
    let maxStage = 0
    for (const entry of visible) {
      const num = (entry?.reward || entry)?.learningNumber || 0
      if (num > maxStage) maxStage = num
    }
    return maxStage
  }, [unlockedEntries, selectedRewardId])

  const hasBirdsUnlocked = displayedStageNumber >= FLYING_BIRD_PROP.minStage

  const handleSelectPreviewStage = (nextCount) => {
    setPreviewCount(nextCount)
    if (nextCount === null) {
      const latest = realUnlockedEntries[realUnlockedEntries.length - 1] || null
      setSelectedRewardId(latest?.rewardId || null)
      setNewlyArrivedRewardId(null)
      setGardenMessage(
        latest
          ? pickRewardTapMessage(latest.reward, language, 0)
          : getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.emptyGarden, language),
      )
      return
    }
    if (nextCount === 0) {
      setSelectedRewardId(null)
      setNewlyArrivedRewardId(null)
      setGardenMessage(getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.emptyGarden, language))
      return
    }
    const latestReward = GARDEN_REWARD_PROGRESSION[nextCount - 1]
    setSelectedRewardId(latestReward.id)
    setNewlyArrivedRewardId(latestReward.id)
    setGardenMessage(getLocalizedGardenText(latestReward.celebrationMessage, language))
  }

  const handleTapReward = (entry, { fromTimeline = false } = {}) => {
    const { reward } = entry
    const nextTapCount = (tapCountsRef.current[reward.id] || 0) + 1
    tapCountsRef.current[reward.id] = nextTapCount

    setSelectedRewardId(reward.id)
    setNewlyArrivedRewardId(fromTimeline ? reward.id : null)
    setGardenMessage(pickRewardTapMessage(reward, language, nextTapCount - 1))
    setTappedRewardId(fromTimeline ? null : reward.id)
    if (!fromTimeline) {
      setTapBurstNonce((n) => n + 1)
    }

    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current)
    if (!fromTimeline) {
      tapTimerRef.current = window.setTimeout(() => setTappedRewardId(null), 1350)
    }
  }

  const handleTapEmptySoil = () => {
    setSelectedRewardId(null)
    setNewlyArrivedRewardId(null)
    setGardenMessage(getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.emptyGarden, language))
    setSoilSparkle(true)
    if (soilTimerRef.current) window.clearTimeout(soilTimerRef.current)
    soilTimerRef.current = window.setTimeout(() => setSoilSparkle(false), 700)
  }

  const handleTapLockedMilestone = () => {
    setSelectedRewardId(null)
    setNewlyArrivedRewardId(null)
    setGardenMessage(getLocalizedGardenText(COMPANION_GENERAL_MESSAGES.lockedHint, language))
  }

  const handleTapSky = () => {
    setSkySparkle(true)
    if (skyTimerRef.current) window.clearTimeout(skyTimerRef.current)
    skyTimerRef.current = window.setTimeout(() => setSkySparkle(false), 900)
  }

  const handleTapWorldProp = (prop) => {
    const nextTapCount = (propTapCountsRef.current[prop.id] || 0) + 1
    propTapCountsRef.current[prop.id] = nextTapCount

    if (prop.id === 'sign-bird' || prop.id === 'birdhouse' || prop.id === 'flying-bird') {
      playShortBirdChirp()
    }

    setNewlyArrivedRewardId(null)
    setGardenMessage(pickWorldPropMessage(prop, language, nextTapCount - 1))
    setTappedProp({ id: prop.id, nonce: Date.now() + nextTapCount })

    if (propTimerRef.current) window.clearTimeout(propTimerRef.current)
    propTimerRef.current = window.setTimeout(() => setTappedProp(null), 1150)
  }

  const handleGardenPlayAction = (actionType) => {
    const nonce = Date.now() + Math.floor(Math.random() * 1000)
    setPlayEffect({ type: actionType, nonce })
    if (playTimerRef.current) window.clearTimeout(playTimerRef.current)
    playTimerRef.current = window.setTimeout(() => setPlayEffect(null), 1350)

    const rustleTargetId =
      selectedEntry?.rewardId ||
      unlockedEntries[unlockedEntries.length - 1]?.rewardId ||
      null

    if (actionType === 'water') {
      if (activeCompletedCount >= 1) {
        setTappedProp({ id: 'watering-can', nonce })
        if (propTimerRef.current) window.clearTimeout(propTimerRef.current)
        propTimerRef.current = window.setTimeout(() => setTappedProp(null), 1150)
      } else {
        setSoilSparkle(true)
        if (soilTimerRef.current) window.clearTimeout(soilTimerRef.current)
        soilTimerRef.current = window.setTimeout(() => setSoilSparkle(false), 800)
      }
      if (rustleTargetId) {
        setTappedRewardId(rustleTargetId)
        setTapBurstNonce((n) => n + 1)
        if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current)
        tapTimerRef.current = window.setTimeout(() => setTappedRewardId(null), 1250)
      }
      setGardenMessage(
        activeCompletedCount === 0
          ? text.gardenPlayWaterEmptyMessage
          : text.gardenPlayWaterMessage,
      )
      return
    }

    if (actionType === 'song') {
      playBirdSongChirp()
      setTappedProp({ id: 'birds-sing', nonce })
      if (propTimerRef.current) window.clearTimeout(propTimerRef.current)
      propTimerRef.current = window.setTimeout(() => setTappedProp(null), 1400)
      setGardenMessage(text.gardenPlaySongMessage)
      return
    }

    // Magic Sparkles
    setSkySparkle(true)
    if (skyTimerRef.current) window.clearTimeout(skyTimerRef.current)
    skyTimerRef.current = window.setTimeout(() => setSkySparkle(false), 1000)
    if (activeCompletedCount >= 9) {
      setTappedProp({ id: 'lantern-both', nonce })
      if (propTimerRef.current) window.clearTimeout(propTimerRef.current)
      propTimerRef.current = window.setTimeout(() => setTappedProp(null), 1150)
    }
    if (rustleTargetId) {
      setTappedRewardId(rustleTargetId)
      setTapBurstNonce((n) => n + 1)
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current)
      tapTimerRef.current = window.setTimeout(() => setTappedRewardId(null), 1300)
    }
    setGardenMessage(text.gardenPlaySparkleMessage)
  }

  if (status === 'loading') {
    return (
      <section className="mx-auto max-w-[1200px] pt-1 pb-6">
        <PageLoader label={text.gardenLoading} />
      </section>
    )
  }

  if (status === 'error' || !garden) {
    return (
      <section className="mx-auto max-w-[1200px] pt-1 pb-6">
        <div className="mb-4">
          <BackButton label={text.back} onClick={onBack} />
        </div>
        <div className="rounded-[24px] border border-line bg-card p-6 text-center warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:bg-[#221F1C]">
          <p className="m-0 text-sm font-bold text-ink">{text.gardenLoadError}</p>
        </div>
      </section>
    )
  }

  const totalConfiguredRewards = GARDEN_REWARD_PROGRESSION.length
  const progressPct = Math.min(100, Math.round((activeCompletedCount / totalConfiguredRewards) * 100))

  return (
    <section className="mx-auto max-w-[1180px] pt-1 pb-12 max-compact:pb-8">
      {/* Slim Airy Top Row: Back + Compact Learning Progress Pill */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 max-compact:mb-2 max-compact:flex-nowrap">
        <BackButton label={text.back} onClick={onBack} />

        <div className="inline-flex min-w-0 items-center gap-[clamp(6px,1.4vw,10px)] rounded-full border border-[#c7e4ce] bg-white/90 py-[clamp(3px,0.8vw,5px)] pr-[clamp(9px,2vw,14px)] pl-[clamp(5px,1.2vw,8px)] shadow-[0_6px_18px_rgba(32,94,54,0.08)] backdrop-blur-xs warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 dark:border-[#395340] dark:bg-[#202621]/95">
          <span className="grid size-[clamp(24px,4.5vw,30px)] shrink-0 place-items-center rounded-full bg-[#e3f7e9] text-[#1f6a3c] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#273C2E] dark:text-[#A9DFBA]">
            <SproutIcon className="size-[clamp(13px,2.4vw,17px)]" />
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <div className="min-w-0 leading-tight">
              <span className="block font-story text-[clamp(11.5px,2vw,13.5px)] font-extrabold text-[#19442e] warm:text-[#3E3226] dark:text-[#F7EFE2]">
                {activeCompletedCount}
                <span className="font-bold opacity-55"> / {totalConfiguredRewards}</span>
              </span>
              <span className="block truncate text-[clamp(9px,1.5vw,10.5px)] font-bold text-[#4a6e58] warm:text-[#6B5A45] dark:text-[#B9AEA0]">
                {text.gardenLearningsCompletedLabel}
              </span>
            </div>
            <div
              className="h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-[#e0f0e4] warm:bg-[#DFCA9E] dark:bg-[#2E3B32] max-compact:hidden"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#45a866] to-[#2f8f5b] transition-[width] duration-500 warm:from-[#7B996B] warm:to-[#4F784E] dark:from-[#6FA684] dark:to-[#EAB952]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Storybook Title + Collapsible 0–15 Preview Toggle Pill */}
      <header className="mb-3.5 flex flex-col gap-2.5 max-compact:mb-2.5 max-compact:gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#c3e3cb] bg-[#eaf8ee] px-[clamp(7px,1.6vw,10px)] py-[clamp(2px,0.4vw,3px)] text-[clamp(9px,1.4vw,10.5px)] font-extrabold tracking-wider text-[#1f6a3c] uppercase warm:border-[#9AB587] warm:bg-[#C6D8B9]/85 warm:text-[#2F3E28] dark:border-[#3A5943] dark:bg-[#223327] dark:text-[#A9DFBA]">
              <SproutIcon className="size-[clamp(10px,1.6vw,12px)] shrink-0" />
              <span>{text.gardenEyebrow}</span>
            </span>
            <h1 className="mt-1 mb-0.5 font-story text-[clamp(22px,3.6vw,36px)] leading-[1.15] font-extrabold tracking-[-0.015em] text-[#173f2a] my:leading-[1.5] warm:text-[#3A2E22] dark:text-[#F7EFE2]">
              {text.gardenTitle}
            </h1>
            <p className="m-0 max-w-[660px] text-[clamp(12.5px,1.7vw,15px)] leading-relaxed font-semibold text-[#476855] my:leading-[1.75] warm:text-[#6B5A45] dark:text-[#C5B9A8]">
              {text.gardenSubtitle}
            </p>
          </div>

          {/* Demo for Judges Toggle Pill */}
          <button
            type="button"
            onClick={() => setPreviewOpen((open) => !open)}
            aria-expanded={previewOpen}
            className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 self-start rounded-full border px-4 py-2 text-[13px] font-extrabold transition-[transform,background,border-color,box-shadow] duration-150 hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus my:leading-[1.5] max-compact:min-h-9 max-compact:px-3.5 max-compact:py-1.5 max-compact:text-xs ${
              isPreviewMode || previewOpen
                ? 'border-[#1f6a3c] bg-[#2f8f5b] text-white shadow-[0_3px_0_#1e643c,0_6px_14px_rgba(31,106,60,0.22)] hover:bg-[#277b4d] warm:border-[#5D4420] warm:bg-[#6B5028] warm:text-[#FAF1DE] warm:shadow-[0_3px_0_#4A3518] warm:hover:bg-[#5E4521] dark:border-[#EAB952] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22] dark:hover:bg-[#F2C666]'
                : 'border-[#b9dec3] bg-white/95 text-[#1f5c37] shadow-[0_3px_0_#cce6d3,0_4px_12px_rgba(32,94,54,0.08)] hover:border-[#85bf95] hover:bg-[#f2fbf5] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_3px_0_#C6A76E] warm:hover:bg-[#FAF1DE] dark:border-[#3A5943] dark:bg-[#1E2721] dark:text-[#D5E7DA] dark:shadow-[0_3px_0_#111713] dark:hover:border-[#6FA684] dark:hover:bg-[#243028]'
            }`}
          >
            <SparklesIcon className="size-4 shrink-0 max-compact:size-3.5" />
            <span>
              {isPreviewMode
                ? text.gardenDemoActiveToggle.replace('{count}', String(previewCount))
                : text.gardenDemoToggle}
            </span>
          </button>
        </div>

        {/* Collapsible Compact 0–15 Demo Stage Bar */}
        {previewOpen && (
          <div className="no-scrollbar flex w-fit max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-[#cde4d3] bg-white/90 px-[clamp(6px,1.4vw,10px)] py-[clamp(4px,0.8vw,6px)] shadow-[0_4px_14px_rgba(32,94,54,0.06)] backdrop-blur-xs warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 dark:border-[#38503E] dark:bg-[#1E2520]/92 max-compact:w-full">
            <span className="shrink-0 rounded-full bg-[#2f8f5b]/12 px-[clamp(6px,1.2vw,8px)] py-0.5 text-[clamp(9px,1.4vw,10px)] font-extrabold tracking-wide text-[#1f6a3c] uppercase warm:bg-[#6B5028]/14 warm:text-[#5B411E] dark:bg-[#EAB952]/18 dark:text-[#EAB952]">
              {isPreviewMode ? text.gardenDemoBadge : text.gardenDemoLiveBadge}
            </span>
            <div className="flex flex-nowrap items-center gap-1" role="group" aria-label={text.gardenDemoGroupLabel}>
              {Array.from({ length: totalConfiguredRewards + 1 }, (_, stage) => {
                const active = isPreviewMode && previewCount === stage
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => handleSelectPreviewStage(stage)}
                    aria-pressed={active}
                    className={`grid size-[clamp(22px,4.2vw,26px)] shrink-0 cursor-pointer place-items-center rounded-full border text-[clamp(10px,1.6vw,11px)] font-extrabold transition-[transform,background,border-color,color] hover:-translate-y-0.5 ${
                      active
                        ? 'border-[#1f6a3c] bg-[#2f8f5b] text-white shadow-[0_2px_6px_rgba(31,106,60,0.28)] warm:border-[#6B5028] warm:bg-[#6B5028] warm:text-[#FAF1DE] dark:border-[#EAB952] dark:bg-[#EAB952] dark:text-[#1D1710]'
                        : 'border-transparent bg-[#eef7f0] text-[#326144] hover:border-[#a7d4b3] hover:bg-white warm:bg-[#E7D5B4] warm:text-[#4D3B26] warm:hover:bg-[#FAF1DE] dark:bg-[#263129] dark:text-[#C8DACD] dark:hover:bg-[#2E3C32]'
                    }`}
                  >
                    {stage}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => handleSelectPreviewStage(null)}
                aria-pressed={!isPreviewMode}
                className={`ml-0.5 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-[clamp(7px,1.5vw,9px)] py-0.5 text-[clamp(9.5px,1.5vw,10.5px)] font-extrabold transition-colors ${
                  !isPreviewMode
                    ? 'border-[#1f6a3c] bg-[#2f8f5b] text-white warm:border-[#6B5028] warm:bg-[#6B5028] dark:border-[#EAB952] dark:bg-[#EAB952] dark:text-[#1D1710]'
                    : 'border-[#cde4d3] bg-white text-[#2b5b3e] hover:border-[#85bf95] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#4D3B26] dark:border-[#395240] dark:bg-[#232D26] dark:text-[#D1DFD4]'
                }`}
              >
                {text.gardenDemoRealButton.replace('{count}', String(realUnlockedEntries.length))}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Showpiece Full-Width Storybook Garden Window (16:9 tablet/desktop, seamless 4:3 on phones) */}
      <div className="relative isolate overflow-hidden rounded-[clamp(18px,3vw,30px)] border border-[#c2e1c9] bg-white shadow-[0_20px_48px_rgba(25,72,44,0.13)] ring-1 ring-white/70 warm:border-[#C6A76E] warm:bg-[#F5EBD6] warm:shadow-[0_18px_42px_rgba(104,84,56,0.18)] warm:ring-[#FAF1DE]/60 dark:border-[#395240] dark:bg-[#1C231E] dark:shadow-[0_22px_50px_rgba(0,0,0,0.45)] dark:ring-white/5">
        <div className="relative">
          <GardenScene2D
            entries={unlockedEntries}
            interactive
            selectedRewardId={selectedRewardId}
            tappedRewardId={tappedRewardId}
            tapBurstNonce={tapBurstNonce}
            tappedProp={tappedProp}
            playEffect={playEffect}
            newlyArrivedRewardId={newlyArrivedRewardId}
            skySparkle={skySparkle}
            soilSparkle={soilSparkle}
            onTapReward={handleTapReward}
            onTapWorldProp={handleTapWorldProp}
            onTapEmptySoil={handleTapEmptySoil}
            onTapSky={handleTapSky}
            language={language}
            text={text}
            emptyOverlay={
              <div className="inline-flex flex-col items-center gap-1 rounded-2xl border border-white/85 bg-white/90 px-[clamp(10px,2.2vw,16px)] py-[clamp(6px,1.4vw,8px)] text-center shadow-[0_8px_22px_rgba(32,94,54,0.15)] backdrop-blur-xs warm:border-[#C6A76E] warm:bg-[#F5EBD6]/94 dark:border-[#3E5D46] dark:bg-[#1E2A22]/92">
                <SproutIcon className="size-[clamp(16px,2.4vw,20px)] text-[#2f8f5b] dark:text-[#86d29f]" />
                <span className="text-[clamp(10.5px,1.5vw,13px)] leading-snug font-extrabold text-[#1e4d33] my:leading-[1.55] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                  {text.gardenEmptyMeadowLabel}
                </span>
              </div>
            }
          />
          {/* Subtle inner picture-book vignette along frame edge */}
          <div
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_rgba(24,52,32,0.12)] dark:shadow-[inset_0_0_34px_rgba(0,0,0,0.34)]"
            aria-hidden="true"
          />
        </div>

        {/* Compact Kid-Friendly One-Tap Garden Play Bar (Water Plants · Bird Song · Magic Sparkles) */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d8ecdd] bg-[#f4fbf6] px-[clamp(10px,2.2vw,20px)] py-[clamp(7px,1.2vw,10px)] warm:border-[#D4BA87] warm:bg-[#EFE2C6] dark:border-[#2C3E31] dark:bg-[#19201B]"
          role="group"
          aria-label={text.gardenPlayLabel}
        >
          <span className="hidden text-[10.5px] font-extrabold tracking-wide text-[#2d6945] uppercase tablet:inline-flex tablet:items-center tablet:gap-1.5 warm:text-[#6B5028] dark:text-[#A9DFBA]">
            <SparklesIcon className="size-3 shrink-0" />
            <span>{text.gardenPlayLabel}</span>
          </span>
          <div className="flex w-full flex-wrap items-center justify-center gap-[clamp(6px,1.4vw,10px)] tablet:w-auto tablet:justify-end">
            <button
              type="button"
              onClick={() => handleGardenPlayAction('water')}
              className="inline-flex min-h-[clamp(28px,5vw,32px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.9vw,6px)] rounded-full border border-[#9fd0f2] bg-[#e6f5ff] px-[clamp(9px,1.8vw,13px)] py-[clamp(4px,0.7vw,5px)] text-[clamp(10.5px,1.6vw,12px)] leading-tight font-extrabold text-[#165785] shadow-[0_2px_0_#a9d4f2] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#d8efff] active:translate-y-0.5 active:shadow-none warm:border-[#9AB8C9] warm:bg-[#E4F0F7] warm:text-[#234C69] warm:shadow-[0_2px_0_#A6C0CF] dark:border-[#345978] dark:bg-[#1D3142] dark:text-[#9FD8FF] dark:shadow-[0_2px_0_#132230] dark:hover:bg-[#243D52]"
            >
              <span className="text-[clamp(12px,2vw,14px)] leading-none" aria-hidden="true">💧</span>
              <span>{text.gardenPlayWater}</span>
            </button>
            {hasBirdsUnlocked && (
              <button
                type="button"
                onClick={() => handleGardenPlayAction('song')}
                className="inline-flex min-h-[clamp(28px,5vw,32px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.9vw,6px)] rounded-full border border-[#f2c48a] bg-[#fff3e2] px-[clamp(9px,1.8vw,13px)] py-[clamp(4px,0.7vw,5px)] text-[clamp(10.5px,1.6vw,12px)] leading-tight font-extrabold text-[#8f4a14] shadow-[0_2px_0_#ebbd82] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#ffe8c7] active:translate-y-0.5 active:shadow-none warm:border-[#C9A86B] warm:bg-[#F7E8C6] warm:text-[#5B3E16] warm:shadow-[0_2px_0_#B89656] dark:border-[#694E2A] dark:bg-[#332719] dark:text-[#FFD48A] dark:shadow-[0_2px_0_#21180E] dark:hover:bg-[#3F301F]"
              >
                <span className="text-[clamp(12px,2vw,14px)] leading-none" aria-hidden="true">🎵</span>
                <span>{text.gardenPlaySong}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleGardenPlayAction('sparkle')}
              className="inline-flex min-h-[clamp(28px,5vw,32px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.9vw,6px)] rounded-full border border-[#ceb3f5] bg-[#f4ecff] px-[clamp(9px,1.8vw,13px)] py-[clamp(4px,0.7vw,5px)] text-[clamp(10.5px,1.6vw,12px)] leading-tight font-extrabold text-[#572f94] shadow-[0_2px_0_#c6a7f0] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#eadbff] active:translate-y-0.5 active:shadow-none warm:border-[#B59A74] warm:bg-[#EFE3D2] warm:text-[#553D20] warm:shadow-[0_2px_0_#A68960] dark:border-[#533F75] dark:bg-[#292038] dark:text-[#DFC7FF] dark:shadow-[0_2px_0_#1A1424] dark:hover:bg-[#342947]"
            >
              <span className="text-[clamp(12px,2vw,14px)] leading-none" aria-hidden="true">✨</span>
              <span>{text.gardenPlaySparkle}</span>
            </button>
          </div>
        </div>

        {/* Seamless Integrated Pip Companion & Plant Curiosity Footer */}
        <div
          className="flex min-h-[86px] items-start gap-[clamp(10px,2vw,14px)] border-t border-[#d8ecdd] bg-gradient-to-r from-[#f7fcf8] via-[#ffffff] to-[#f4fbf6] px-[clamp(12px,2.4vw,22px)] py-[clamp(11px,1.8vw,16px)] tablet:items-center warm:border-[#D4BA87] warm:bg-none warm:bg-[#F4E9D2] dark:border-[#304436] dark:bg-none dark:bg-[#1E2520] max-compact:min-h-[76px]"
          role="status"
          aria-live="polite"
        >
          <div className="relative grid size-[clamp(48px,7.2vw,64px)] shrink-0 place-items-center">
            <FoxMascot
              pose={
                activeCompletedCount === 0
                  ? 'gardening'
                  : newlyArrivedRewardId && selectedEntry?.reward?.id === newlyArrivedRewardId
                    ? 'celebrating'
                    : 'curious'
              }
              className="size-full drop-shadow-[0_4px_8px_rgba(32,94,54,0.14)]"
              loading="eager"
            />
            {selectedEntry && (
              <span
                className="absolute -right-1 -bottom-1 grid size-[clamp(20px,3vw,24px)] place-items-center rounded-full border border-[#bfe1c8] bg-white p-0.5 shadow-sm warm:border-[#C6A76E] warm:bg-[#FAF1DE] dark:border-[#3E5C46] dark:bg-[#1A251D]"
                aria-hidden="true"
              >
                <GardenRewardVisual reward={selectedEntry.reward} className="size-full" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="mb-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="text-[10.5px] font-extrabold tracking-wide text-[#1f6a3c] uppercase warm:text-[#6B5028] dark:text-[#EAB952]">
                {text.companionName}
              </span>
              {selectedEntry ? (
                <>
                  <span className="rounded-full bg-[#e3f6e8] px-[clamp(6px,1.4vw,8px)] py-0.5 text-[clamp(9px,1.4vw,10px)] font-extrabold tracking-wide text-[#1f6a3c] uppercase warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#253A2B] dark:text-[#A9DFBA]">
                    {text.gardenLearningNumber.replace(
                      '{number}',
                      String(selectedEntry.learningNumber),
                    )}
                  </span>
                  <strong className="font-story text-[clamp(13.5px,1.9vw,16.5px)] font-extrabold text-ink my:leading-[1.45]">
                    {getLocalizedGardenText(selectedEntry.reward.name, language)}
                  </strong>
                  {selectedEntry.displayStoryTitle && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#496d57] warm:text-[#6B5A45] dark:text-[#B9AEA0]">
                      <CheckCircleIcon className="size-3.5 shrink-0 text-[#2f8f5b] dark:text-[#78c994]" />
                      <span>
                        {(selectedEntry.activityType === 'story'
                          ? text.gardenEarnedFromStory
                          : selectedEntry.activityType === 'quiz'
                            ? text.gardenEarnedFromQuiz
                            : selectedEntry.activityType === 'write'
                              ? text.gardenEarnedFromWrite
                              : text.gardenEarnedFromRead
                        ).replace('{story}', selectedEntry.displayStoryTitle)}
                      </span>
                    </span>
                  )}
                </>
              ) : (
                <span className="rounded-full bg-[#e3f6e8] px-[clamp(6px,1.4vw,8px)] py-0.5 text-[clamp(9px,1.4vw,10px)] font-extrabold text-[#1f6a3c] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#253A2B] dark:text-[#A9DFBA]">
                  {text.companionGardenCuriosityBadge}
                </span>
              )}
            </div>
            <p className="m-0 text-[clamp(12px,1.7vw,14.5px)] leading-relaxed font-semibold text-[#233d2d] my:leading-[1.75] warm:text-[#3E3226] dark:text-[#F3ECE1]">
              “{gardenMessage || (unlockedEntries.length > 0 ? text.gardenTapToExplore : text.gardenEmptyHint)}”
            </p>
          </div>
        </div>
      </div>

      {/* Open-Choice Grow Your Garden Action Strip (Any Story or Quiz, Any Order) */}
      <div className="mt-[clamp(14px,2.4vw,20px)] flex flex-col gap-3 rounded-[clamp(18px,3vw,24px)] border border-[#d6e4f2] bg-gradient-to-r from-[#f8fbff] via-[#ffffff] to-[#f4faf6] px-[clamp(14px,2.6vw,22px)] py-[clamp(12px,2vw,16px)] shadow-[0_8px_24px_rgba(32,54,84,0.06)] tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-4 warm:border-[#C6A76E] warm:bg-none warm:bg-[#F2E6CE] dark:border-line dark:bg-none dark:bg-[#221F1C]">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-[clamp(4px,1vw,7px)]">
            <span className="inline-flex items-center gap-1 text-[clamp(9.5px,1.4vw,11px)] font-extrabold tracking-wide text-[#2b58b8] uppercase warm:text-[#6B5028] dark:text-[#EAB952]">
              <SparklesIcon className="size-[clamp(11px,1.6vw,13px)] shrink-0" />
              <span>{text.gardenNextLearningTitle}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f7ec] px-[clamp(6px,1.4vw,9px)] py-[clamp(1.5px,0.4vw,2.5px)] text-[clamp(9.5px,1.5vw,11px)] font-extrabold text-[#1f6a3c] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#223528] dark:text-[#A9DFBA]">
              <BookOpenIcon className="size-[clamp(10px,1.6vw,12px)] shrink-0" />
              <span>
                {text.gardenStoriesProgressPill
                  .replace('{count}', String(completedReadsCount))
                  .replace('{total}', String(TOTAL_BUILT_IN_STORIES))}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ece8ff] px-[clamp(6px,1.4vw,9px)] py-[clamp(1.5px,0.4vw,2.5px)] text-[clamp(9.5px,1.5vw,11px)] font-extrabold text-[#4c34a6] warm:bg-[#E7D5B4] warm:text-[#5B4631] dark:bg-[#332B1D] dark:text-[#F5D284]">
              <HelpCircleIcon className="size-[clamp(10px,1.6vw,12px)] shrink-0" />
              <span>
                {text.gardenQuizzesProgressPill
                  .replace('{count}', String(completedQuizzesCount))
                  .replace('{total}', String(TOTAL_STORY_QUIZZES))}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff1dc] px-[clamp(6px,1.4vw,9px)] py-[clamp(1.5px,0.4vw,2.5px)] text-[clamp(9.5px,1.5vw,11px)] font-extrabold text-[#9b5b19] warm:bg-[#E2C29B] warm:text-[#3E3226] dark:bg-[#3A2720] dark:text-[#F3B89E]">
              <FeatherPenIcon className="size-[clamp(10px,1.6vw,12px)] shrink-0" />
              <span>
                {text.gardenWritesProgressPill
                  .replace('{count}', String(completedWritesCount))
                  .replace('{total}', String(MAX_WRITTEN_STORY_GARDEN_CREDITS))}
              </span>
            </span>
          </div>
          <h2 className="mt-1.5 mb-0.5 font-story text-[clamp(15px,2.1vw,19px)] font-extrabold text-ink my:leading-[1.5]">
            {allGardenStagesUnlocked ? text.gardenAllAvailableDoneTitle : text.gardenOpenChoiceTitle}
          </h2>
          <p className="m-0 text-[clamp(11px,1.5vw,12.5px)] leading-relaxed font-semibold text-muted my:leading-[1.7]">
            {allGardenStagesUnlocked ? text.gardenAllAvailableDoneBody : text.gardenOpenChoiceBody}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-[clamp(6px,1.4vw,9px)]">
          <button
            type="button"
            onClick={() => onNavigate?.('library')}
            className="inline-flex min-h-[clamp(32px,5.4vw,36px)] cursor-pointer items-center justify-center gap-[clamp(4px,1vw,6px)] whitespace-nowrap rounded-full border-0 bg-[#2f8f5b] px-[clamp(10px,1.8vw,15px)] py-[clamp(5px,0.9vw,7px)] text-center text-[clamp(10.5px,1.6vw,12px)] leading-tight font-extrabold text-white shadow-[0_2px_0_#206941,0_6px_14px_rgba(47,143,91,0.2)] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#277b4d] active:translate-y-0.5 active:shadow-none warm:bg-[#3A7D56] warm:shadow-[0_2px_0_#26563B] warm:hover:bg-[#316B49] dark:bg-[#4B9B6C] dark:text-[#0F1B14] dark:shadow-[0_2px_0_#2A6141] dark:hover:bg-[#5CAE7E]"
          >
            <BookOpenIcon className="size-[clamp(13px,2vw,15px)] shrink-0" />
            <span>{text.browseLibrary}</span>
            <ArrowRightIcon className="size-[clamp(11px,1.6vw,13px)] shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('quiz')}
            className="inline-flex min-h-[clamp(32px,5.4vw,36px)] cursor-pointer items-center justify-center gap-[clamp(4px,1vw,6px)] whitespace-nowrap rounded-full border-0 bg-[#315fce] px-[clamp(10px,1.8vw,15px)] py-[clamp(5px,0.9vw,7px)] text-center text-[clamp(10.5px,1.6vw,12px)] leading-tight font-extrabold text-white shadow-[0_2px_0_#224499,0_6px_14px_rgba(49,95,206,0.2)] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#264eaf] active:translate-y-0.5 active:shadow-none warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_2px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22] dark:hover:bg-[#F2C666]"
          >
            <HelpCircleIcon className="size-[clamp(13px,2vw,15px)] shrink-0" />
            <span>{text.gardenTakeQuizCta}</span>
            <ArrowRightIcon className="size-[clamp(11px,1.6vw,13px)] shrink-0" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('myStories')}
            className="inline-flex min-h-[clamp(32px,5.4vw,36px)] cursor-pointer items-center justify-center gap-[clamp(4px,1vw,6px)] whitespace-nowrap rounded-full border-0 bg-[#c9762e] px-[clamp(10px,1.8vw,15px)] py-[clamp(5px,0.9vw,7px)] text-center text-[clamp(10.5px,1.6vw,12px)] leading-tight font-extrabold text-white shadow-[0_2px_0_#965219,0_6px_14px_rgba(201,118,46,0.2)] transition-[transform,background] hover:-translate-y-0.5 hover:bg-[#b56622] active:translate-y-0.5 active:shadow-none warm:bg-[#C28D64] warm:text-[#FAF1DE] warm:shadow-[0_2px_0_#8E603D] warm:hover:bg-[#B27B52] dark:bg-[#D98258] dark:text-[#1D1510] dark:shadow-[0_2px_0_#9A5232] dark:hover:bg-[#E4926A]"
          >
            <FeatherPenIcon className="size-[clamp(13px,2vw,15px)] shrink-0" />
            <span>{text.gardenWriteStoryCta}</span>
            <ArrowRightIcon className="size-[clamp(11px,1.6vw,13px)] shrink-0" />
          </button>
        </div>
      </div>

      {/* Elevated Learning Journey Timeline */}
      <section
        className="mt-[clamp(14px,2.4vw,20px)] rounded-[clamp(18px,3vw,28px)] border border-[#d4e7d8] bg-card p-[clamp(14px,2.6vw,24px)] shadow-[0_10px_28px_rgba(32,94,54,0.06)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-[#344739] dark:bg-[#20241F]"
        aria-labelledby="learning-journey-heading"
      >
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5 max-compact:mb-3">
          <div className="min-w-0">
            <h2
              id="learning-journey-heading"
              className="m-0 font-story text-[clamp(17px,2.6vw,23px)] font-extrabold text-ink my:leading-[1.5]"
            >
              {text.gardenJourneyTitle}
            </h2>
            <p className="mt-0.5 mb-0 text-[clamp(11.5px,1.5vw,12.5px)] font-semibold text-muted my:leading-[1.65]">
              {text.gardenJourneySubtitle}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#eaf8ee] px-[clamp(8px,1.6vw,12px)] py-[clamp(2.5px,0.6vw,4px)] text-[clamp(10px,1.5vw,12px)] font-extrabold text-[#1f6a3c] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#24362A] dark:text-[#A9DFBA]">
            {text.gardenJourneyProgress
              .replace('{count}', String(activeCompletedCount))
              .replace('{total}', String(totalConfiguredRewards))}
          </span>
        </div>

        {/* Continuous Growth Progress Bar */}
        <div
          className="mb-4 h-2 w-full overflow-hidden rounded-full bg-[#e6f3ea] warm:bg-[#DFCA9E] dark:bg-[#29352C] max-compact:mb-3"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#78c982] via-[#3fa062] to-[#287d4b] transition-[width] duration-500 warm:from-[#9EB887] warm:via-[#6E925B] warm:to-[#4B6F46] dark:from-[#5D9972] dark:via-[#7FB98E] dark:to-[#EAB952]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-5 gap-[clamp(8px,1.5vw,12px)] max-tablet:grid-cols-3 max-compact:grid-cols-2">
          {GARDEN_REWARD_PROGRESSION.map((reward) => {
            const unlockedItem = unlockedMap.get(reward.id) || null
            const isUnlocked = Boolean(unlockedItem)
            const isSelected = selectedRewardId === reward.id
            const displayStoryTitle = unlockedItem?.displayStoryTitle || ''

            if (isUnlocked) {
              return (
                <button
                  key={reward.id}
                  type="button"
                  onClick={() => handleTapReward(unlockedItem, { fromTimeline: true })}
                  aria-pressed={isSelected}
                  className={`group relative flex min-w-0 cursor-pointer flex-col items-center rounded-[clamp(14px,2vw,16px)] border p-[clamp(10px,1.8vw,12px)] text-center transition-[transform,border-color,background,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                    isSelected
                      ? 'border-[#2f8f5b] bg-gradient-to-b from-[#edfbf1] to-[#e1f6e8] shadow-[0_6px_16px_rgba(47,143,91,0.16)] ring-2 ring-[#2f8f5b]/25 warm:border-[#6B8B5C] warm:bg-none warm:bg-[#CEDEB9] warm:ring-[#6B8B5C]/25 dark:border-[#EAB952] dark:bg-none dark:bg-[#293227] dark:ring-[#EAB952]/30'
                      : 'border-[#d3e8d7] bg-[#fafdfb] hover:border-[#94cc9f] hover:bg-white warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:hover:bg-[#FFF7E6] dark:border-[#344A3A] dark:bg-[#19201B] dark:hover:border-[#4D6E56] dark:hover:bg-[#232D26]'
                  }`}
                >
                  <span
                    className={`rounded-full px-[clamp(6px,1.2vw,8px)] py-0.5 text-[clamp(8.5px,1.3vw,10px)] font-extrabold tracking-wide uppercase ${
                      isSelected
                        ? 'bg-[#2f8f5b] text-white warm:bg-[#4F6F45] dark:bg-[#EAB952] dark:text-[#1D1710]'
                        : 'bg-[#e7f6ec] text-[#2c7246] warm:bg-[#E7D5B4] warm:text-[#6B5028] dark:bg-[#233428] dark:text-[#A9DFBA]'
                    }`}
                  >
                    {text.gardenLearningNumber.replace('{number}', String(reward.learningNumber))}
                  </span>
                  <div className="my-[clamp(6px,1.2vw,8px)] size-[clamp(48px,8vw,60px)] transition-transform duration-200 group-hover:scale-106">
                    <GardenRewardVisual reward={reward} className="size-full" />
                  </div>
                  <strong className="font-story text-[clamp(11.5px,1.6vw,12.5px)] font-extrabold text-ink my:leading-[1.45]">
                    {getLocalizedGardenText(reward.name, language)}
                  </strong>
                  {displayStoryTitle && (
                    <span className="mt-0.5 inline-flex max-w-full items-center gap-1 text-[clamp(9.5px,1.3vw,10.5px)] font-semibold text-muted">
                      {unlockedItem.activityType === 'quiz' ? (
                        <HelpCircleIcon className="size-3 shrink-0 text-[#4c34a6] warm:text-[#6B5028] dark:text-[#EAB952]" />
                      ) : unlockedItem.activityType === 'write' ? (
                        <FeatherPenIcon className="size-3 shrink-0 text-[#9b5b19] warm:text-[#8E603D] dark:text-[#F3B89E]" />
                      ) : (
                        <BookOpenIcon className="size-3 shrink-0 text-[#2f8f5b] warm:text-[#4F6F45] dark:text-[#86d29f]" />
                      )}
                      <span className="truncate">{displayStoryTitle}</span>
                    </span>
                  )}
                </button>
              )
            }

            // Locked milestone: NEVER reveal what plant/reward comes before learning is completed!
            return (
              <button
                key={reward.id}
                type="button"
                onClick={handleTapLockedMilestone}
                className="flex min-w-0 cursor-pointer flex-col items-center justify-center rounded-[clamp(14px,2vw,16px)] border border-dashed border-[#c7d9cc] bg-[#f4f8f5]/70 p-[clamp(10px,1.8vw,12px)] text-center opacity-85 transition-colors hover:border-[#9ec4a8] hover:bg-[#edf6ef] warm:border-[#C6A76E]/75 warm:bg-[#E7D5B4]/55 warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E]/75 dark:border-[#3A473E] dark:bg-[#191D1A]/80 dark:hover:border-[#536958] dark:hover:bg-[#222924]"
              >
                <span className="text-[clamp(9.5px,1.3vw,10px)] font-extrabold tracking-wide text-muted uppercase">
                  {text.gardenLearningNumber.replace('{number}', String(reward.learningNumber))}
                </span>
                <div
                  className="my-[clamp(6px,1.2vw,8px)] grid size-[clamp(44px,7.5vw,56px)] place-items-center rounded-full border border-dashed border-[#b6ccb9] bg-white/75 font-story text-[clamp(20px,3vw,24px)] font-extrabold text-[#7d9c85] warm:border-[#B3934E]/60 warm:bg-[#F2E6CE]/70 warm:text-[#8C7453] dark:border-[#3E5043] dark:bg-[#232A25] dark:text-[#7E9484]"
                  aria-hidden="true"
                >
                  ?
                </div>
                <strong className="font-story text-[clamp(11.5px,1.6vw,12.5px)] font-extrabold text-muted my:leading-[1.45]">
                  {text.gardenMysteryReward}
                </strong>
                <span className="mt-0.5 text-[clamp(9.5px,1.3vw,10px)] leading-snug font-semibold text-muted/85 my:leading-[1.5]">
                  {text.gardenCompleteToReveal}
                </span>
              </button>
            )
          })}
        </div>
      </section>
    </section>
  )
}
