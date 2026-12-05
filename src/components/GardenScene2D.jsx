import { useMemo, useState } from 'react'
import {
  FlatMeadowBackdrop2D,
  GardenRewardVisual,
  GardenSoilPatch2D,
} from './GardenArt.jsx'
import {
  FLYING_BIRD_PROP,
  GARDEN_SCENE_CONFIG,
  GARDEN_WORLD_PROPS,
  getLocalizedGardenText,
  getVisibleGardenSceneEntries,
  TREE_SQUIRREL_PROP,
} from '../data/gardenCatalog.js'
import { resolveGardenBackgroundSrc } from '../lib/gardenAssets.js'

const AMBIENT_MOTES = [
  { left: '42%', top: '26%', delay: '0s', size: 7, minStage: 0, darkVisible: false },
  { left: '64%', top: '22%', delay: '-1.4s', size: 6, minStage: 0, darkVisible: false },
  { left: '78%', top: '68%', delay: '-3.2s', size: 7, minStage: 0, darkVisible: true },
  { left: '26%', top: '66%', delay: '-0.8s', size: 6, minStage: 6, darkVisible: false },
  { left: '54%', top: '60%', delay: '-2.1s', size: 7, minStage: 6, darkVisible: false },
  { left: '84%', top: '28%', delay: '-2.7s', size: 7, minStage: 6, darkVisible: false },
  { left: '48%', top: '44%', delay: '-1.1s', size: 7, minStage: 9, darkVisible: true },
  { left: '67%', top: '42%', delay: '-2.5s', size: 7, minStage: 9, darkVisible: false },
  { left: '36%', top: '57%', delay: '-0.6s', size: 7, minStage: 9, darkVisible: false },
  { left: '58%', top: '28%', delay: '-3.6s', size: 8, minStage: 10, darkVisible: false },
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

  // Stage 1 (Seed) & Stage 11 (Golden Seed): warm curiosity starlight rising up
  if (rewardId === 'seed' || learningNumber === 1 || rewardId === 'sunflower-seed' || learningNumber === 11) {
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

  // Stage 10 (Special Wonder Tree) & Stage 15 (Radiant Giant Sunflower): radiant golden stars + sunlit golden leaves/petals
  if (rewardId === 'special-tree' || learningNumber === 10 || rewardId === 'giant-sunflower' || learningNumber >= 15) {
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
  const showWarmShimmer =
    rewardId === 'fruiting-tree' ||
    learningNumber === 9 ||
    rewardId === 'sunflower-bud' ||
    learningNumber === 14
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

function WorldPropReactionParticles({ reaction, burstKey }) {
  if (!burstKey) return null

  if (reaction === 'water') {
    const drops = [
      { left: '74%', top: '26%', tx: '22px', ty: '-16px', delay: '0ms' },
      { left: '84%', top: '20%', tx: '36px', ty: '-10px', delay: '70ms' },
      { left: '90%', top: '32%', tx: '42px', ty: '4px', delay: '130ms' },
      { left: '78%', top: '36%', tx: '28px', ty: '10px', delay: '180ms' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {drops.map((drop, idx) => (
          <svg
            key={idx}
            viewBox="0 0 12 16"
            className="garden-sparkle-pop absolute h-3.5 w-2.5 drop-shadow-[0_1px_4px_rgba(45,140,210,0.4)]"
            style={{
              left: drop.left,
              top: drop.top,
              '--g-tx': drop.tx,
              '--g-ty': drop.ty,
              '--g-delay': drop.delay,
            }}
          >
            <path d="M6 1 C9 6 11 9.5 11 11.5 A5 5 0 0 1 1 11.5 C1 9.5 3 6 6 1 Z" fill="#6cc8ff" stroke="#2c7db8" strokeWidth="1" />
          </svg>
        ))}
      </span>
    )
  }

  if (reaction === 'music') {
    const notes = [
      { left: '42%', top: '10%', tx: '-16px', ty: '-36px', delay: '0ms', glyph: '♪', color: '#2b7cc2' },
      { left: '58%', top: '4%', tx: '12px', ty: '-44px', delay: '80ms', glyph: '♫', color: '#e87946' },
      { left: '70%', top: '16%', tx: '26px', ty: '-30px', delay: '150ms', glyph: '♪', color: '#399e5a' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {notes.map((n, idx) => (
          <span
            key={idx}
            className="garden-sparkle-pop absolute text-base font-extrabold drop-shadow-[0_2px_4px_rgba(255,255,255,0.75)]"
            style={{
              left: n.left,
              top: n.top,
              color: n.color,
              '--g-tx': n.tx,
              '--g-ty': n.ty,
              '--g-delay': n.delay,
            }}
          >
            {n.glyph}
          </span>
        ))}
      </span>
    )
  }

  if (reaction === 'hearts') {
    const hearts = [
      { left: '34%', top: '14%', tx: '-18px', ty: '-34px', delay: '0ms', glyph: '♥', color: '#f07190' },
      { left: '52%', top: '6%', tx: '4px', ty: '-42px', delay: '70ms', glyph: '✦', color: '#f7c143' },
      { left: '66%', top: '16%', tx: '22px', ty: '-30px', delay: '130ms', glyph: '♥', color: '#f598b4' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {hearts.map((h, idx) => (
          <span
            key={idx}
            className="garden-sparkle-pop absolute text-sm font-extrabold drop-shadow-[0_2px_4px_rgba(255,255,255,0.7)]"
            style={{
              left: h.left,
              top: h.top,
              color: h.color,
              '--g-tx': h.tx,
              '--g-ty': h.ty,
              '--g-delay': h.delay,
            }}
          >
            {h.glyph}
          </span>
        ))}
      </span>
    )
  }

  if (reaction === 'sunshine') {
    const rays = [
      { left: '24%', top: '34%', tx: '-26px', ty: '-18px', delay: '0ms', glyph: '✦', color: '#ffcf40' },
      { left: '50%', top: '16%', tx: '0px', ty: '-30px', delay: '60ms', glyph: '✨', color: '#ffe57f' },
      { left: '78%', top: '36%', tx: '26px', ty: '-16px', delay: '110ms', glyph: '✦', color: '#ffcf40' },
      { left: '34%', top: '76%', tx: '-20px', ty: '24px', delay: '140ms', glyph: '✧', color: '#ffe27a' },
      { left: '68%', top: '76%', tx: '20px', ty: '24px', delay: '170ms', glyph: '✧', color: '#ffe27a' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {rays.map((sp, idx) => (
          <span
            key={idx}
            className="garden-sparkle-pop absolute text-sm font-extrabold drop-shadow-[0_0_8px_rgba(255,212,77,0.8)]"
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

  if (reaction === 'cloud') {
    const mistDrops = [
      { left: '28%', top: '76%', txMid: '-2px', tx: '-4px', ty: '48px', rot: '0deg', delay: '0ms' },
      { left: '46%', top: '82%', txMid: '2px', tx: '0px', ty: '56px', rot: '0deg', delay: '70ms' },
      { left: '64%', top: '78%', txMid: '-2px', tx: '4px', ty: '50px', rot: '0deg', delay: '130ms' },
      { left: '76%', top: '74%', txMid: '2px', tx: '6px', ty: '44px', rot: '0deg', delay: '190ms' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {mistDrops.map((drop, idx) => (
          <svg
            key={idx}
            viewBox="0 0 12 16"
            className="garden-leaf-fall absolute h-3 w-2.5 drop-shadow-[0_1px_3px_rgba(88,164,218,0.4)]"
            style={{
              left: drop.left,
              top: drop.top,
              '--g-tx-mid': drop.txMid,
              '--g-tx': drop.tx,
              '--g-ty': drop.ty,
              '--g-rot': drop.rot,
              '--g-delay': drop.delay,
            }}
          >
            <path d="M6 1 C9 6 11 9.5 11 11.5 A5 5 0 0 1 1 11.5 C1 9.5 3 6 6 1 Z" fill="#8fd6ff" stroke="#4796c9" strokeWidth="1" />
          </svg>
        ))}
      </span>
    )
  }

  if (reaction === 'flutter') {
    const swirls = [
      { left: '24%', top: '26%', tx: '-24px', ty: '-26px', delay: '0ms', glyph: '✦', color: '#ffd35c' },
      { left: '54%', top: '14%', tx: '8px', ty: '-36px', delay: '60ms', glyph: '✿', color: '#b7a6ff' },
      { left: '78%', top: '30%', tx: '24px', ty: '-22px', delay: '120ms', glyph: '✧', color: '#7ccbff' },
    ]
    return (
      <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
        {swirls.map((sw, idx) => (
          <span
            key={idx}
            className="garden-sparkle-pop absolute text-sm font-extrabold drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)]"
            style={{
              left: sw.left,
              top: sw.top,
              color: sw.color,
              '--g-tx': sw.tx,
              '--g-ty': sw.ty,
              '--g-delay': sw.delay,
            }}
          >
            {sw.glyph}
          </span>
        ))}
      </span>
    )
  }

  // Lantern warm glow sparks
  const sparks = [
    { left: '42%', top: '26%', tx: '-20px', ty: '-32px', delay: '0ms', glyph: '✦' },
    { left: '54%', top: '18%', tx: '2px', ty: '-42px', delay: '60ms', glyph: '✨' },
    { left: '64%', top: '28%', tx: '22px', ty: '-30px', delay: '120ms', glyph: '✧' },
  ]
  return (
    <span key={burstKey} className="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
      {sparks.map((sp, idx) => (
        <span
          key={idx}
          className="garden-sparkle-pop absolute text-sm font-extrabold text-[#ffd44d] drop-shadow-[0_0_8px_rgba(255,212,77,0.85)]"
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
    </span>
  )
}

function PlayActionEffects({ playEffect, hasCompanionPlant }) {
  if (!playEffect?.nonce) return null

  if (playEffect.type === 'water') {
    const heroDrops = [
      { left: '49%', top: '34%', txMid: '2px', tx: '4px', ty: '125px', rot: '0deg', delay: '0ms' },
      { left: '53%', top: '28%', txMid: '-2px', tx: '0px', ty: '136px', rot: '0deg', delay: '60ms' },
      { left: '57%', top: '24%', txMid: '3px', tx: '5px', ty: '142px', rot: '0deg', delay: '120ms' },
      { left: '61%', top: '30%', txMid: '-3px', tx: '-4px', ty: '132px', rot: '0deg', delay: '40ms' },
      { left: '65%', top: '34%', txMid: '2px', tx: '3px', ty: '120px', rot: '0deg', delay: '160ms' },
      { left: '55%', top: '38%', txMid: '-2px', tx: '-2px', ty: '115px', rot: '0deg', delay: '200ms' },
      { left: '60%', top: '22%', txMid: '1px', tx: '2px', ty: '148px', rot: '0deg', delay: '240ms' },
    ]
    const companionDrops = hasCompanionPlant
      ? [
          { left: '76%', top: '34%', txMid: '2px', tx: '3px', ty: '124px', rot: '0deg', delay: '50ms' },
          { left: '81%', top: '28%', txMid: '-2px', tx: '-1px', ty: '136px', rot: '0deg', delay: '110ms' },
          { left: '86%', top: '32%', txMid: '2px', tx: '4px', ty: '128px', rot: '0deg', delay: '170ms' },
          { left: '83%', top: '24%', txMid: '-1px', tx: '0px', ty: '142px', rot: '0deg', delay: '220ms' },
        ]
      : []
    const allDrops = [...heroDrops, ...companionDrops]
    return (
      <div
        key={`play-water-${playEffect.nonce}`}
        className="pointer-events-none absolute inset-0 z-[28] overflow-hidden"
        aria-hidden="true"
      >
        {allDrops.map((drop, idx) => (
          <svg
            key={idx}
            viewBox="0 0 12 16"
            className="garden-leaf-fall absolute h-4 w-3 drop-shadow-[0_2px_4px_rgba(38,136,214,0.45)] max-compact:h-3.5 max-compact:w-2.5"
            style={{
              left: drop.left,
              top: drop.top,
              '--g-tx-mid': drop.txMid,
              '--g-tx': drop.tx,
              '--g-ty': drop.ty,
              '--g-rot': drop.rot,
              '--g-delay': drop.delay,
            }}
          >
            <path d="M6 1 C9 6 11 9.5 11 11.5 A5 5 0 0 1 1 11.5 C1 9.5 3 6 6 1 Z" fill="#63c7ff" stroke="#2275b5" strokeWidth="1" />
          </svg>
        ))}
      </div>
    )
  }

  if (playEffect.type === 'song') {
    const notes = [
      { left: '30%', top: '18%', tx: '-14px', ty: '-54px', delay: '0ms', glyph: '♪', color: '#e86694' },
      { left: '33%', top: '16%', tx: '16px', ty: '-60px', delay: '120ms', glyph: '♫', color: '#f0823c' },
      { left: '48%', top: '26%', tx: '-10px', ty: '-68px', delay: '90ms', glyph: '♬', color: '#39a85d' },
      { left: '62%', top: '22%', tx: '18px', ty: '-62px', delay: '60ms', glyph: '♪', color: '#2e88d6' },
      { left: '71%', top: '28%', tx: '12px', ty: '-64px', delay: '150ms', glyph: '♫', color: '#f5b82e' },
      { left: '75%', top: '26%', tx: '22px', ty: '-56px', delay: '220ms', glyph: '♪', color: '#3596e8' },
      { left: '22%', top: '36%', tx: '-18px', ty: '-56px', delay: '180ms', glyph: '♬', color: '#9c6ade' },
      { left: '84%', top: '30%', tx: '16px', ty: '-58px', delay: '260ms', glyph: '♫', color: '#e86694' },
    ]
    return (
      <div
        key={`play-song-${playEffect.nonce}`}
        className="pointer-events-none absolute inset-0 z-[28] overflow-hidden"
        aria-hidden="true"
      >
        {notes.map((n, idx) => (
          <span
            key={idx}
            className="garden-sparkle-pop absolute text-lg font-extrabold drop-shadow-[0_2px_6px_rgba(255,255,255,0.75)] max-compact:text-base"
            style={{
              left: n.left,
              top: n.top,
              color: n.color,
              '--g-tx': n.tx,
              '--g-ty': n.ty,
              '--g-delay': n.delay,
            }}
          >
            {n.glyph}
          </span>
        ))}
      </div>
    )
  }

  // Magic Sparkles shower across the whole garden!
  const magicStars = [
    { left: '18%', top: '42%', tx: '-20px', ty: '-48px', delay: '0ms', glyph: '✦', color: '#ffd447' },
    { left: '30%', top: '30%', tx: '12px', ty: '-56px', delay: '60ms', glyph: '★', color: '#ffdf6b' },
    { left: '44%', top: '24%', tx: '-14px', ty: '-52px', delay: '110ms', glyph: '✨', color: '#ffe580' },
    { left: '58%', top: '20%', tx: '4px', ty: '-62px', delay: '40ms', glyph: '★', color: '#ffd03b' },
    { left: '70%', top: '28%', tx: '22px', ty: '-54px', delay: '150ms', glyph: '✦', color: '#ffb8d2' },
    { left: '82%', top: '36%', tx: '18px', ty: '-46px', delay: '90ms', glyph: '✨', color: '#ffe580' },
    { left: '38%', top: '56%', tx: '-16px', ty: '-42px', delay: '180ms', glyph: '✧', color: '#9be7ff' },
    { left: '64%', top: '54%', tx: '18px', ty: '-44px', delay: '210ms', glyph: '✦', color: '#ffd447' },
  ]
  return (
    <div
      key={`play-sparkle-${playEffect.nonce}`}
      className="pointer-events-none absolute inset-0 z-[28] overflow-hidden"
      aria-hidden="true"
    >
      {magicStars.map((sp, idx) => (
        <span
          key={idx}
          className="garden-sparkle-pop absolute text-base font-extrabold drop-shadow-[0_0_8px_rgba(255,212,77,0.8)] max-compact:text-sm"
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
    </div>
  )
}

function TreeSquirrelSvg({ className = '' }) {
  return (
    <svg viewBox="-26 -34 72 64" className={className} aria-hidden="true">
      {/* Fluffy Curled Tail */}
      <path
        d="M12 18 C34 14 40 -14 24 -24 C12 -30 4 -16 14 -8 C20 -4 18 8 10 12 Z"
        fill="#c97236"
        stroke="#733c17"
        strokeWidth="2.2"
        className="garden-sway"
        style={{ transformOrigin: '10px 14px' }}
      />
      <path d="M22 -18 C30 -12 30 2 18 10" stroke="#e89e64" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* Body */}
      <ellipse cx="0" cy="8" rx="14" ry="16" fill="#d47d3d" stroke="#733c17" strokeWidth="2.2" />
      <ellipse cx="-4" cy="10" rx="7.5" ry="11" fill="#f7dec0" />
      {/* Head & Ears */}
      <ellipse cx="-8" cy="-18" rx="4.5" ry="7.5" transform="rotate(-14 -8 -18)" fill="#c97236" stroke="#733c17" strokeWidth="1.9" />
      <ellipse cx="2" cy="-18" rx="4.5" ry="7.5" transform="rotate(14 2 -18)" fill="#c97236" stroke="#733c17" strokeWidth="1.9" />
      <circle cx="-4" cy="-9" r="11.5" fill="#d47d3d" stroke="#733c17" strokeWidth="2.1" />
      <circle cx="-8.5" cy="-10" r="2.2" fill="#23160d" />
      <circle cx="-9" cy="-10.6" r="0.75" fill="#ffffff" />
      <circle cx="-13.5" cy="-7" r="2.1" fill="#3a2011" />
      {/* Tiny Acorn held in Paws */}
      <ellipse cx="-14" cy="6" rx="5.5" ry="6.5" fill="#c4813d" stroke="#663d16" strokeWidth="1.6" />
      <path d="M-19 3 Q-14 -1 -9 3 Z" fill="#73451d" />
    </svg>
  )
}

function FlyingSongbirdSvg({ className = '' }) {
  return (
    <svg viewBox="0 0 84 64" className={className} aria-hidden="true">
      {/* Back Flapping Wing */}
      <g className="garden-bird-wing-flap" style={{ transformOrigin: '42px 30px', animationDelay: '-0.12s' }}>
        <path
          d="M42 30 C32 10 20 8 14 16 C22 22 30 28 42 32 Z"
          fill="#2d7ec2"
          stroke="#1e5385"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>
      {/* Tail Feathers */}
      <path d="M24 35 L6 27 L14 42 Z" fill="#2d7ec2" stroke="#1e5385" strokeWidth="1.6" strokeLinejoin="round" />
      {/* Round Sky-Blue Body */}
      <ellipse cx="42" cy="35" rx="19" ry="13.5" fill="#4fa8e8" stroke="#246296" strokeWidth="1.9" />
      {/* Soft Cream Belly */}
      <ellipse cx="45" cy="40" rx="11.5" ry="7.5" fill="#e6f6ff" />
      {/* Front Flapping Wing */}
      <g className="garden-bird-wing-flap" style={{ transformOrigin: '40px 33px' }}>
        <path
          d="M40 33 C28 12 16 14 12 24 C22 27 31 32 40 36 Z"
          fill="#3589cc"
          stroke="#1e5385"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </g>
      {/* Head */}
      <circle cx="56" cy="25" r="10.5" fill="#4fa8e8" stroke="#246296" strokeWidth="1.8" />
      {/* Golden Beak */}
      <path d="M66 23 L78 26 L66 29 Z" fill="#f7b733" stroke="#a66f14" strokeWidth="1.3" strokeLinejoin="round" />
      {/* Bright Eye */}
      <circle cx="59" cy="23" r="2.2" fill="#172b4d" />
      <circle cx="59.8" cy="22.2" r="0.8" fill="#ffffff" />
    </svg>
  )
}

export default function GardenScene2D({
  entries = [],
  interactive = true,
  selectedRewardId = null,
  tappedRewardId = null,
  tapBurstNonce = 0,
  tappedProp = null,
  playEffect = null,
  newlyArrivedRewardId = null,
  skySparkle = false,
  soilSparkle = false,
  onTapReward,
  onTapWorldProp,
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
    let maxStage = 0
    for (const entry of visibleEntries) {
      const num = (entry?.reward || entry)?.learningNumber || 0
      if (num > maxStage) maxStage = num
    }
    return maxStage
  }, [visibleEntries])

  const hasHeroPlant = visibleEntries.length > 0
  const hasCompanionPlant = visibleEntries.some(
    (entry) => (entry?.reward || entry)?.slot === 'companion-plant',
  )
  const soilPos = GARDEN_SCENE_CONFIG.soilPosition
  const companionSoilPos = GARDEN_SCENE_CONFIG.companionSoilPosition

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
          tappedProp={tappedProp}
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
            className={`garden-mote absolute rounded-full bg-[#fff7c4]/85 shadow-[0_0_8px_rgba(255,222,115,0.8)] dark:bg-[#ffe382] dark:shadow-[0_0_10px_rgba(255,220,105,0.88)] ${
              mote.darkVisible ? '' : 'dark:hidden'
            }`}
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

      {/* Layer 16: Playful Tappable Hotspots for Progressive World Props (aligned to 16:9 & 4:3 via --garden-y-scale) */}
      {interactive &&
        onTapWorldProp &&
        GARDEN_WORLD_PROPS.filter((prop) => activeStageNumber >= prop.minStage).map((prop) => {
          const { x, y, w, h } = prop.bounds
          const bottomPct = ((900 - (y + h)) / 900) * 100
          const heightPct = (h / 900) * 100
          const isPropTapped =
            tappedProp?.id === prop.id ||
            (tappedProp?.id === 'birds-sing' && (prop.id === 'sign-bird' || prop.id === 'birdhouse'))

          return (
            <button
              key={prop.id}
              type="button"
              onClick={() => onTapWorldProp(prop)}
              aria-label={getLocalizedGardenText(prop.label, language)}
              style={{
                left: `${(x / 1600) * 100}%`,
                bottom: `calc(${bottomPct}% * var(--garden-y-scale, 1))`,
                width: `${(w / 1600) * 100}%`,
                height: `calc(${heightPct}% * var(--garden-y-scale, 1))`,
                zIndex: 16,
              }}
              className={`absolute cursor-pointer rounded-2xl border-0 bg-transparent p-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                prop.dayOnly ? 'dark:hidden' : ''
              }`}
            >
              {isPropTapped && (
                <WorldPropReactionParticles
                  reaction={prop.reaction}
                  burstKey={tappedProp.nonce}
                />
              )}
            </button>
          )
        })}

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

      {/* Layer 18b: Second Soil Bed on Left Meadow (Stages 11–15: Golden Seed -> Radiant Giant Sunflower) */}
      {hasCompanionPlant && companionSoilPos && (
        <div
          style={{
            left: `${companionSoilPos.leftPct}%`,
            bottom: `${companionSoilPos.bottomPct}%`,
            width: interactive
              ? `calc(${companionSoilPos.widthPct}% * var(--garden-soil-scale, 1))`
              : `${companionSoilPos.widthPct}%`,
            zIndex: companionSoilPos.zIndex,
          }}
          className="pointer-events-none absolute -translate-x-1/2"
          aria-hidden="true"
        >
          <GardenSoilPatch2D isEmpty={false} className="aspect-[260/108] w-full" />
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
                hideBuiltInSoil={reward.slot === 'hero-plant' || reward.slot === 'companion-plant'}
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
                hideBuiltInSoil={reward.slot === 'hero-plant' || reward.slot === 'companion-plant'}
                className={`${aspectClass} w-full drop-shadow-[0_6px_12px_rgba(24,52,32,0.2)]`}
              />
            </span>
          </button>
        )
      })}

      {/* Layer 25: Stage 7+ Tree Squirrel climbing & scurrying up the Hero Wonder Tree */}
      {activeStageNumber >= 7 && (
        interactive && onTapWorldProp ? (
          <button
            type="button"
            onClick={() => onTapWorldProp(TREE_SQUIRREL_PROP)}
            aria-label={getLocalizedGardenText(TREE_SQUIRREL_PROP.label, language)}
            style={{
              left: '53.5%',
              bottom: '24%',
              width: 'clamp(30px, 4.6%, 64px)',
              zIndex: 25,
            }}
            className="garden-squirrel-climb absolute cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {tappedProp?.id === 'tree-squirrel' && (
              <WorldPropReactionParticles
                reaction={TREE_SQUIRREL_PROP.reaction}
                burstKey={tappedProp.nonce}
              />
            )}
            <span
              key={tappedProp?.id === 'tree-squirrel' ? `squirrel-${tappedProp.nonce}` : 'squirrel-idle'}
              className={`block ${tappedProp?.id === 'tree-squirrel' ? 'garden-hop' : ''}`}
            >
              <TreeSquirrelSvg className="aspect-[72/64] w-full drop-shadow-[0_3px_5px_rgba(32,20,8,0.28)]" />
            </span>
          </button>
        ) : (
          <div
            style={{
              left: '53.5%',
              bottom: '24%',
              width: 'clamp(22px, 4.4%, 56px)',
              zIndex: 25,
            }}
            className="garden-squirrel-climb pointer-events-none absolute"
            aria-hidden="true"
          >
            <TreeSquirrelSvg className="aspect-[72/64] w-full drop-shadow-[0_3px_5px_rgba(32,20,8,0.28)]" />
          </div>
        )
      )}

      {/* Layer 26: Stage 5+ Cheerful Blue Songbird flying continuously around the garden sky & meadow */}
      {activeStageNumber >= FLYING_BIRD_PROP.minStage && (
        interactive && onTapWorldProp ? (
          <button
            type="button"
            onClick={() => onTapWorldProp(FLYING_BIRD_PROP)}
            aria-label={getLocalizedGardenText(FLYING_BIRD_PROP.label, language)}
            style={{
              width: 'clamp(34px, 5.2%, 72px)',
              zIndex: 26,
            }}
            className="garden-bird-fly-around absolute cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {(tappedProp?.id === 'flying-bird' || tappedProp?.id === 'birds-sing') && (
              <WorldPropReactionParticles
                reaction={FLYING_BIRD_PROP.reaction}
                burstKey={tappedProp.nonce}
              />
            )}
            <span
              key={
                tappedProp?.id === 'flying-bird' || tappedProp?.id === 'birds-sing'
                  ? `flying-bird-${tappedProp.nonce}`
                  : 'flying-bird-idle'
              }
              className={`block ${
                tappedProp?.id === 'flying-bird' || tappedProp?.id === 'birds-sing' ? 'garden-hop' : ''
              }`}
            >
              <FlyingSongbirdSvg className="aspect-[84/64] w-full drop-shadow-[0_3px_6px_rgba(24,56,92,0.28)]" />
            </span>
          </button>
        ) : (
          <div
            style={{
              width: 'clamp(24px, 5%, 60px)',
              zIndex: 26,
            }}
            className="garden-bird-fly-around pointer-events-none absolute"
            aria-hidden="true"
          >
            <FlyingSongbirdSvg className="aspect-[84/64] w-full drop-shadow-[0_3px_6px_rgba(24,56,92,0.28)]" />
          </div>
        )
      )}

      {/* Layer 28: Kid-Friendly Garden Play Button Effects (Water Shower, Bird Song, Magic Sparkles) */}
      {interactive && playEffect && (
        <PlayActionEffects playEffect={playEffect} hasCompanionPlant={hasCompanionPlant} />
      )}
    </div>
  )
}
