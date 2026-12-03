import { useMemo, useState } from 'react'
import {
  FlatMeadowBackdrop2D,
  GardenRewardVisual,
  GardenSoilPatch2D,
} from './GardenArt.jsx'
import {
  GARDEN_SCENE_CONFIG,
  getLocalizedGardenText,
  getVisibleGardenSceneEntries,
} from '../data/gardenCatalog.js'
import { resolveGardenBackgroundSrc } from '../lib/gardenAssets.js'

const AMBIENT_MOTES = [
  { left: '42%', top: '20%', delay: '0s', size: 7, minStage: 0 },
  { left: '62%', top: '16%', delay: '-1.4s', size: 6, minStage: 0 },
  { left: '80%', top: '68%', delay: '-3.2s', size: 7, minStage: 0 },
  { left: '24%', top: '66%', delay: '-0.8s', size: 6, minStage: 6 },
  { left: '54%', top: '60%', delay: '-2.1s', size: 7, minStage: 6 },
  { left: '84%', top: '24%', delay: '-2.7s', size: 7, minStage: 6 },
  { left: '49%', top: '34%', delay: '-1.1s', size: 8, minStage: 9 },
  { left: '67%', top: '38%', delay: '-2.5s', size: 8, minStage: 9 },
  { left: '58%', top: '24%', delay: '-3.6s', size: 9, minStage: 10 },
]

const DARK_SKY_STARS = [
  { left: '16%', top: '10%', size: 8, delay: '0s' },
  { left: '38%', top: '16%', size: 6, delay: '-1.3s' },
  { left: '54%', top: '9%', size: 9, delay: '-2.2s' },
  { left: '72%', top: '18%', size: 7, delay: '-0.7s' },
  { left: '88%', top: '12%', size: 8, delay: '-1.9s' },
]

