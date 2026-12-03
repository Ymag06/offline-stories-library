import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import BackButton from '../components/BackButton.jsx'
import {
  GardenDecorationSvg,
  GardenPlantSvg,
  IsometricIslandBackdrop,
  IsometricSoilPlotSvg,
  SeedPacketSvg,
} from '../components/GardenArt.jsx'
import {
  BookOpenIcon,
  CheckCircleIcon,
  FeatherPenIcon,
  HelpCircleIcon,
  PlusIcon,
  SparklesIcon,
  SproutIcon,
  StarIcon,
  WaterDropIcon,
} from '../components/Icons.jsx'
import PageLoader from '../components/PageLoader.jsx'
import OwlMascot from '../components/OwlMascot.jsx'
import {
  GARDEN_DECORATIONS,
  GARDEN_PLANTS,
  GARDEN_PLOT_COUNT,
  getGardenPlant,
  MAX_GROWTH_STAGE,
  WATER_COST_POINTS,
} from '../data/gardenCatalog.js'
import { stories as builtInStories } from '../data/stories.js'
import {
  buyDecoration,
  buyExtraSeed,
  GARDEN_UPDATED_EVENT,
  getDiscoveredPlantIds,
  getGardenState,
  plantSeedInPlot,
  returnPlotPlantToBag,
  toggleDecorationPlacement,
  waterPlot,
} from '../lib/garden.js'
import { POINTS_UPDATED_EVENT } from '../lib/points.js'
import { usePointsSummary } from '../lib/usePointsSummary.js'

const BUILT_IN_STORY_MAP = new Map(builtInStories.map((story) => [story.id, story]))

// 2.5D isometric diamond positions around the 3x3 raised planter beds
const ISO_DECORATION_LAYOUT = {
  birdhouse: { left: 28.5, top: 31, widthClass: 'w-[9%] min-w-[34px]', zIndex: 14, burst: '♪ ♫', reactionKey: 'gardenTapBirdhouse' },
  lantern: { left: 71.5, top: 31, widthClass: 'w-[8.5%] min-w-[32px]', zIndex: 14, burst: '✦ ✧', reactionKey: 'gardenTapLantern' },
  butterflies: { left: 50, top: 22.5, widthClass: 'w-[12%] min-w-[44px]', zIndex: 48, burst: '✨ 🌸', reactionKey: 'gardenTapButterflies' },
  bench: { left: 16.5, top: 52.5, widthClass: 'w-[11.5%] min-w-[42px]', zIndex: 28, burst: '📖 ✨', reactionKey: 'gardenTapBench' },
  pond: { left: 83, top: 53.5, widthClass: 'w-[13%] min-w-[48px]', zIndex: 28, burst: '💧 〰', reactionKey: 'gardenTapPond' },
  ladybug: { left: 32.5, top: 75.5, widthClass: 'w-[8.5%] min-w-[32px]', zIndex: 44, burst: '♥ ✦', reactionKey: 'gardenTapLadybug' },
}

const AMBIENT_MOTES = [
  { left: '18%', top: '26%', delay: '0s' },
  { left: '37%', top: '18%', delay: '-1.4s' },
  { left: '63%', top: '20%', delay: '-2.7s' },
  { left: '82%', top: '34%', delay: '-0.8s' },
  { left: '24%', top: '66%', delay: '-2.1s' },
  { left: '76%', top: '68%', delay: '-3.2s' },
]

function getIsoPlotPosition(plotId) {
  const row = Math.floor(plotId / 3)
  const col = plotId % 3
  return {
    row,
    col,
    leftPct: 50 + (col - row) * 11,
    topPct: 37.5 + (col + row) * 8.8,
    zIndex: 20 + (row + col) * 4,
  }
}

function getLocalizedText(obj, language) {
  if (!obj) return ''
  return obj[language] || obj.en || ''
}