function TapReactionParticles({ rewardId, learningNumber = 1, burstKey }) {
  if (!burstKey) return null

  // Stage 1 (Seed): warm curiosity starlight rising up
  if (rewardId === 'seed' || learningNumber === 1) {
    const sparkles = [
      { left: '34%', top: '18%', tx: '-26px', ty: '-36px', delay: '0ms', glyph: '✦', color: '#f5b82e' },
      { left: '52%', top: '6%', tx: '4px', ty: '-48px', delay: '60ms', glyph: '✨', color: '#ffd44d' },
      { left: '68%', top: '20%', tx: '28px', ty: '-34px', delay: '110ms', glyph: '✧', color: '#f5b82e' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {sparkles.map((sp, idx) => (
          <span
            key={idx}
            className="garden-sparkle-pop absolute text-sm font-extrabold drop-shadow-[0_2px_6px_rgba(245,184,46,0.5)]"
            style={{
              left: sp.left,
              top: sp.top,
              color: sp.color,
              '--g-tx': sp.tx,
              '--g-ty': sp.ty,
              '--g-delay': sp.delay,
            }}
          >
            {sp.glyph}
          </span>
        ))}
      </span>
    )
  }

  // Stage 8 (Blossoming Tree): fluttering pink & cream spring blossom petals
  if (rewardId === 'blossoming-tree' || learningNumber === 8) {
    const petals = [
      { left: '28%', top: '26%', txMid: '-16px', tx: '-38px', ty: '84px', rot: '-125deg', delay: '0ms', fill: '#ffb8d2' },
      { left: '44%', top: '18%', txMid: '-8px', tx: '-22px', ty: '96px', rot: '95deg', delay: '70ms', fill: '#fff1f6' },
      { left: '58%', top: '22%', txMid: '14px', tx: '30px', ty: '90px', rot: '140deg', delay: '40ms', fill: '#ffc7dc' },
      { left: '72%', top: '28%', txMid: '20px', tx: '44px', ty: '82px', rot: '-110deg', delay: '110ms', fill: '#fff1f6' },
      { left: '36%', top: '34%', txMid: '-12px', tx: '-28px', ty: '72px', rot: '115deg', delay: '150ms', fill: '#ffb8d2' },
      { left: '64%', top: '36%', txMid: '16px', tx: '34px', ty: '74px', rot: '-90deg', delay: '180ms', fill: '#ffd7e6' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {petals.map((p, idx) => (
          <svg
            key={idx}
            viewBox="0 0 18 12"
            className="garden-leaf-fall absolute h-2.5 w-3.5 drop-shadow-[0_2px_4px_rgba(180,70,110,0.2)]"
            style={{
              left: p.left,
              top: p.top,
              '--g-tx-mid': p.txMid,
              '--g-tx': p.tx,
              '--g-ty': p.ty,
              '--g-rot': p.rot,
              '--g-delay': p.delay,
            }}
          >
            <path d="M2 6 C5 1 13 1 16 6 C13 11 5 11 2 6 Z" fill={p.fill} stroke="#d46b94" strokeWidth="1" />
          </svg>
        ))}
      </span>
    )
  }

  // Stage 10 (Special Wonder Tree): radiant golden stars + sunlit golden leaves
  if (rewardId === 'special-tree' || learningNumber >= 10) {
    const stars = [
      { left: '26%', top: '16%', tx: '-34px', ty: '-36px', delay: '0ms', glyph: '✦' },
      { left: '50%', top: '4%', tx: '0px', ty: '-48px', delay: '50ms', glyph: '★' },
      { left: '74%', top: '16%', tx: '34px', ty: '-36px', delay: '90ms', glyph: '✦' },
      { left: '36%', top: '30%', tx: '-28px', ty: '-18px', delay: '130ms', glyph: '✨' },
      { left: '64%', top: '30%', tx: '28px', ty: '-18px', delay: '150ms', glyph: '✨' },
    ]
    const goldenLeaves = [
      { left: '30%', top: '34%', txMid: '-18px', tx: '-40px', ty: '88px', rot: '-130deg', delay: '40ms', fill: '#ffe16e' },
      { left: '52%', top: '28%', txMid: '12px', tx: '26px', ty: '96px', rot: '115deg', delay: '100ms', fill: '#8ce07c' },
      { left: '70%', top: '34%', txMid: '18px', tx: '42px', ty: '86px', rot: '140deg', delay: '140ms', fill: '#ffd452' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {stars.map((sp, idx) => (
          <span
            key={`s-${idx}`}
            className="garden-sparkle-pop absolute text-base font-extrabold text-[#ffcf40] drop-shadow-[0_0_8px_rgba(255,212,77,0.75)]"
            style={{
              left: sp.left,
              top: sp.top,
              '--g-tx': sp.tx,
              '--g-ty': sp.ty,
              '--g-delay': sp.delay,
            }}
          >
            {sp.glyph}
          </span>
        ))}
        {goldenLeaves.map((leaf, idx) => (
          <svg
            key={`gl-${idx}`}
            viewBox="0 0 18 12"
            className="garden-leaf-fall absolute h-3 w-4"
            style={{
              left: leaf.left,
              top: leaf.top,
              '--g-tx-mid': leaf.txMid,
              '--g-tx': leaf.tx,
              '--g-ty': leaf.ty,
              '--g-rot': leaf.rot,
              '--g-delay': leaf.delay,
            }}
          >
            <path d="M1 6 C5 1 13 1 17 6 C13 11 5 11 1 6 Z" fill={leaf.fill} stroke="#b8801c" strokeWidth="1" />
          </svg>
        ))}
      </span>
    )
  }

  // Stages 2–7 & 9 (Sprout → Budding Tree & Fruiting Tree): fluttering green leaves (+ buds/shimmer!)
  const leaves = [
    { left: '30%', top: '28%', txMid: '-14px', tx: '-34px', ty: '72px', rot: '-115deg', delay: '0ms', fill: '#79cf6c' },
    { left: '48%', top: '18%', txMid: '-6px', tx: '-18px', ty: '82px', rot: '95deg', delay: '60ms', fill: '#5cb85c' },
    { left: '66%', top: '26%', txMid: '16px', tx: '36px', ty: '76px', rot: '130deg', delay: '40ms', fill: '#88db76' },
    { left: '40%', top: '36%', txMid: '-12px', tx: '-26px', ty: '66px', rot: '-85deg', delay: '120ms', fill: '#65bf60' },
    { left: '58%', top: '34%', txMid: '14px', tx: '28px', ty: '68px', rot: '105deg', delay: '150ms', fill: '#79cf6c' },
  ]
  const showWarmShimmer = rewardId === 'fruiting-tree' || learningNumber === 9
  const showPinkBuds = rewardId === 'budding-tree' || learningNumber === 7

  return (
    <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
      {leaves.map((leaf, idx) => (
        <svg
          key={idx}
          viewBox="0 0 18 12"
          className="garden-leaf-fall absolute h-2.5 w-3.5"
          style={{
            left: leaf.left,
            top: leaf.top,
            '--g-tx-mid': leaf.txMid,
            '--g-tx': leaf.tx,
            '--g-ty': leaf.ty,
            '--g-rot': leaf.rot,
            '--g-delay': leaf.delay,
          }}
        >
          <path d="M1 6 C5 1 13 1 17 6 C13 11 5 11 1 6 Z" fill={leaf.fill} stroke="#2c6b32" strokeWidth="1" />
        </svg>
      ))}
      {showPinkBuds && (
        <span
          className="garden-sparkle-pop absolute text-xs font-extrabold text-[#f287b0]"
          style={{ left: '50%', top: '14%', '--g-tx': '6px', '--g-ty': '-28px', '--g-delay': '40ms' }}
        >
          ✿
        </span>
      )}
      {showWarmShimmer && (
        <>
          <span
            className="garden-sparkle-pop absolute text-sm font-extrabold text-[#ffca45]"
            style={{ left: '34%', top: '22%', '--g-tx': '-22px', '--g-ty': '-30px', '--g-delay': '20ms' }}
          >
            ✦
          </span>
          <span
            className="garden-sparkle-pop absolute text-sm font-extrabold text-[#ffca45]"
            style={{ left: '66%', top: '22%', '--g-tx': '22px', '--g-ty': '-30px', '--g-delay': '80ms' }}
          >
            ✦
          </span>
        </>
      )}
    </span>
  )
}

export default function GardenScene2D({
  entries = [],
  interactive = true,
  selectedRewardId = null,
  tappedRewardId = null,
  tapBurstNonce = 0,
  newlyArrivedRewardId = null,
  skySparkle = false,
  soilSparkle = false,
  onTapReward,
  onTapEmptySoil,
  onTapSky,
  emptyOverlay = null,
  language = 'en',
  text,
  className = '',
}) {
  const [bgFailed, setBgFailed] = useState(false)
  const bgSrc = !bgFailed
    ? resolveGardenBackgroundSrc(GARDEN_SCENE_CONFIG.backgroundImage)
    : null

  const visibleEntries = useMemo(
    () => getVisibleGardenSceneEntries(entries, interactive ? selectedRewardId : null),
    [entries, interactive, selectedRewardId],
  )

  const activeStageNumber = useMemo(() => {
    const first = visibleEntries[0]
    if (!first) return 0
    return (first.reward || first).learningNumber || 0
  }, [visibleEntries])

  const hasHeroPlant = visibleEntries.length > 0
  const soilPos = GARDEN_SCENE_CONFIG.soilPosition

  return (
    <div
      className={`relative isolate ${
        interactive
          ? 'garden-stage-interactive aspect-[16/9] max-compact:aspect-[4/3]'
          : GARDEN_SCENE_CONFIG.aspectClass
      } w-full overflow-hidden select-none ${className}`}
    >
      {/* Layer 0: Dynamic 2D Living Meadow Backdrop (16:9 desktop/tablet, seamless 4:3 on phones) */}
      {bgSrc ? (
        <img
          src={bgSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          onError={() => setBgFailed(true)}
          className="pointer-events-none absolute inset-0 z-[0] block size-full object-cover select-none"
        />
      ) : (
        <FlatMeadowBackdrop2D
          language={language}
          stageNumber={activeStageNumber}
          allowTallFrame={interactive}
          className="absolute inset-0 z-[0] size-full"
        />
      )}

      {/* Layer 1: Single-image Theme Tinting when using a custom raster background */}
      {bgSrc && (
        <div
          className="pointer-events-none absolute inset-0 z-[1] transition-colors duration-500 warm:bg-gradient-to-b warm:from-[#f6cf7a]/20 warm:via-[#e8c67c]/10 warm:to-[#a57b3b]/15 dark:bg-gradient-to-b dark:from-[#091324]/56 dark:via-[#112232]/42 dark:to-[#0c1a15]/48"
          aria-hidden="true"
        />
      )}

      {/* Layer 2: Ambient Sunlit Motes, Dark-Mode Stars & Progressive Glowing Fireflies */}
      <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden="true">
        {DARK_SKY_STARS.map((star, index) => (
          <svg
            key={`star-${index}`}
            viewBox="0 0 16 16"
            fill="currentColor"
            className="banner-twinkle absolute hidden text-[#ffe899] drop-shadow-[0_0_5px_rgba(255,224,125,0.85)] dark:block"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              '--banner-dur': '4.4s',
              '--banner-delay': star.delay,
            }}
          >
            <path d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5Z" />
          </svg>
        ))}

        {AMBIENT_MOTES.filter((mote) => activeStageNumber >= mote.minStage).map((mote, index) => (
          <span
            key={`mote-${index}`}
            className="garden-mote absolute rounded-full bg-[#fff7c4]/90 shadow-[0_0_8px_rgba(255,222,115,0.85)] dark:bg-[#ffe382] dark:shadow-[0_0_12px_rgba(255,220,105,0.95)]"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
            }}
          />
        ))}

        {skySparkle && (
          <span className="garden-sparkle-float absolute top-[15%] left-[60%] -translate-x-1/2 text-lg font-extrabold text-[#f2b024] dark:text-[#ffe184]">
            ✦ ✧ ✨
          </span>
        )}
      </div>

      {/* Interactive Sky Tap Zone */}
      {interactive && onTapSky && (
        <button
          type="button"
          onClick={onTapSky}
          aria-label={text?.gardenTapSky || 'Tap the garden sky'}
          className="absolute inset-x-0 top-0 z-[3] h-[42%] cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none max-compact:h-[52%]"
        />
      )}

      {/* Layer 18: Always-visible Soft Oval Soil Bed where the Seed -> Tree grows */}
      {interactive && !hasHeroPlant && onTapEmptySoil ? (
        <button
          type="button"
          onClick={onTapEmptySoil}
          aria-label={text?.gardenEmptyMeadowLabel || 'Planting soil spot'}
          style={{
            left: `${soilPos.leftPct}%`,
            bottom: `${soilPos.bottomPct}%`,
            width: `calc(${soilPos.widthPct}% * var(--garden-soil-scale, 1))`,
            zIndex: soilPos.zIndex,
          }}
          className={`group absolute -translate-x-1/2 cursor-pointer border-0 bg-transparent p-0 transition-transform duration-200 hover:scale-105 active:scale-98 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${
            soilSparkle ? 'garden-hop' : ''
          }`}
        >
          {soilSparkle && (
            <span
              className="garden-sparkle-float pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 text-base font-extrabold text-[#f2aa1d] dark:text-[#ffe082]"
              aria-hidden="true"
            >
              ✨
            </span>
          )}
          <GardenSoilPatch2D isEmpty className="aspect-[260/108] w-full" />
        </button>
      ) : (
        <div
          style={{
            left: `${soilPos.leftPct}%`,
            bottom: `${soilPos.bottomPct}%`,
            width: interactive ? `calc(${soilPos.widthPct}% * var(--garden-soil-scale, 1))` : `${soilPos.widthPct}%`,
            zIndex: soilPos.zIndex,
          }}
          className="pointer-events-none absolute -translate-x-1/2"
          aria-hidden="true"
        >
          <GardenSoilPatch2D isEmpty={!hasHeroPlant} className="aspect-[260/108] w-full" />
        </div>
      )}

      {/* Optional Empty State Overlay (positioned neatly above the empty soil bed) */}
      {visibleEntries.length === 0 && emptyOverlay && (
        <div
          className="pointer-events-none absolute z-[26] w-max max-w-[min(86%,300px)] -translate-x-1/2"
          style={{ left: `${soilPos.leftPct}%`, bottom: `${soilPos.bottomPct + 16}%` }}
        >
          {emptyOverlay}
        </div>
      )}

      {/* Layer 22: Bottom-Anchored Hero Plant (Seed -> Wonder Tree) with Playful Tap Reactions */}
      {visibleEntries.map((rawEntry) => {
        const reward = rawEntry.reward || rawEntry
        const pos = reward.position || {}
        const leftPct = pos.leftPct ?? 58
        const bottomPct = pos.bottomPct ?? 16
        const widthPct = pos.widthPct ?? 14
        const aspectClass = pos.aspectClass || 'aspect-square'
        const baseZ = pos.zIndex ?? 22
        const isSelected = interactive && selectedRewardId === reward.id
        const isTapped = interactive && tappedRewardId === reward.id
        const isNewlyArrived = interactive && newlyArrivedRewardId === reward.id

        const commonStyle = {
          left: `${leftPct}%`,
          bottom: `${bottomPct}%`,
          width: interactive ? `calc(${widthPct}% * var(--garden-plant-scale, 1))` : `${widthPct}%`,
          minWidth: interactive && pos.minWidthPx ? `${Math.min(pos.minWidthPx, 48)}px` : undefined,
          zIndex: isSelected ? 24 : baseZ,
        }

        if (!interactive) {
          return (
            <div
              key={reward.id}
              style={commonStyle}
              className="pointer-events-none absolute -translate-x-1/2"
              aria-hidden="true"
            >
              <GardenRewardVisual
                reward={reward}
                showGroundShadow
                hideBuiltInSoil={reward.slot === 'hero-plant'}
                className={`${aspectClass} w-full drop-shadow-[0_4px_8px_rgba(24,52,32,0.18)]`}
              />
            </div>
          )
        }

        const rewardName = getLocalizedGardenText(reward.name, language)
        const ariaLabel = text?.gardenLearningNumber
          ? `${text.gardenLearningNumber.replace('{number}', String(reward.learningNumber))}: ${rewardName}`
          : rewardName

        return (
          <button
            key={reward.id}
            type="button"
            onClick={() => onTapReward?.(rawEntry)}
            aria-label={ariaLabel}
            aria-pressed={isSelected}
            style={commonStyle}
            className={`group absolute -translate-x-1/2 origin-bottom cursor-pointer rounded-2xl border-0 bg-transparent p-0 transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${
              isNewlyArrived ? 'garden-reward-grow' : ''
            }`}
          >
            {isSelected && (
              <span
                className="pointer-events-none absolute right-[12%] bottom-[2%] left-[12%] h-[16%] rounded-full bg-[#ffe27a]/45 blur-[8px]"
                aria-hidden="true"
              />
            )}
            {isNewlyArrived && text?.gardenNewRewardTag && (
              <span className="pointer-events-none absolute -top-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#ffcf48] px-2.5 py-0.5 text-[11px] font-extrabold text-[#473106] shadow-[0_3px_8px_rgba(148,100,14,0.3)] max-compact:-top-3 max-compact:px-2 max-compact:text-[10px]">
                {text.gardenNewRewardTag}
              </span>
            )}
            {isTapped && (
              <TapReactionParticles
                rewardId={reward.id}
                learningNumber={reward.learningNumber}
                burstKey={tapBurstNonce}
              />
            )}
            <span
              key={isTapped ? `rustle-${tapBurstNonce}` : 'still'}
              className={`block origin-bottom ${isTapped ? 'garden-rustle' : ''}`}
            >
              <GardenRewardVisual
                reward={reward}
                showGroundShadow
                hideBuiltInSoil={reward.slot === 'hero-plant'}
                className={`${aspectClass} w-full drop-shadow-[0_6px_12px_rgba(24,52,32,0.2)]`}
              />
            </span>
          </button>
        )
      })}
    </div>
  )
}