export default function GardenPage({
  text,
  language,
  onNavigate,
  onChooseStory,
  onBack,
}) {
  const [garden, setGarden] = useState(null)
  const pointsSummary = usePointsSummary()
  const [status, setStatus] = useState('loading')
  const [selectedPlotId, setSelectedPlotId] = useState(4)
  const [activeTab, setActiveTab] = useState('seeds')
  const [feedback, setFeedback] = useState(null)
  const [wateringPlotId, setWateringPlotId] = useState(null)
  const [justPlantedPlotId, setJustPlantedPlotId] = useState(null)
  const [sparklingPlotId, setSparklingPlotId] = useState(null)
  const [activeCritterId, setActiveCritterId] = useState(null)
  const [skySparkle, setSkySparkle] = useState(false)
  const [sceneBubble, setSceneBubble] = useState('')
  const [busy, setBusy] = useState(false)

  const waterTimerRef = useRef(null)
  const plantTimerRef = useRef(null)
  const sparkleTimerRef = useRef(null)
  const critterTimerRef = useRef(null)
  const bubbleTimerRef = useRef(null)
  const skyTimerRef = useRef(null)

  const loadGardenData = useCallback(async ({ syncEarned = false } = {}) => {
    try {
      const nextGarden = await getGardenState({ syncEarnedRewards: syncEarned })
      setGarden(nextGarden)
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    loadGardenData({ syncEarned: true })
  }, [loadGardenData])

  useEffect(() => {
    const refresh = () => loadGardenData({ syncEarned: false })
    window.addEventListener(GARDEN_UPDATED_EVENT, refresh)
    window.addEventListener(POINTS_UPDATED_EVENT, refresh)
    return () => {
      window.removeEventListener(GARDEN_UPDATED_EVENT, refresh)
      window.removeEventListener(POINTS_UPDATED_EVENT, refresh)
    }
  }, [loadGardenData])

  useEffect(() => {
    return () => {
      if (waterTimerRef.current) window.clearTimeout(waterTimerRef.current)
      if (plantTimerRef.current) window.clearTimeout(plantTimerRef.current)
      if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current)
      if (critterTimerRef.current) window.clearTimeout(critterTimerRef.current)
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
      if (skyTimerRef.current) window.clearTimeout(skyTimerRef.current)
    }
  }, [])

  const discoveredIds = useMemo(() => getDiscoveredPlantIds(garden), [garden])

  const seedBagEntries = useMemo(() => {
    if (!garden?.seedBag) return []
    return Object.entries(garden.seedBag)
      .filter(([, count]) => count > 0)
      .map(([plantId, count]) => ({ plant: getGardenPlant(plantId), count }))
      .filter((entry) => Boolean(entry.plant))
  }, [garden])

  const totalBagSeeds = useMemo(
    () => seedBagEntries.reduce((sum, entry) => sum + entry.count, 0),
    [seedBagEntries],
  )

  const bloomCount = useMemo(
    () => (garden?.plots || []).filter((plot) => plot.plantId && plot.stage >= MAX_GROWTH_STAGE).length,
    [garden],
  )

  const plantedCount = useMemo(
    () => (garden?.plots || []).filter((plot) => Boolean(plot.plantId)).length,
    [garden],
  )

  const selectedPlot = garden?.plots?.find((plot) => plot.plotId === selectedPlotId) || garden?.plots?.[0] || null
  const selectedPlant = selectedPlot?.plantId ? getGardenPlant(selectedPlot.plantId) : null

  const showToast = (tone, message) => {
    setFeedback({ tone, message })
  }

  const showSceneBubble = (message) => {
    setSceneBubble(message)
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current)
    bubbleTimerRef.current = window.setTimeout(() => setSceneBubble(''), 2800)
  }

  const handleSelectPlot = (plot, plant) => {
    setSelectedPlotId(plot.plotId)
    if (plant && plot.stage >= MAX_GROWTH_STAGE) {
      setSparklingPlotId(plot.plotId)
      if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current)
      sparkleTimerRef.current = window.setTimeout(() => setSparklingPlotId(null), 900)
      showSceneBubble(
        text.gardenTapBloom.replace('{plant}', getLocalizedText(plant.name, language)),
      )
    }
  }

  const handleTapDecoration = (decoId) => {
    const config = ISO_DECORATION_LAYOUT[decoId]
    setActiveCritterId(decoId)
    if (critterTimerRef.current) window.clearTimeout(critterTimerRef.current)
    critterTimerRef.current = window.setTimeout(() => setActiveCritterId(null), 950)
    if (config && text[config.reactionKey]) {
      showSceneBubble(text[config.reactionKey])
    }
  }

  const handleTapSky = () => {
    setSkySparkle(true)
    if (skyTimerRef.current) window.clearTimeout(skyTimerRef.current)
    skyTimerRef.current = window.setTimeout(() => setSkySparkle(false), 950)
    showSceneBubble(text.gardenTapSky)
  }

  const handleTapOwl = () => {
    setActiveCritterId('garden-owl')
    if (critterTimerRef.current) window.clearTimeout(critterTimerRef.current)
    critterTimerRef.current = window.setTimeout(() => setActiveCritterId(null), 950)
    showSceneBubble(text.gardenTapOwl)
  }

  const handlePlantSeed = async (plantId) => {
    if (!selectedPlot || busy) return
    setBusy(true)
    try {
      const result = await plantSeedInPlot(selectedPlot.plotId, plantId)
      if (result.ok) {
        setGarden(result.state)
        setJustPlantedPlotId(selectedPlot.plotId)
        if (plantTimerRef.current) window.clearTimeout(plantTimerRef.current)
        plantTimerRef.current = window.setTimeout(() => setJustPlantedPlotId(null), 700)
        const plantName = getLocalizedText(result.plant.name, language)
        showToast('success', text.gardenPlantedFeedback.replace('{plant}', plantName))
      }
    } catch {
      showToast('error', text.gardenSaveError)
    } finally {
      setBusy(false)
    }
  }

  const handleWaterSelectedPlot = async () => {
    if (!selectedPlot || !selectedPlant || busy) return
    setBusy(true)
    try {
      const result = await waterPlot(selectedPlot.plotId)
      if (result.ok) {
        setGarden(result.state)
        setWateringPlotId(selectedPlot.plotId)
        if (waterTimerRef.current) window.clearTimeout(waterTimerRef.current)
        waterTimerRef.current = window.setTimeout(() => setWateringPlotId(null), 900)
        const plantName = getLocalizedText(selectedPlant.name, language)
        if (result.nextStage >= MAX_GROWTH_STAGE) {
          setSparklingPlotId(selectedPlot.plotId)
          if (sparkleTimerRef.current) window.clearTimeout(sparkleTimerRef.current)
          sparkleTimerRef.current = window.setTimeout(() => setSparklingPlotId(null), 1100)
        }
        showToast(
          'success',
          result.nextStage >= MAX_GROWTH_STAGE
            ? text.gardenBloomedFeedback.replace('{plant}', plantName)
            : text.gardenWateredFeedback.replace('{plant}', plantName),
        )
      } else if (result.reason === 'not-enough-points') {
        showToast('warn', text.gardenNeedMorePoints.replace('{cost}', String(WATER_COST_POINTS)))
      }
    } catch {
      showToast('error', text.gardenSaveError)
    } finally {
      setBusy(false)
    }
  }

  const handleReturnToBag = async () => {
    if (!selectedPlot || !selectedPlant || busy) return
    setBusy(true)
    try {
      const result = await returnPlotPlantToBag(selectedPlot.plotId)
      if (result.ok) {
        setGarden(result.state)
        const plantName = getLocalizedText(selectedPlant.name, language)
        showToast('info', text.gardenMovedToBagFeedback.replace('{plant}', plantName))
      }
    } catch {
      showToast('error', text.gardenSaveError)
    } finally {
      setBusy(false)
    }
  }

  const handleBuyDecoration = async (decorationId) => {
    if (busy) return
    setBusy(true)
    try {
      const result = await buyDecoration(decorationId)
      if (result.ok) {
        setGarden(result.state)
        const itemName = getLocalizedText(result.decoration.name, language)
        showToast('success', text.gardenDecorationBought.replace('{item}', itemName))
        handleTapDecoration(decorationId)
      } else if (result.reason === 'not-enough-points') {
        showToast('warn', text.gardenNotEnoughCoins)
      }
    } catch {
      showToast('error', text.gardenSaveError)
    } finally {
      setBusy(false)
    }
  }

  const handleToggleDecoration = async (decorationId) => {
    if (busy) return
    setBusy(true)
    try {
      const result = await toggleDecorationPlacement(decorationId)
      if (result.ok) {
        setGarden(result.state)
      }
    } catch {
      showToast('error', text.gardenSaveError)
    } finally {
      setBusy(false)
    }
  }

  const handleBuyExtraSeed = async (plantId) => {
    if (busy) return
    setBusy(true)
    try {
      const result = await buyExtraSeed(plantId)
      if (result.ok) {
        setGarden(result.state)
        const plantName = getLocalizedText(result.plant.name, language)
        showToast('success', text.gardenSeedBought.replace('{plant}', plantName))
      } else if (result.reason === 'not-enough-points') {
        showToast('warn', text.gardenNotEnoughCoins)
      }
    } catch {
      showToast('error', text.gardenSaveError)
    } finally {
      setBusy(false)
    }
  }

  const stageLabel = (stage) => {
    if (stage <= 1) return text.gardenStageSeed
    if (stage === 2) return text.gardenStageSprout
    return text.gardenStageBloom
  }

  if (status === 'loading') {
    return <PageLoader label={text.gardenLoading} />
  }

  if (status === 'error' || !garden) {
    return (
      <section className="mx-auto max-w-[960px] pt-1 pb-6">
        <div className="mb-4">
          <BackButton label={text.back} onClick={onBack} />
        </div>
        <div className="rounded-3xl border border-[#e7b9ae] bg-[#fdf0ec] p-6 text-sm font-semibold text-[#934234] warm:border-[#C98F7D] warm:bg-[#F3DFD6] warm:text-[#7E3428] dark:border-[#633630] dark:bg-[#3A2322] dark:text-[#ffd9cc]">
          {text.gardenLoadError}
        </div>
      </section>
    )
  }

  const placedSet = new Set(garden.placedDecorations || [])
  const unlockedDecoSet = new Set(garden.unlockedDecorations || [])

  return (
    <section className="mx-auto max-w-[1060px] pt-1 pb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-[clamp(6px,1.4vw,12px)]">
        <BackButton label={text.back} onClick={onBack} />
        <div className="flex flex-wrap items-center gap-[clamp(5px,1.1vw,8px)]">
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#f2d68a] bg-[#fff4cf] px-[clamp(8px,1.6vw,14px)] py-[clamp(4px,0.9vw,6px)] text-[clamp(10.5px,1.6vw,12px)] font-extrabold text-[#6b4610] shadow-[0_2px_0_rgba(196,143,36,0.12)] warm:border-[#C6A76E] warm:bg-[#E7D3A3] warm:text-[#3E3226] dark:border-[#6A5226] dark:bg-[#332A1B] dark:text-[#F6D78F]">
            <StarIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0 text-[#c98312] dark:text-[#F5D284]" />
            <span>{text.gardenCoinsAvailable.replace('{points}', String(pointsSummary.availablePoints))}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#c8e4ce] bg-[#ecf9ef] px-[clamp(8px,1.5vw,12px)] py-[clamp(4px,0.9vw,6px)] text-[clamp(10.5px,1.6vw,12px)] font-extrabold text-[#24633c] warm:border-[#95B185] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA]">
            <SproutIcon className="size-3.5 shrink-0" />
            <span>{text.gardenBloomsStat.replace('{blooms}', String(bloomCount)).replace('{total}', String(GARDEN_PLOT_COUNT))}</span>
          </div>
          <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d6e2f5] bg-[#f2f6ff] px-[clamp(8px,1.5vw,12px)] py-[clamp(4px,0.9vw,6px)] text-[clamp(10.5px,1.6vw,12px)] font-extrabold text-[#284d9e] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#E7DDD0]">
            <SparklesIcon className="size-3.5 shrink-0" />
            <span>{text.gardenSeedsStat.replace('{found}', String(discoveredIds.size)).replace('{total}', String(GARDEN_PLANTS.length))}</span>
          </div>
        </div>
      </div>

      {/* Page heading */}
      <header className="mb-5 flex items-center gap-4 max-compact:gap-3">
        <OwlMascot
          pose={bloomCount > 0 ? 'celebrating' : 'reading'}
          className="size-20 max-compact:size-14"
          loading="eager"
        />
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#4c7a56] warm:text-[#6b4e24] dark:text-[#EAB952]">
            <SproutIcon className="size-3.5" />
            {text.gardenEyebrow}
          </span>
          <h1 className="mt-1 mb-1 font-story text-[clamp(28px,3.3vw,40px)] font-bold leading-[1.15] tracking-[-0.03em] text-green-dark">
            {text.gardenTitle}
          </h1>
          <p className="m-0 max-w-[66ch] text-sm font-medium leading-relaxed text-muted">
            {text.gardenSubtitle}
          </p>
        </div>
      </header>

      {/* Feedback toast */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`mb-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-xs font-bold ${
            feedback.tone === 'success'
              ? 'border-[#b9e1c4] bg-[#eaf9ee] text-[#1f623a] warm:border-[#8BA879] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#213327] dark:text-[#A9DFBA]'
              : feedback.tone === 'warn'
                ? 'border-[#f0cf88] bg-[#fff7df] text-[#7c4d0f] warm:border-[#B3934E] warm:bg-[#EBD5A5] warm:text-[#3E3226] dark:border-[#6A5226] dark:bg-[#362B1A] dark:text-[#F6D78F]'
                : feedback.tone === 'error'
                  ? 'border-[#e7b9ae] bg-[#fdf0ec] text-[#934234] dark:border-[#633630] dark:bg-[#3A2322] dark:text-[#ffd9cc]'
                  : 'border-[#d4e0f2] bg-[#f3f7ff] text-[#284a91] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#E7DDD0]'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="shrink-0 cursor-pointer rounded-full border-0 bg-transparent px-2 py-0.5 text-xs font-extrabold opacity-75 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2.5D Isometric Storybook Garden Diorama */}
      <div className="relative overflow-hidden rounded-[30px] border border-[#c8e1d5] bg-gradient-to-b from-[#bfe6ff] via-[#dff4ff] to-[#d9f2d0] p-2 shadow-[0_18px_40px_rgba(32,68,58,0.14)] warm:border-[#C6A76E] warm:from-[#f3dfb0] warm:via-[#f5ebd2] warm:to-[#dce4be] warm:shadow-[0_16px_36px_rgba(115,98,78,0.16)] dark:border-[#3D352B] dark:from-[#12192d] dark:via-[#1b273b] dark:to-[#182921] dark:shadow-[0_22px_48px_rgba(0,0,0,0.5)] sm:p-4">
        {/* Interactive Sun (Light/Warm) or Moon (Dark) */}
        <button
          type="button"
          onClick={handleTapSky}
          aria-label={text.gardenSkyButtonLabel}
          className="absolute top-3 right-4 z-30 cursor-pointer rounded-full border-0 bg-transparent p-1 transition-transform hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:top-5 sm:right-7"
        >
          <span className={`block size-10 rounded-full bg-[#ffe066] shadow-[0_0_26px_rgba(255,212,71,0.85)] dark:hidden sm:size-12 ${skySparkle ? 'garden-hop' : ''}`} />
          <span className={`relative hidden size-10 rounded-full bg-[#f8e39b] shadow-[0_0_26px_rgba(248,227,155,0.5)] dark:block sm:size-11 ${skySparkle ? 'garden-hop' : ''}`}>
            <span className="absolute -top-1 -left-2 size-9 rounded-full bg-[#151e34]" />
          </span>
        </button>

        {/* Soft sky clouds (day) / twinkling stars (night) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28" aria-hidden="true">
          <div className="dark:hidden">
            <div className="absolute top-5 left-8 h-5 w-18 rounded-full bg-white/75 warm:bg-[#fff7e2]/75" />
            <div className="absolute top-3 left-12 h-6 w-11 rounded-full bg-white/85 warm:bg-[#fff7e2]/85" />
            <div className="absolute top-9 right-28 hidden h-4 w-16 rounded-full bg-white/70 sm:block warm:bg-[#fff7e2]/70" />
          </div>
          <div className="hidden dark:block">
            <span className="absolute top-5 left-12 size-1.5 rounded-full bg-[#fff3c4]" />
            <span className="absolute top-12 left-28 size-1 rounded-full bg-[#fff3c4]/80" />
            <span className="absolute top-6 left-[42%] size-1.5 rounded-full bg-[#fff3c4]/90" />
            <span className="absolute top-14 right-32 size-1 rounded-full bg-[#fff3c4]/75" />
            <span className="absolute top-4 left-[28%] size-1 rounded-full bg-[#fff3c4]/70" />
          </div>
        </div>

        {/* Playful floating reaction pill when tapping critters, sun/moon, or blooms */}
        {sceneBubble && (
          <div
            role="status"
            aria-live="polite"
            className="garden-pop-in pointer-events-none absolute top-3 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#f2d68a] bg-white/95 px-3.5 py-1.5 text-[11px] font-extrabold text-[#2b442f] shadow-[0_8px_20px_rgba(24,52,40,0.16)] warm:border-[#C6A76E] warm:bg-[#FAF1DE]/95 warm:text-[#3E3226] dark:border-[#6A5226] dark:bg-[#241F19]/95 dark:text-[#F6D78F] sm:top-4 sm:text-xs"
          >
            {sceneBubble}
          </div>
        )}

        {/* Isometric Coordinate Stage (fixed 1000:620 aspect ratio keeps 2.5D alignment exact on every screen) */}
        <div className="relative mx-auto aspect-[1000/620] w-full max-w-[940px]">
          {/* Ambient drifting sunlit motes (day) / glowing fireflies (night) */}
          <div className="pointer-events-none absolute inset-0 z-40" aria-hidden="true">
            {AMBIENT_MOTES.map((mote, idx) => (
              <span
                key={idx}
                style={{ left: mote.left, top: mote.top, animationDelay: mote.delay }}
                className="garden-mote absolute size-1.5 rounded-full bg-[#fff5b8]/80 shadow-[0_0_8px_rgba(255,235,140,0.9)] dark:size-2 dark:bg-[#ffe785] dark:shadow-[0_0_12px_rgba(255,220,100,0.95)]"
              />
            ))}
          </div>

          {/* 2.5D Floating Isometric Island Base & Fence */}
          <IsometricIslandBackdrop className="absolute inset-0 size-full" />

          {/* 9 Interactive 2.5D Raised Isometric Soil Planters */}
          {garden.plots.map((plot) => {
            const plant = plot.plantId ? getGardenPlant(plot.plantId) : null
            const isSelected = selectedPlot?.plotId === plot.plotId
            const isWatering = wateringPlotId === plot.plotId
            const isJustPlanted = justPlantedPlotId === plot.plotId
            const isSparkling = sparklingPlotId === plot.plotId
            const pos = getIsoPlotPosition(plot.plotId)

            return (
              <button
                key={plot.plotId}
                type="button"
                onClick={() => handleSelectPlot(plot, plant)}
                aria-pressed={isSelected}
                aria-label={
                  plant
                    ? `${getLocalizedText(plant.name, language)} — ${stageLabel(plot.stage)}`
                    : text.gardenEmptyPlotLabel.replace('{number}', String(plot.plotId + 1))
                }
                style={{
                  left: `${pos.leftPct}%`,
                  top: `${pos.topPct}%`,
                  zIndex: isSelected ? pos.zIndex + 2 : pos.zIndex,
                }}
                className={`group absolute w-[17.5%] -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:-translate-y-[54%] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus ${
                  isSelected ? '-translate-y-[54%]' : ''
                }`}
              >
                {/* Raised 2.5D Isometric Wooden Planter Diamond */}
                <IsometricSoilPlotSvg selected={isSelected} occupied={Boolean(plant)} className="w-full h-auto" />

                {/* Upright Plant Rising Out of the 2.5D Planter */}
                {plant ? (
                  <div
                    className={`pointer-events-none absolute bottom-[36%] left-1/2 w-[78%] -translate-x-1/2 ${
                      isJustPlanted ? 'garden-pop-in' : isSparkling ? 'garden-hop' : ''
                    }`}
                  >
                    <GardenPlantSvg plantId={plant.id} stage={plot.stage} hideSoilMound />
                  </div>
                ) : (
                  <span
                    className="pointer-events-none absolute top-[43%] left-1/2 grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-[#6e4622] shadow-[0_2px_4px_rgba(0,0,0,0.16)] transition-transform group-hover:scale-115 warm:bg-[#FAF1DE]/90 dark:bg-[#2B251C]/90 dark:text-[#F6D78F] sm:size-7"
                    aria-hidden="true"
                  >
                    <PlusIcon className="size-3 sm:size-4" />
                  </span>
                )}

                {/* Watering Droplet Splash */}
                {isWatering && (
                  <div
                    className="pointer-events-none absolute -top-8 left-1/2 z-30 flex -translate-x-1/2 gap-1 text-[#2d9cdb] dark:text-[#7cd4ff]"
                    aria-hidden="true"
                  >
                    <WaterDropIcon className="garden-water-drop size-3.5 sm:size-4" />
                    <WaterDropIcon className="garden-water-drop size-4 sm:size-5" />
                    <WaterDropIcon className="garden-water-drop size-3.5 sm:size-4" />
                  </div>
                )}

                {/* Celebratory Bloom Sparkle Burst */}
                {isSparkling && (
                  <span
                    className="garden-sparkle-float pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap text-xs font-extrabold text-[#f59f00] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] sm:text-sm"
                    aria-hidden="true"
                  >
                    ✦ ✨ ✦
                  </span>
                )}

                {/* Compact Stage Dots / Name Pill on Selected or Hover */}
                {plant && (
                  <span
                    className={`pointer-events-none absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full px-1.5 py-0.5 transition-opacity ${
                      isSelected
                        ? 'bg-white/95 shadow-[0_2px_6px_rgba(0,0,0,0.18)] warm:bg-[#FAF1DE]/95 dark:bg-[#1E1A15]/95 opacity-100'
                        : 'bg-white/75 opacity-85 group-hover:opacity-100 dark:bg-[#1A1714]/80'
                    }`}
                    aria-hidden="true"
                  >
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`size-1.5 rounded-full ${
                          plot.stage >= step
                            ? 'bg-[#2a8c4a] dark:bg-[#82d49b]'
                            : 'bg-[#24442f]/25 dark:bg-white/25'
                        }`}
                      />
                    ))}
                  </span>
                )}
              </button>
            )
          })}

          {/* Tappable perched Owl companion on the lower-right meadow */}
          <button
            type="button"
            onClick={handleTapOwl}
            aria-label={text.gardenOwlButtonLabel}
            title={text.gardenOwlButtonLabel}
            style={{
              left: '69%',
              top: '71.5%',
              zIndex: 44,
            }}
            className="absolute w-[10.5%] min-w-[40px] -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <div className={activeCritterId === 'garden-owl' ? 'garden-hop' : ''}>
              <OwlMascot
                pose={activeCritterId === 'garden-owl' ? 'celebrating' : 'reading'}
                className="h-auto w-full drop-shadow-[0_6px_8px_rgba(24,52,32,0.24)]"
                loading="eager"
              />
            </div>
            <span
              className="pointer-events-none mx-auto -mt-1.5 block h-2 w-[62%] rounded-full bg-[#24442f]/25 blur-[1.5px] dark:bg-black/40"
              aria-hidden="true"
            />
            {activeCritterId === 'garden-owl' && (
              <span
                className="garden-sparkle-float pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-extrabold text-[#d97706] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] dark:text-[#ffe082] sm:text-sm"
                aria-hidden="true"
              >
                ✨ ✦ ✨
              </span>
            )}
          </button>

          {/* Tappable Interactive Decorations & Critters Positioned on the 2.5D Terrace */}
          {Object.entries(ISO_DECORATION_LAYOUT).map(([decoId, layout]) => {
            if (!placedSet.has(decoId)) return null
            const decoMeta = GARDEN_DECORATIONS.find((item) => item.id === decoId)
            const isReacting = activeCritterId === decoId

            return (
              <button
                key={decoId}
                type="button"
                onClick={() => handleTapDecoration(decoId)}
                aria-label={decoMeta ? getLocalizedText(decoMeta.name, language) : decoId}
                title={decoMeta ? getLocalizedText(decoMeta.name, language) : decoId}
                style={{
                  left: `${layout.left}%`,
                  top: `${layout.top}%`,
                  zIndex: layout.zIndex,
                }}
                className={`absolute ${layout.widthClass} -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 transition-transform duration-150 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus`}
              >
                <div className={isReacting ? 'garden-hop' : ''}>
                  <GardenDecorationSvg decorationId={decoId} className="h-auto w-full drop-shadow-[0_5px_6px_rgba(24,52,32,0.22)]" />
                </div>
                {isReacting && (
                  <span
                    className="garden-sparkle-float pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-extrabold text-[#d97706] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] dark:text-[#ffe082] sm:text-sm"
                    aria-hidden="true"
                  >
                    {layout.burst}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Tiny friendly interaction hint inside the diorama frame */}
        <p className="mt-1 mb-0 text-center text-[11px] font-bold text-[#355a40]/85 warm:text-[#5B4631]/85 dark:text-[#B9CEBE]/85">
          {text.gardenIsoHint}
        </p>
      </div>

      {/* Selected Plot Action Panel */}
      {selectedPlot && (
        <div className="mt-5 rounded-[clamp(18px,3vw,24px)] border border-[#dce6f5] bg-card p-[clamp(12px,2.4vw,20px)] shadow-[0_10px_24px_rgba(32,56,96,0.08)] warm:border-[#C6A76E] warm:shadow-[0_10px_22px_rgba(115,98,78,0.12)] dark:border-line dark:shadow-[0_12px_28px_rgba(0,0,0,0.34)]">
          {!selectedPlant ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="m-0 font-story text-[clamp(15px,2.2vw,18px)] font-bold text-green-dark">
                    {text.gardenPlantInPlotTitle.replace('{number}', String(selectedPlot.plotId + 1))}
                  </h2>
                  <p className="mt-0.5 mb-0 text-[clamp(11px,1.6vw,12px)] font-medium text-muted">
                    {totalBagSeeds > 0 ? text.gardenPickSeedPrompt : text.gardenNoSeedsPrompt}
                  </p>
                </div>
                {totalBagSeeds > 0 && (
                  <span className="rounded-full bg-[#e9f5ec] px-[clamp(8px,1.6vw,12px)] py-1 text-[clamp(10.5px,1.5vw,12px)] font-extrabold text-[#266942] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:bg-[#223428] dark:text-[#A9DFBA]">
                    {text.gardenSeedsInBagCount.replace('{count}', String(totalBagSeeds))}
                  </span>
                )}
              </div>

              {seedBagEntries.length > 0 ? (
                <div className="mt-3.5 flex flex-wrap gap-[clamp(6px,1.4vw,10px)]">
                  {seedBagEntries.map(({ plant, count }) => (
                    <button
                      key={plant.id}
                      type="button"
                      disabled={busy}
                      onClick={() => handlePlantSeed(plant.id)}
                      className="inline-flex cursor-pointer items-center gap-[clamp(6px,1.4vw,10px)] rounded-[clamp(12px,2vw,16px)] border border-[#d6e4d8] bg-[#f6fbf7] px-[clamp(9px,1.8vw,14px)] py-[clamp(6px,1.2vw,8px)] text-left shadow-[0_3px_0_rgba(45,102,68,0.12)] transition-[transform,background,border-color] hover:-translate-y-0.5 hover:border-[#4b9a63] hover:bg-[#ebf8ee] active:translate-y-0 disabled:opacity-55 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:hover:border-[#8BA879] warm:hover:bg-[#D4E4C8] dark:border-[#3A5C44] dark:bg-[#223026] dark:hover:border-[#6FA684] dark:hover:bg-[#2A3D30]"
                    >
                      <SeedPacketSvg plantId={plant.id} className="size-[clamp(28px,4.5vw,40px)] shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[clamp(11px,1.6vw,12px)] font-extrabold text-ink">
                          {getLocalizedText(plant.name, language)}
                        </span>
                        <span className="mt-0.5 inline-flex items-center gap-1.5 text-[clamp(10px,1.4vw,11px)] font-bold text-[#2b6f45] warm:text-[#6b4e24] dark:text-[#A9DFBA]">
                          <span>×{count}</span>
                          <span>·</span>
                          <span>{text.gardenPlantAction}</span>
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap gap-[clamp(6px,1.4vw,10px)]">
                  <button
                    type="button"
                    onClick={() => onNavigate('library')}
                    className="inline-flex min-h-[clamp(34px,5vw,40px)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-[#315fce] px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-white shadow-[0_3px_0_#224499] transition-[transform,background] hover:-translate-y-px hover:bg-[#264eaf] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_3px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22]"
                  >
                    <BookOpenIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
                    <span>{text.gardenReadToEarn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('myStories')}
                    className="inline-flex min-h-[clamp(34px,5vw,40px)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#d6e0f0] bg-white px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#2f4b7c] transition-colors hover:bg-[#f2f6ff] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#35302B]"
                  >
                    <FeatherPenIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
                    <span>{text.gardenWriteToEarn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('shed')}
                    className="inline-flex min-h-[clamp(34px,5vw,40px)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#c8e4ce] bg-[#eef9f1] px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#24633c] transition-colors hover:bg-[#dff4e5] warm:border-[#95B185] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA]"
                  >
                    <SproutIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
                    <span>{text.gardenOpenShed}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-[clamp(10px,2vw,16px)]">
              <div className="flex min-w-0 flex-1 items-center gap-[clamp(10px,2vw,16px)]">
                <div className="size-[clamp(56px,9vw,80px)] shrink-0 rounded-[clamp(12px,2vw,16px)] border border-[#dce6d8] bg-[#f3faf4] p-[clamp(6px,1.2vw,8px)] warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-[#3A5C44] dark:bg-[#1e2c22]">
                  <GardenPlantSvg plantId={selectedPlant.id} stage={selectedPlot.stage} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 className="m-0 font-story text-[clamp(16px,2.4vw,20px)] font-bold text-green-dark">
                      {getLocalizedText(selectedPlant.name, language)}
                    </h2>
                    <span className="rounded-full bg-[#e9f5ec] px-2.5 py-0.5 text-[clamp(10px,1.4vw,11px)] font-extrabold text-[#24633c] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#223428] dark:text-[#A9DFBA]">
                      {stageLabel(selectedPlot.stage)} ({selectedPlot.stage}/{MAX_GROWTH_STAGE})
                    </span>
                  </div>
                  <p className="mt-1 mb-0 text-[clamp(11px,1.6vw,12px)] font-medium leading-relaxed text-muted">
                    {getLocalizedText(selectedPlant.description, language)}
                  </p>
                  <p className="mt-1 mb-0 text-[clamp(10px,1.5vw,11px)] font-bold text-[#4d6c57] warm:text-[#73624E] dark:text-[#B9AEA0]">
                    {getLocalizedText(selectedPlant.unlockHint, language)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-[clamp(6px,1.4vw,10px)]">
                {selectedPlot.stage < MAX_GROWTH_STAGE ? (
                  <button
                    type="button"
                    disabled={busy || pointsSummary.availablePoints < WATER_COST_POINTS}
                    onClick={handleWaterSelectedPlot}
                    className="inline-flex min-h-[clamp(36px,5.4vw,44px)] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-0 bg-[#2589bd] px-[clamp(12px,2.2vw,20px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-white shadow-[0_3px_0_#1a658d] transition-[transform,background] hover:-translate-y-px hover:bg-[#1e76a4] active:translate-y-px active:shadow-none disabled:cursor-not-allowed disabled:opacity-55 warm:bg-[#6d9a63] warm:text-white warm:shadow-[0_3px_0_#4c7344] warm:hover:bg-[#5e8a54] dark:bg-[#58a6c9] dark:text-[#111b22] dark:shadow-[0_3px_0_#377591]"
                  >
                    <WaterDropIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
                    <span>{text.gardenWaterAction.replace('{cost}', String(WATER_COST_POINTS))}</span>
                  </button>
                ) : (
                  <span className="inline-flex min-h-[clamp(36px,5.4vw,44px)] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#b9e1c4] bg-[#eaf9ee] px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#1f623a] warm:border-[#8BA879] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA]">
                    <CheckCircleIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
                    <span>{text.gardenFullyBloomed}</span>
                  </span>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleReturnToBag}
                  className="inline-flex min-h-[clamp(34px,5vw,40px)] cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#d6e0f0] bg-white px-[clamp(10px,1.8vw,14px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-bold text-[#4a5a75] transition-colors hover:bg-[#f2f6ff] disabled:opacity-50 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#D5C9BA] dark:hover:bg-[#35302B]"
                >
                  {text.gardenMoveToBag}
                </button>
              </div>

              {selectedPlot.stage < MAX_GROWTH_STAGE && pointsSummary.availablePoints < WATER_COST_POINTS && (
                <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f0d48d] bg-[#fff8e2] px-3.5 py-2 text-xs font-bold text-[#75490f] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:border-[#6A5226] dark:bg-[#332A1B] dark:text-[#F6D78F]">
                  <span>{text.gardenNeedMorePoints.replace('{cost}', String(WATER_COST_POINTS))}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('library')}
                      className="cursor-pointer rounded-full border-0 bg-[#315fce] px-3 py-1 text-[11px] font-extrabold text-white warm:bg-[#6b4e24] warm:text-[#F7EBD3] dark:bg-[#EAB952] dark:text-[#1D1710]"
                    >
                      {text.readNav}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('quiz')}
                      className="cursor-pointer rounded-full border border-[#c8b07b] bg-white px-3 py-1 text-[11px] font-extrabold text-[#5b4111] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-[#6A5226] dark:bg-[#241E17] dark:text-[#F6D78F]"
                    >
                      {text.quizNav}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Lower Tabs: Seed Guide vs. Garden Shed */}
      <div className="mt-7">
        <div
          className="inline-flex rounded-full border border-[#dce6f5] bg-[#f3f7fc] p-1 warm:border-[#C6A76E] warm:bg-[#DFCA9E] dark:border-line dark:bg-[#221F1C]"
          role="tablist"
          aria-label={text.gardenTabsLabel}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'seeds'}
            onClick={() => setActiveTab('seeds')}
            className={`inline-flex min-h-[clamp(34px,5vw,40px)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold transition-[background,color,box-shadow] ${
              activeTab === 'seeds'
                ? 'bg-[#315fce] text-white shadow-[0_2px_0_#224499] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_2px_0_#95B185] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22]'
                : 'bg-transparent text-[#465c80] hover:text-[#1e355e] warm:text-[#3E3226] dark:text-[#D5C9BA]'
            }`}
          >
            <SproutIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
            <span>{text.gardenTabSeeds}</span>
            <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px]">
              {discoveredIds.size}/{GARDEN_PLANTS.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shed'}
            onClick={() => setActiveTab('shed')}
            className={`inline-flex min-h-[clamp(34px,5vw,40px)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border-0 px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold transition-[background,color,box-shadow] ${
              activeTab === 'shed'
                ? 'bg-[#315fce] text-white shadow-[0_2px_0_#224499] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_2px_0_#95B185] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22]'
                : 'bg-transparent text-[#465c80] hover:text-[#1e355e] warm:text-[#3E3226] dark:text-[#D5C9BA]'
            }`}
          >
            <SparklesIcon className="size-[clamp(13px,1.8vw,16px)] shrink-0" />
            <span>{text.gardenTabShed}</span>
          </button>
        </div>

        {activeTab === 'seeds' ? (
          <div className="mt-4 grid grid-cols-2 gap-[clamp(8px,1.6vw,14px)] lg:grid-cols-3">
            {GARDEN_PLANTS.map((plant) => {
              const isDiscovered = discoveredIds.has(plant.id)
              const bagCount = garden.seedBag?.[plant.id] || 0
              const linkedStory = plant.storyId ? BUILT_IN_STORY_MAP.get(plant.storyId) : null
              const isPlantedInGarden = garden.plots.some((plot) => plot.plantId === plant.id)

              return (
                <article
                  key={plant.id}
                  className={`flex min-w-0 flex-col justify-between gap-[clamp(8px,1.5vw,12px)] rounded-[clamp(14px,2vw,16px)] border p-[clamp(10px,2vw,16px)] transition-colors ${
                    isDiscovered
                      ? 'border-[#d6e4d8] bg-card shadow-[0_4px_14px_rgba(32,68,48,0.06)] warm:border-[#C6A76E] dark:border-line'
                      : 'border-dashed border-[#cfd8e6] bg-[#f7f9fd]/80 opacity-90 warm:border-[#C6A76E]/75 warm:bg-[#EBDCC0]/65 dark:border-line/70 dark:bg-[#1E1B18]/70'
                  }`}
                >
                  <div className="flex items-start gap-[clamp(8px,1.6vw,12px)] max-compact:flex-col">
                    {isDiscovered ? (
                      <div className="size-[clamp(44px,7vw,64px)] shrink-0 rounded-[clamp(12px,2vw,16px)] border border-[#dce8dc] bg-[#f2faf3] p-1.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-[#3A5C44] dark:bg-[#1d2b22]">
                        <GardenPlantSvg plantId={plant.id} stage={3} />
                      </div>
                    ) : (
                      <SeedPacketSvg plantId={plant.id} className="size-[clamp(40px,6.5vw,56px)] shrink-0" locked />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="m-0 font-story text-[clamp(12.5px,1.8vw,15px)] font-bold leading-snug text-ink">
                          {getLocalizedText(plant.name, language)}
                        </h3>
                        {bagCount > 0 && (
                          <span className="rounded-full bg-[#e8f6ec] px-2 py-0.5 text-[10px] font-extrabold text-[#24633c] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#223428] dark:text-[#A9DFBA]">
                            {text.gardenInBagPill.replace('{count}', String(bagCount))}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 mb-0 text-[clamp(11px,1.6vw,12px)] leading-[1.55] text-muted">
                        {isDiscovered
                          ? getLocalizedText(plant.description, language)
                          : getLocalizedText(plant.unlockHint, language)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-2">
                    {isDiscovered ? (
                      <>
                        <span className="inline-flex items-center gap-1 text-[clamp(10px,1.5vw,11px)] font-bold text-[#2b6f45] warm:text-[#5b4631] dark:text-[#A9DFBA]">
                          <CheckCircleIcon className="size-3.5 shrink-0" />
                          <span>{isPlantedInGarden ? text.gardenGrowingBadge : text.gardenUnlockedBadge}</span>
                        </span>
                        {bagCount > 0 && plantedCount < GARDEN_PLOT_COUNT && (
                          <button
                            type="button"
                            onClick={() => {
                              const emptyPlot = garden.plots.find((plot) => !plot.plantId)
                              if (emptyPlot) {
                                setSelectedPlotId(emptyPlot.plotId)
                                window.scrollTo({ top: 0, behavior: 'smooth' })
                              }
                            }}
                            className="cursor-pointer rounded-full border-0 bg-[#2a8c4a] px-[clamp(8px,1.6vw,12px)] py-1 text-[clamp(10.5px,1.5vw,11px)] font-extrabold text-white transition-colors hover:bg-[#22743d] warm:bg-[#6d9a63] dark:bg-[#6FA684] dark:text-[#142018]"
                          >
                            {text.gardenPlantAction}
                          </button>
                        )}
                      </>
                    ) : linkedStory && typeof onChooseStory === 'function' ? (
                      <button
                        type="button"
                        onClick={() => onChooseStory(linkedStory)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#cddaf0] bg-white px-[clamp(8px,1.6vw,12px)] py-1 text-[clamp(10.5px,1.5vw,11px)] font-extrabold text-[#2a52b0] transition-colors hover:bg-[#ebf2ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DBC282] dark:border-line dark:bg-[#2B2723] dark:text-[#F5D284] dark:hover:bg-[#38322A]"
                      >
                        <BookOpenIcon className="size-3.5 shrink-0" />
                        <span>{text.gardenReadStoryToUnlock}</span>
                      </button>
                    ) : plant.source === 'writing' ? (
                      <button
                        type="button"
                        onClick={() => onNavigate('myStories')}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#cddaf0] bg-white px-[clamp(8px,1.6vw,12px)] py-1 text-[clamp(10.5px,1.5vw,11px)] font-extrabold text-[#2a52b0] transition-colors hover:bg-[#ebf2ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DBC282] dark:border-line dark:bg-[#2B2723] dark:text-[#F5D284] dark:hover:bg-[#38322A]"
                      >
                        <FeatherPenIcon className="size-3.5 shrink-0" />
                        <span>{text.gardenWriteToEarn}</span>
                      </button>
                    ) : null}
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="mt-4 grid gap-[clamp(16px,3vw,24px)]">
            {/* Decorations & Visitors */}
            <div>
              <h2 className="m-0 font-story text-[clamp(16px,2.2vw,18px)] font-bold text-green-dark">
                {text.gardenDecorationsTitle}
              </h2>
              <p className="mt-0.5 mb-3 text-[clamp(11px,1.6vw,12px)] font-medium text-muted">
                {text.gardenDecorationsSubtitle}
              </p>
              <div className="grid grid-cols-2 gap-[clamp(8px,1.6vw,14px)] lg:grid-cols-3">
                {GARDEN_DECORATIONS.map((item) => {
                  const owned = unlockedDecoSet.has(item.id)
                  const placed = placedSet.has(item.id)
                  const canAfford = pointsSummary.availablePoints >= item.cost

                  return (
                    <article
                      key={item.id}
                      className="flex min-w-0 flex-col justify-between gap-[clamp(8px,1.5vw,12px)] rounded-[clamp(14px,2vw,16px)] border border-[#dce6f5] bg-card p-[clamp(10px,2vw,16px)] shadow-[0_4px_14px_rgba(32,56,96,0.06)] warm:border-[#C6A76E] dark:border-line"
                    >
                      <div className="flex items-start gap-[clamp(8px,1.6vw,12px)] max-compact:flex-col">
                        <div className="grid size-[clamp(44px,7vw,64px)] shrink-0 place-items-center rounded-[clamp(12px,2vw,16px)] border border-[#e3ecf7] bg-[#f5f9ff] p-1.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]">
                          <GardenDecorationSvg decorationId={item.id} className="size-full" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="m-0 font-story text-[clamp(12.5px,1.8vw,15px)] font-bold text-ink">
                            {getLocalizedText(item.name, language)}
                          </h3>
                          <p className="mt-1 mb-0 text-[clamp(11px,1.6vw,12px)] leading-[1.55] text-muted">
                            {getLocalizedText(item.description, language)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-2">
                        {owned ? (
                          <>
                            <span className="inline-flex items-center gap-1 text-[clamp(10px,1.5vw,11px)] font-extrabold text-[#24633c] dark:text-[#A9DFBA]">
                              <CheckCircleIcon className="size-3.5 shrink-0" />
                              <span>{text.gardenOwnedLabel}</span>
                            </span>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleDecoration(item.id)}
                              className={`cursor-pointer rounded-full border px-[clamp(8px,1.6vw,12px)] py-1 text-[clamp(10px,1.5vw,11px)] font-extrabold transition-colors ${
                                placed
                                  ? 'border-[#95c7a3] bg-[#eaf8ee] text-[#1f623a] hover:bg-[#dbf2e2] warm:border-[#8BA879] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#223428] dark:text-[#A9DFBA]'
                                  : 'border-[#d6e0f0] bg-white text-[#4a5a75] hover:bg-[#f2f6ff] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#D5C9BA]'
                              }`}
                            >
                              {placed ? text.gardenShowingInYard : text.gardenPlaceInYard}
                            </button>
                          </>
                        ) : (
                          <>
                            <span className="inline-flex items-center gap-1 text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#8f5d0f] dark:text-[#F6D78F]">
                              <StarIcon className="size-3.5 shrink-0" />
                              <span>{item.cost}</span>
                            </span>
                            <button
                              type="button"
                              disabled={busy || !canAfford}
                              onClick={() => handleBuyDecoration(item.id)}
                              className="cursor-pointer rounded-full border-0 bg-[#315fce] px-[clamp(9px,1.6vw,14px)] py-1 text-[clamp(10.5px,1.5vw,11px)] font-extrabold text-white shadow-[0_2px_0_#224499] transition-[transform,background] hover:-translate-y-px hover:bg-[#264eaf] disabled:cursor-not-allowed disabled:opacity-45 warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_2px_0_#B3934E] warm:hover:bg-[#D1B46D] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22]"
                            >
                              {text.gardenBuyAction}
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>

            {/* Extra Seeds for Discovered Plants */}
            <div>
              <h2 className="m-0 font-story text-[clamp(16px,2.2vw,18px)] font-bold text-green-dark">
                {text.gardenExtraSeedsTitle}
              </h2>
              <p className="mt-0.5 mb-3 text-[clamp(11px,1.6vw,12px)] font-medium text-muted">
                {text.gardenExtraSeedsSubtitle}
              </p>
              <div className="grid grid-cols-2 gap-[clamp(8px,1.5vw,12px)] lg:grid-cols-3">
                {GARDEN_PLANTS.filter((plant) => discoveredIds.has(plant.id)).map((plant) => {
                  const canAfford = pointsSummary.availablePoints >= plant.shopCost
                  const bagCount = garden.seedBag?.[plant.id] || 0
                  return (
                    <div
                      key={plant.id}
                      className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-[clamp(12px,2vw,16px)] border border-[#dce6f5] bg-card px-[clamp(9px,1.8vw,14px)] py-[clamp(8px,1.5vw,12px)] warm:border-[#C6A76E] dark:border-line"
                    >
                      <div className="flex min-w-0 items-center gap-[clamp(6px,1.2vw,10px)]">
                        <SeedPacketSvg plantId={plant.id} className="size-[clamp(28px,4.5vw,40px)] shrink-0" />
                        <div className="min-w-0">
                          <strong className="block truncate text-[clamp(11px,1.6vw,12px)] font-extrabold text-ink">
                            {getLocalizedText(plant.name, language)}
                          </strong>
                          <span className="inline-flex items-center gap-1 text-[clamp(10px,1.4vw,11px)] font-bold text-[#8f5d0f] dark:text-[#F6D78F]">
                            <StarIcon className="size-3 shrink-0" />
                            <span>{plant.shopCost}</span>
                            {bagCount > 0 && (
                              <span className="ml-1 text-muted">· ×{bagCount}</span>
                            )}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busy || !canAfford}
                        onClick={() => handleBuyExtraSeed(plant.id)}
                        className="shrink-0 cursor-pointer rounded-full border-0 bg-[#2a8c4a] px-[clamp(8px,1.5vw,12px)] py-1 text-[clamp(10.5px,1.5vw,11px)] font-extrabold text-white shadow-[0_2px_0_#1e6a37] transition-[transform,background] hover:-translate-y-px hover:bg-[#22743d] disabled:cursor-not-allowed disabled:opacity-45 warm:bg-[#6d9a63] warm:shadow-[0_2px_0_#4c7344] dark:bg-[#6FA684] dark:text-[#142018] dark:shadow-[0_2px_0_#467357]"
                      >
                        {text.gardenBuySeedAction}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Friendly tip on earning more coins */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[clamp(12px,2vw,16px)] border border-[#dce6f5] bg-[#f4f8ff] px-[clamp(12px,2vw,16px)] py-[clamp(9px,1.6vw,12px)] warm:border-[#C6A76E] warm:bg-[#EBDCC0] dark:border-line dark:bg-[#24201C]">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-ink">
                <HelpCircleIcon className="size-4 shrink-0 text-[#315fce] warm:text-[#6b4e24] dark:text-[#EAB952]" />
                <span>{text.gardenHowToEarnTip}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('library')}
                  className="cursor-pointer rounded-full border border-[#cddaf0] bg-white px-3 py-1 text-xs font-extrabold text-[#2a52b0] hover:bg-[#ebf2ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#F5D284]"
                >
                  {text.readNav}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="cursor-pointer rounded-full border border-[#cddaf0] bg-white px-3 py-1 text-xs font-extrabold text-[#2a52b0] hover:bg-[#ebf2ff] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#F5D284]"
                >
                  {text.quizNav}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
