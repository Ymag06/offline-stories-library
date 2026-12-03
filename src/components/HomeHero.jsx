import { useEffect, useRef, useState } from 'react'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  FeatherPenIcon,
  HeadphonesIcon,
  SparklesIcon,
} from './Icons.jsx'

// Coordinates are expressed in percentages of the natural 1376x768 artwork so every
// glowing lantern, sparkle, star, and firefly stays aligned across phone, iPad, and desktop.
const HERO_LANTERNS = [
  { id: 'upper', left: '77.3%', top: '19.8%', size: '12cqw', dur: '4.8s', delay: '0s' },
  { id: 'lower', left: '83.1%', top: '26.1%', size: '11cqw', dur: '5.5s', delay: '-2.1s' },
]

const HERO_BOOK_MOTES = [
  // Rising gently from the owl's open book (left balcony)
  { id: 'owl-1', left: '15.2%', top: '51.5%', size: '0.52cqw', dur: '5.4s', delay: '0s' },
  { id: 'owl-2', left: '17.1%', top: '49.8%', size: '0.42cqw', dur: '6.2s', delay: '-2.6s' },
  // Rising gently from the tortoise's & rabbit's open books (right platform)
  { id: 'tortoise-1', left: '80.5%', top: '59.8%', size: '0.5cqw', dur: '5.8s', delay: '-1.3s' },
  { id: 'rabbit-1', left: '86.6%', top: '59.2%', size: '0.44cqw', dur: '6.4s', delay: '-3.7s' },
  // Sunlit drifting motes near the floating islands
  { id: 'island-1', left: '72.4%', top: '44.5%', size: '0.4cqw', dur: '7.1s', delay: '-1.9s' },
  { id: 'island-2', left: '32.2%', top: '44.8%', size: '0.38cqw', dur: '6.8s', delay: '-4.2s' },
]

const HERO_WATER_SHIMMERS = [
  { id: 'water-1', left: '49.2%', top: '57.2%', width: '9.5cqw', dur: '5.6s', delay: '0s' },
  { id: 'water-2', left: '45.5%', top: '61.2%', width: '7.2cqw', dur: '6.4s', delay: '-2.3s' },
  { id: 'water-3', left: '53.8%', top: '62.8%', width: '8.2cqw', dur: '7.0s', delay: '-4.1s' },
  { id: 'water-4', left: '48.8%', top: '65.4%', width: '6.4cqw', dur: '6.0s', delay: '-1.4s' },
]

const HERO_NIGHT_STARS = [
  { id: 'star-1', left: '23.4%', top: '19.4%', size: '0.95cqw', sparkle: true, dur: '4.4s', delay: '0s' },
  { id: 'star-2', left: '34.3%', top: '8.2%', size: '0.85cqw', sparkle: true, dur: '5.2s', delay: '-1.8s' },
  { id: 'star-3', left: '36.8%', top: '26.2%', size: '0.42cqw', sparkle: false, dur: '3.9s', delay: '-0.9s' },
  { id: 'star-4', left: '24.6%', top: '38.4%', size: '0.82cqw', sparkle: true, dur: '5.8s', delay: '-3.1s' },
  { id: 'star-5', left: '46.3%', top: '24.4%', size: '0.78cqw', sparkle: true, dur: '6.0s', delay: '-2.4s' },
  { id: 'star-6', left: '48.6%', top: '38.8%', size: '0.76cqw', sparkle: true, dur: '4.9s', delay: '-1.1s' },
  { id: 'star-7', left: '55.4%', top: '36.6%', size: '0.45cqw', sparkle: false, dur: '4.2s', delay: '-2.9s' },
  { id: 'star-8', left: '61.8%', top: '12.6%', size: '0.88cqw', sparkle: true, dur: '5.5s', delay: '-0.6s' },
  { id: 'star-9', left: '65.6%', top: '19.5%', size: '0.44cqw', sparkle: false, dur: '4.6s', delay: '-3.4s' },
  { id: 'star-10', left: '72.4%', top: '13.4%', size: '0.84cqw', sparkle: true, dur: '5.1s', delay: '-1.5s' },
  { id: 'star-11', left: '62.6%', top: '40.2%', size: '0.4cqw', sparkle: false, dur: '5.9s', delay: '-4.0s' },
  { id: 'star-12', left: '19.4%', top: '14.8%', size: '0.4cqw', sparkle: false, dur: '4.8s', delay: '-2.2s' },
]

const HERO_FIREFLIES = [
  { id: 'ff-1', left: '7.5%', top: '76.0%', size: 'clamp(4px, 0.72cqw, 9px)', variant: 'a', dur: '6.2s', delay: '0s' },
  { id: 'ff-2', left: '14.5%', top: '66.5%', size: 'clamp(4px, 0.65cqw, 8px)', variant: 'b', dur: '7.0s', delay: '-1.9s' },
  { id: 'ff-3', left: '22.4%', top: '57.0%', size: 'clamp(3.5px, 0.58cqw, 7.5px)', variant: 'a', dur: '6.8s', delay: '-3.4s' },
  { id: 'ff-4', left: '18.2%', top: '36.0%', size: 'clamp(4px, 0.62cqw, 8px)', variant: 'b', dur: '6.4s', delay: '-4.2s' },
  { id: 'ff-5', left: '10.8%', top: '24.5%', size: 'clamp(3.5px, 0.56cqw, 7px)', variant: 'a', dur: '7.6s', delay: '-2.7s' },
  { id: 'ff-6', left: '26.5%', top: '81.5%', size: 'clamp(4px, 0.68cqw, 8.5px)', variant: 'b', dur: '7.1s', delay: '-0.8s' },
  { id: 'ff-7', left: '35.0%', top: '75.5%', size: 'clamp(3.5px, 0.6cqw, 7.5px)', variant: 'a', dur: '8.0s', delay: '-3.0s' },
  { id: 'ff-8', left: '47.5%', top: '86.5%', size: 'clamp(4px, 0.64cqw, 8px)', variant: 'b', dur: '6.7s', delay: '-5.1s' },
  { id: 'ff-9', left: '61.5%', top: '83.0%', size: 'clamp(4px, 0.66cqw, 8.5px)', variant: 'a', dur: '7.4s', delay: '-1.4s' },
  { id: 'ff-10', left: '69.2%', top: '72.0%', size: 'clamp(3.5px, 0.6cqw, 7.5px)', variant: 'b', dur: '6.5s', delay: '-4.6s' },
  { id: 'ff-11', left: '75.5%', top: '54.0%', size: 'clamp(4px, 0.68cqw, 8.5px)', variant: 'a', dur: '7.5s', delay: '-2.2s' },
  { id: 'ff-12', left: '84.5%', top: '42.5%', size: 'clamp(4px, 0.64cqw, 8px)', variant: 'b', dur: '6.8s', delay: '-3.8s' },
  { id: 'ff-13', left: '91.5%', top: '74.5%', size: 'clamp(4.5px, 0.74cqw, 9px)', variant: 'a', dur: '7.1s', delay: '-5.4s' },
  { id: 'ff-14', left: '88.0%', top: '28.0%', size: 'clamp(3.5px, 0.56cqw, 7px)', variant: 'b', dur: '7.8s', delay: '-1.1s' },
  { id: 'ff-15', left: '79.5%', top: '84.0%', size: 'clamp(4px, 0.66cqw, 8.5px)', variant: 'a', dur: '6.3s', delay: '-2.9s' },
  { id: 'ff-16', left: '31.8%', top: '49.5%', size: 'clamp(3.5px, 0.54cqw, 7px)', variant: 'b', dur: '7.9s', delay: '-4.9s' },
]

// Leaves drifting lazily down from the upper-left and upper-right treehouse canopies
const HERO_FALLING_LEAVES = [
  {
    id: 'leaf-l1',
    left: '16.5%',
    top: '3.5%',
    size: '1.25cqw',
    variant: 'a',
    dur: '13.5s',
    delay: '0s',
    colorClasses: 'text-[#73b552] warm:text-[#98a64d] dark:text-[#4e7f69]',
  },
  {
    id: 'leaf-l2',
    left: '24.5%',
    top: '2.5%',
    size: '1.05cqw',
    variant: 'b',
    dur: '15.2s',
    delay: '-5.4s',
    colorClasses: 'text-[#8ec85d] warm:text-[#b69d4c] dark:text-[#5c8d77]',
  },
  {
    id: 'leaf-l3',
    left: '30.5%',
    top: '1.5%',
    size: '0.95cqw',
    variant: 'a',
    dur: '14.2s',
    delay: '-9.8s',
    colorClasses: 'text-[#5fa148] warm:text-[#869745] dark:text-[#426f5d]',
  },
  {
    id: 'leaf-r1',
    left: '69.5%',
    top: '2.5%',
    size: '1.15cqw',
    variant: 'b',
    dur: '14.6s',
    delay: '-2.7s',
    colorClasses: 'text-[#79bc55] warm:text-[#a6a04a] dark:text-[#52826c]',
  },
  {
    id: 'leaf-r2',
    left: '76.5%',
    top: '4.5%',
    size: '1.25cqw',
    variant: 'a',
    dur: '13.0s',
    delay: '-7.6s',
    colorClasses: 'text-[#8fc85d] warm:text-[#b99b4c] dark:text-[#5f917a]',
  },
  {
    id: 'leaf-r3',
    left: '83.5%',
    top: '5.5%',
    size: '1.0cqw',
    variant: 'b',
    dur: '15.8s',
    delay: '-11.9s',
    colorClasses: 'text-[#62a54a] warm:text-[#899746] dark:text-[#44705e]',
  },
]

const HERO_SUNBEAMS = [
  { id: 'beam-1', left: '29%', top: '-8%', width: '13cqw', height: '74%', dur: '10.5s', delay: '0s' },
  { id: 'beam-2', left: '56%', top: '-10%', width: '15cqw', height: '78%', dur: '12.5s', delay: '-4.8s' },
]

const HERO_DISTANT_BIRDS = [
  { id: 'bird-1', left: '21%', top: '23%', size: '1.55cqw', dur: '27s', delay: '-3s', flap: '1.35s' },
  { id: 'bird-2', left: '19%', top: '26.5%', size: '1.25cqw', dur: '27s', delay: '-4.1s', flap: '1.5s' },
  { id: 'bird-3', left: '25%', top: '18.5%', size: '1.1cqw', dur: '31s', delay: '-16s', flap: '1.25s' },
]

const HERO_ISLAND_MIST = [
  { id: 'mist-castle', left: '68.5%', top: '38.5%', width: '14cqw', height: '3.6cqw', dur: '19s', delay: '0s' },
  { id: 'mist-cottage', left: '64.5%', top: '56.5%', width: '16cqw', height: '4.2cqw', dur: '22s', delay: '-8.5s' },
  { id: 'mist-high', left: '72.0%', top: '29.5%', width: '11cqw', height: '2.8cqw', dur: '17s', delay: '-12s' },
]

// Airy dandelion seed puffs drifting across the open sky on a calm breeze (Light & Warm)
const HERO_DANDELIONS = [
  { id: 'dand-1', left: '16%', top: '34%', size: '1.35cqw', dur: '21s', delay: '-2s' },
  { id: 'dand-2', left: '34%', top: '22%', size: '1.1cqw', dur: '24s', delay: '-11s' },
  { id: 'dand-3', left: '54%', top: '40%', size: '1.2cqw', dur: '19s', delay: '-6.5s' },
  { id: 'dand-4', left: '25%', top: '48%', size: '1.0cqw', dur: '23s', delay: '-16s' },
]

// Radial offsets for each sparkle particle when the user taps the open hero sky
const TAP_BURST_PARTICLES = [
  { id: 'p1', tx: '-2.6cqw', ty: '-2.2cqw', size: '1.15cqw', star: true, delay: '0ms' },
  { id: 'p2', tx: '0.2cqw', ty: '-3.1cqw', size: '0.95cqw', star: true, delay: '35ms' },
  { id: 'p3', tx: '2.8cqw', ty: '-1.8cqw', size: '1.05cqw', star: true, delay: '20ms' },
  { id: 'p4', tx: '2.4cqw', ty: '1.9cqw', size: '0.52cqw', star: false, delay: '50ms' },
  { id: 'p5', tx: '-0.4cqw', ty: '2.5cqw', size: '0.9cqw', star: true, delay: '40ms' },
  { id: 'p6', tx: '-2.7cqw', ty: '1.5cqw', size: '0.48cqw', star: false, delay: '60ms' },
  { id: 'p7', tx: '1.2cqw', ty: '-0.6cqw', size: '0.44cqw', star: false, delay: '15ms' },
]

const SUN_RAY_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]

function HeroAtmosphere() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Warm flickering halos over the two hanging treehouse lanterns (all themes) */}
      <div className="opacity-55 transition-opacity duration-700 warm:opacity-72 dark:opacity-100">
        {HERO_LANTERNS.map((lantern) => (
          <span
            key={lantern.id}
            className="hero-lantern-glow absolute rounded-full"
            style={{
              left: lantern.left,
              top: lantern.top,
              width: lantern.size,
              height: lantern.size,
              '--hero-dur': lantern.dur,
              '--hero-delay': lantern.delay,
              background:
                'radial-gradient(circle, rgba(255,244,196,0.72) 0%, rgba(255,210,112,0.34) 36%, rgba(255,184,72,0.1) 62%, transparent 76%)',
            }}
          />
        ))}
      </div>

      {/* Theme-matched tree leaves drifting down from upper-left & upper-right canopies (all themes) */}
      <div className="opacity-90 transition-opacity duration-700 dark:opacity-65">
        {HERO_FALLING_LEAVES.map((leaf) => (
          <svg
            key={leaf.id}
            className={`${leaf.variant === 'a' ? 'hero-leaf-a' : 'hero-leaf-b'} absolute ${leaf.colorClasses} drop-shadow-[0_1px_2px_rgba(32,52,30,0.2)]`}
            viewBox="0 0 24 24"
            fill="currentColor"
            style={{
              left: leaf.left,
              top: leaf.top,
              width: leaf.size,
              height: leaf.size,
              '--hero-dur': leaf.dur,
              '--hero-delay': leaf.delay,
            }}
          >
            <path d="M20.5 3.5C13.5 3.8 7.5 7.4 4.8 13.6C3.9 15.6 3.6 17.8 4 20C6.2 20.4 8.4 20.1 10.4 19.2C16.6 16.5 20.2 10.5 20.5 3.5Z" />
            <path
              d="M4.5 19.5C8.6 15.2 13.4 10.6 18.8 5.4"
              fill="none"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        ))}
      </div>

      {/* Soft mist drifting past the right-side floating castle & cottage islands (all themes) */}
      <div>
        {HERO_ISLAND_MIST.map((mist) => (
          <span
            key={mist.id}
            className="hero-island-mist absolute rounded-full blur-[3px] dark:opacity-60"
            style={{
              left: mist.left,
              top: mist.top,
              width: mist.width,
              height: mist.height,
              '--hero-dur': mist.dur,
              '--hero-delay': mist.delay,
              background:
                'radial-gradient(ellipse at center, rgba(255,255,255,0.52) 0%, rgba(236,246,255,0.22) 55%, transparent 78%)',
            }}
          />
        ))}
      </div>

      {/* Moving soft storybook sun: top-left open sky (Light) -> soft mellow top-right sky (Warm) -> sets smoothly (Dark) */}
      <div
        className="absolute left-[29%] top-[16.5%] -translate-x-1/2 -translate-y-1/2 scale-100 opacity-100 transition-[left,top,transform,opacity] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] warm:left-[68%] warm:top-[16.5%] warm:scale-[0.94] warm:opacity-[0.58] dark:left-[68%] dark:top-[28%] dark:scale-[0.76] dark:opacity-0"
        style={{ width: '14cqw', height: '14cqw' }}
      >
        {/* Outer pulsing morning corona (Light) */}
        <span
          className="hero-sun-pulse absolute left-1/2 top-1/2 size-[13.5cqw] rounded-full opacity-100 transition-opacity duration-1000 warm:opacity-0"
          style={{
            background:
              'radial-gradient(circle, rgba(255,248,204,0.72) 0%, rgba(255,226,126,0.34) 40%, rgba(255,212,102,0.09) 66%, transparent 78%)',
          }}
        />
        {/* Outer pulsing mellow golden-amber corona (Warm) */}
        <span
          className="hero-sun-pulse absolute left-1/2 top-1/2 size-[13cqw] rounded-full opacity-0 transition-opacity duration-1000 warm:opacity-100"
          style={{
            background:
              'radial-gradient(circle, rgba(245,204,132,0.48) 0%, rgba(226,158,86,0.22) 42%, rgba(214,132,74,0.07) 68%, transparent 80%)',
          }}
        />
        {/* Slowly rotating delicate storybook sunrays */}
        <svg
          className="hero-sun-rays absolute left-1/2 top-1/2 size-[10.8cqw] text-[#ffe48c]/75 transition-colors duration-1000 warm:text-[#e6ad62]/55"
          viewBox="0 0 120 120"
          fill="currentColor"
        >
          {SUN_RAY_ANGLES.map((angle, index) => (
            <polygon
              key={angle}
              points={index % 2 === 0 ? '60,4 63.4,24 56.6,24' : '60,13 62.6,27 57.4,27'}
              opacity={index % 2 === 0 ? '0.82' : '0.52'}
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
        </svg>
        {/* Soft glowing sun disc (morning gold -> soft muted amber crossfade) */}
        <span
          className="absolute left-1/2 top-1/2 size-[5.4cqw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-100 transition-opacity duration-1000 warm:opacity-0"
          style={{
            background:
              'radial-gradient(circle, #fffef4 0%, #fff1b3 48%, #ffd76e 82%, rgba(255,215,110,0) 100%)',
            boxShadow: '0 0 18px rgba(255, 224, 118, 0.72)',
          }}
        />
        <span
          className="absolute left-1/2 top-1/2 size-[5.2cqw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-1000 warm:opacity-100"
          style={{
            background:
              'radial-gradient(circle, #faebd0 0%, #ecc283 48%, #d99552 82%, rgba(217,149,82,0) 100%)',
            boxShadow: '0 0 14px rgba(226, 158, 86, 0.45)',
          }}
        />
      </div>

      {/* Daytime & Warm storybook atmosphere: shifting sunbeams, distant birds, dandelion puffs, clouds, waterfall, water glints */}
      <div className="opacity-100 transition-opacity duration-700 dark:opacity-0">
        {/* Soft diagonal sunbeams whose angle & softness follow the Light (top-left) vs. Warm (top-right) sun */}
        {HERO_SUNBEAMS.map((beam) => (
          <div
            key={beam.id}
            className="absolute origin-top -rotate-[18deg] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] warm:translate-x-[5cqw] warm:rotate-[16deg]"
            style={{
              left: beam.left,
              top: beam.top,
              width: beam.width,
              height: beam.height,
            }}
          >
            <span
              className="hero-sunbeam absolute inset-0 block blur-[6px] opacity-100 transition-opacity duration-1000 warm:opacity-0"
              style={{
                '--hero-dur': beam.dur,
                '--hero-delay': beam.delay,
                background:
                  'linear-gradient(180deg, rgba(255,250,224,0.48) 0%, rgba(255,244,200,0.2) 52%, transparent 100%)',
              }}
            />
            <span
              className="hero-sunbeam absolute inset-0 block blur-[7px] opacity-0 transition-opacity duration-1000 warm:opacity-100"
              style={{
                '--hero-dur': beam.dur,
                '--hero-delay': beam.delay,
                background:
                  'linear-gradient(180deg, rgba(245,204,132,0.28) 0%, rgba(230,166,98,0.12) 55%, transparent 100%)',
              }}
            />
          </div>
        ))}

        {/* Airy dandelion seed puffs drifting calmly across the open sky */}
        {HERO_DANDELIONS.map((puff) => (
          <svg
            key={puff.id}
            className="hero-dandelion absolute text-white/85 drop-shadow-[0_0_3px_rgba(255,250,235,0.65)] warm:text-[#fff4da]/85"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            style={{
              left: puff.left,
              top: puff.top,
              width: puff.size,
              height: puff.size,
              '--hero-dur': puff.dur,
              '--hero-delay': puff.delay,
            }}
          >
            <path d="M12 11V20" />
            <circle cx="12" cy="20.4" r="1.2" fill="currentColor" stroke="none" />
            <path d="M12 11L6.5 6.8M12 11L9 4.8M12 11V3.8M12 11L15 4.8M12 11L17.5 6.8" />
          </svg>
        ))}

        {/* Tiny distant birds gliding slowly across the upper sky */}
        {HERO_DISTANT_BIRDS.map((bird) => (
          <svg
            key={bird.id}
            className="hero-bird absolute text-[#477196]/55 warm:text-[#7a6750]/55"
            viewBox="0 0 24 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              left: bird.left,
              top: bird.top,
              width: bird.size,
              height: `calc(${bird.size} * 0.5)`,
              '--hero-dur': bird.dur,
              '--hero-delay': bird.delay,
            }}
          >
            <path
              className="hero-bird-wings"
              d="M2 8.5 Q7 2.5 12 7.5 Q17 2.5 22 8.5"
              style={{ '--bird-flap': bird.flap }}
            />
          </svg>
        ))}

        {/* Soft drifting sky wisps flanking the headline */}
        <span
          className="hero-cloud-drift absolute rounded-full blur-[2px]"
          style={{
            left: '21%',
            top: '27%',
            width: '15cqw',
            height: '3.2cqw',
            '--hero-dur': '26s',
            '--hero-delay': '-4s',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.22) 55%, transparent 78%)',
          }}
        />
        <span
          className="hero-cloud-drift absolute rounded-full blur-[2px]"
          style={{
            left: '61%',
            top: '32%',
            width: '14cqw',
            height: '2.8cqw',
            '--hero-dur': '31s',
            '--hero-delay': '-15s',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.2) 55%, transparent 78%)',
          }}
        />

        {/* Delicate waterfall flow shimmer & misty base on the left cliff */}
        <div
          className="absolute overflow-hidden rounded-full"
          style={{
            left: '25.5%',
            top: '39.5%',
            width: '3.2%',
            height: '18%',
            transform: 'rotate(-10deg)',
          }}
        >
          <span
            className="hero-waterfall-flow absolute inset-x-[15%] top-0 h-[55%] rounded-full"
            style={{
              '--hero-dur': '2.7s',
              '--hero-delay': '0s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.65) 48%, transparent 100%)',
            }}
          />
          <span
            className="hero-waterfall-flow absolute inset-x-[22%] top-0 h-[48%] rounded-full"
            style={{
              '--hero-dur': '2.7s',
              '--hero-delay': '-1.35s',
              background:
                'linear-gradient(180deg, transparent 0%, rgba(236,249,255,0.58) 50%, transparent 100%)',
            }}
          />
        </div>
        <span
          className="hero-waterfall-mist absolute rounded-full blur-[2px]"
          style={{
            left: '27.8%',
            top: '57.6%',
            width: '7.5cqw',
            height: '3.2cqw',
            '--hero-dur': '4.8s',
            '--hero-delay': '0s',
            background:
              'radial-gradient(ellipse at center, rgba(255,255,255,0.72) 0%, rgba(235,248,255,0.25) 55%, transparent 78%)',
          }}
        />

        {/* Sunlit horizon water glints */}
        {HERO_WATER_SHIMMERS.map((glint) => (
          <span
            key={glint.id}
            className="hero-water-shimmer absolute h-[0.38cqw] rounded-full"
            style={{
              left: glint.left,
              top: glint.top,
              width: glint.width,
              '--hero-dur': glint.dur,
              '--hero-delay': glint.delay,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,251,232,0.82) 50%, transparent 100%)',
            }}
          />
        ))}

        {/* Gentle storybook sparkles rising from the owl, tortoise & rabbit books */}
        {HERO_BOOK_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="hero-book-mote absolute rounded-full bg-[#fff9dc] shadow-[0_0_6px_rgba(255,223,128,0.85)] warm:bg-[#fff3cf]"
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
              '--hero-dur': mote.dur,
              '--hero-delay': mote.delay,
            }}
          />
        ))}
      </div>

      {/* Dark mode atmosphere: moon halo, twinkling stars, rare shooting star, fireflies, moonlight water */}
      <div className="opacity-0 transition-opacity duration-700 dark:opacity-100">
        {/* Soft crescent moon halo */}
        <span
          className="hero-moon-glow absolute rounded-full"
          style={{
            left: '30.2%',
            top: '16.5%',
            width: '13cqw',
            height: '13cqw',
            background:
              'radial-gradient(circle, rgba(255,246,204,0.46) 0%, rgba(226,236,255,0.18) 42%, transparent 74%)',
          }}
        />

        {/* Twinkling stars across the open night sky */}
        {HERO_NIGHT_STARS.map((star) =>
          star.sparkle ? (
            <svg
              key={star.id}
              className="hero-star-twinkle absolute text-[#fff8dc] drop-shadow-[0_0_4px_rgba(255,244,200,0.85)]"
              viewBox="0 0 16 16"
              fill="currentColor"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                '--hero-dur': star.dur,
                '--hero-delay': star.delay,
              }}
            >
              <path d="M8 0.5L9.4 6.6L15.5 8L9.4 9.4L8 15.5L6.6 9.4L0.5 8L6.6 6.6Z" />
            </svg>
          ) : (
            <span
              key={star.id}
              className="hero-star-twinkle absolute rounded-full bg-[#fff6d6] shadow-[0_0_5px_rgba(255,240,190,0.8)]"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                '--hero-dur': star.dur,
                '--hero-delay': star.delay,
              }}
            />
          ),
        )}

        {/* Rare gentle shooting star gliding across the upper sky */}
        <span
          className="hero-shooting-star absolute h-[0.22cqw] w-[7.5cqw] rounded-full"
          style={{
            left: '26%',
            top: '10%',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,244,208,0.42) 55%, rgba(255,253,240,0.95) 100%)',
            boxShadow: '0 0 6px rgba(255, 240, 190, 0.55)',
          }}
        />

        {/* Soft moonlit water reflection */}
        {HERO_WATER_SHIMMERS.slice(0, 3).map((glint) => (
          <span
            key={`night-${glint.id}`}
            className="hero-water-shimmer absolute h-[0.32cqw] rounded-full"
            style={{
              left: glint.left,
              top: glint.top,
              width: glint.width,
              '--hero-dur': glint.dur,
              '--hero-delay': glint.delay,
              background:
                'linear-gradient(90deg, transparent 0%, rgba(215,232,255,0.52) 50%, transparent 100%)',
            }}
          />
        ))}

        {/* Noticeable glowing warm fireflies drifting around the treehouse, foliage, and railing */}
        {HERO_FIREFLIES.map((firefly) => (
          <span
            key={firefly.id}
            className={`${firefly.variant === 'a' ? 'hero-firefly-a' : 'hero-firefly-b'} absolute rounded-full bg-[#fff3ad]`}
            style={{
              left: firefly.left,
              top: firefly.top,
              width: firefly.size,
              height: firefly.size,
              '--hero-dur': firefly.dur,
              '--hero-delay': firefly.delay,
              boxShadow:
                '0 0 10px 3px rgba(255, 214, 92, 0.88), 0 0 22px 7px rgba(242, 174, 58, 0.36)',
            }}
          />
        ))}
      </div>
    </div>
  )
}

export default function HomeHero({ text, onExplore, onWrite }) {
  const headlineLines = text.heroTitle.split('\n')
  const [tapBursts, setTapBursts] = useState([])
  const burstIdRef = useRef(0)
  const burstTimersRef = useRef(new Set())

  useEffect(() => {
    const timers = burstTimersRef.current
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId))
      timers.clear()
    }
  }, [])

  const handleHeroSkyClick = (event) => {
    if (event.target.closest('button, a')) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const x = Math.min(96, Math.max(4, ((event.clientX - rect.left) / rect.width) * 100))
    const y = Math.min(94, Math.max(6, ((event.clientY - rect.top) / rect.height) * 100))
    const id = ++burstIdRef.current

    setTapBursts((prev) => [...prev.slice(-3), { id, x, y }])
    const timerId = window.setTimeout(() => {
      burstTimersRef.current.delete(timerId)
      setTapBursts((prev) => prev.filter((burst) => burst.id !== id))
    }, 920)
    burstTimersRef.current.add(timerId)
  }

  const trustItems = [
    {
      id: 'offline',
      label: text.heroTrustOffline,
      Icon: CheckCircleIcon,
      badgeClasses: 'bg-[#e1f5ee] text-[#1b7a61] warm:bg-[#C6D8B9] warm:text-[#2f5233] dark:bg-[#26382E] dark:text-[#9AD9B0]',
    },
    {
      id: 'safe',
      label: text.heroTrustSafe,
      Icon: SparklesIcon,
      badgeClasses: 'bg-[#fff3d1] text-[#a36808] warm:bg-[#E7D5B4] warm:text-[#7c5318] dark:bg-[#3A2E1B] dark:text-[#F5CF74]',
    },
    {
      id: 'bilingual',
      label: text.heroTrustBilingual,
      Icon: BookOpenIcon,
      badgeClasses: 'bg-[#e3f0ff] text-[#2856ad] warm:bg-[#DFCA9E] warm:text-[#4c3a25] dark:bg-[#332A23] dark:text-[#E9D1B0]',
    },
    {
      id: 'audio',
      label: text.heroTrustAudio,
      Icon: HeadphonesIcon,
      badgeClasses: 'bg-[#ffe8e2] text-[#b44933] warm:bg-[#E6CEBB] warm:text-[#86412b] dark:bg-[#3D2621] dark:text-[#F0A48E]',
    },
  ]

  return (
    <section className="relative z-[2] isolate" aria-labelledby="home-hero-title">
      {/* Full-bleed natural 1376x768 artwork container with container-query scaling so mobile, iPad, and desktop share the exact same overlaid layout */}
      <div
        className="@container relative w-full overflow-hidden bg-[#a9daf7] transition-colors duration-700 ease-in-out warm:bg-[#d6bf93] dark:bg-[#171513]"
        onClick={handleHeroSkyClick}
      >
        <img
          className="pointer-events-none block h-auto w-full select-none warm:brightness-[0.94]"
          src="/home/hero-day.webp"
          width={1376}
          height={768}
          alt=""
          aria-hidden="true"
        />
        <img
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700 ease-in-out select-none dark:opacity-100 dark:sepia-[0.22] dark:brightness-[0.86]"
          src="/home/hero-night.webp"
          width={1376}
          height={768}
          alt=""
          aria-hidden="true"
        />
        {/* Warm golden-hour glow in Warm mode so the sky pairs seamlessly with parchment bands */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#e7d5b4]/22 via-transparent to-[#e7d5b4]/35 opacity-0 transition-opacity duration-700 warm:opacity-100 dark:opacity-0"
          aria-hidden="true"
        />
        {/* Warm charcoal veil in Dark mode so the night hero blends softly into Warm Charcoal */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#171513]/35 via-[#171513]/15 to-[#171513]/55 opacity-0 transition-opacity duration-700 dark:opacity-100"
          aria-hidden="true"
        />
        {/* Calm storybook atmosphere (lantern glow, falling leaves, birds, sunbeams, island mist, waterfall, water shimmer, night stars & fireflies) */}
        <HeroAtmosphere />
        {/* Soft radial center-sky cushion behind overlaid text for crisp English & Burmese legibility at every screen size */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[76%] bg-[radial-gradient(ellipse_56%_72%_at_50%_44%,rgba(240,250,255,0.84),rgba(240,250,255,0.44)_54%,transparent_80%)] warm:bg-[radial-gradient(ellipse_56%_72%_at_50%_44%,rgba(242,230,206,0.9),rgba(231,213,180,0.48)_54%,transparent_80%)] dark:bg-[radial-gradient(ellipse_58%_72%_at_50%_44%,rgba(23,21,19,0.78),rgba(23,21,19,0.38)_56%,transparent_82%)]"
          aria-hidden="true"
        />

        {/* Interactive tap-the-sky sparkle/star bursts */}
        {tapBursts.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden select-none" aria-hidden="true">
            {tapBursts.map((burst) => (
              <div
                key={burst.id}
                className="absolute"
                style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
              >
                {TAP_BURST_PARTICLES.map((particle) =>
                  particle.star ? (
                    <svg
                      key={particle.id}
                      className="hero-tap-sparkle absolute text-[#ffda68] drop-shadow-[0_0_5px_rgba(255,214,102,0.85)] warm:text-[#f7b854] dark:text-[#fff6d2] dark:drop-shadow-[0_0_6px_rgba(255,232,158,0.9)]"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      style={{
                        width: particle.size,
                        height: particle.size,
                        '--tx': particle.tx,
                        '--ty': particle.ty,
                        animationDelay: particle.delay,
                      }}
                    >
                      <path d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5Z" />
                    </svg>
                  ) : (
                    <span
                      key={particle.id}
                      className="hero-tap-sparkle absolute rounded-full bg-[#fff3ba] shadow-[0_0_6px_rgba(255,212,102,0.85)] warm:bg-[#ffd584] dark:bg-[#ffe8a3]"
                      style={{
                        width: particle.size,
                        height: particle.size,
                        '--tx': particle.tx,
                        '--ty': particle.ty,
                        animationDelay: particle.delay,
                      }}
                    />
                  ),
                )}
              </div>
            ))}
          </div>
        )}

        {/* Headline, subtitle, and buttons centered nicely in the open sky above the three children across phone, iPad, and desktop */}
        <div className="absolute inset-x-0 top-[31%] z-[2] mx-auto w-[70%] max-w-[660px] -translate-y-1/2 text-center tablet:top-[32.5%] wide:top-[34%]">
          <h1
            className="m-0 font-story text-[clamp(13px,3.4cqw,52px)] font-bold leading-[1.12] tracking-[-0.025em] my:text-[clamp(12px,2.95cqw,42px)] my:leading-[1.52] my:tracking-normal [text-shadow:0_2px_14px_rgba(255,255,255,0.88)] warm:[text-shadow:0_2px_14px_rgba(242,230,206,0.9)] dark:[text-shadow:0_3px_18px_rgba(12,10,8,0.9)]"
            id="home-hero-title"
          >
            {headlineLines.map((line, index) => (
              <span
                className={`block ${index === 0 ? 'text-[#1b3c70] warm:text-[#3E3226] dark:text-[#F7EFE2]' : 'mt-[0.06em] text-[#177468] warm:text-[#2a6b55] dark:text-[#EAB952]'}`}
                key={`${line}-${index}`}
              >
                {line}
              </span>
            ))}
          </h1>

          <p className="mx-auto mt-[clamp(3px,0.95cqw,14px)] mb-0 max-w-[92%] text-[clamp(8.5px,1.45cqw,16px)] font-bold leading-[1.35] text-[#25446d] my:mt-[clamp(4px,1.1cqw,16px)] my:leading-[1.65] [text-shadow:0_1px_8px_rgba(255,255,255,0.9)] warm:text-[#4e3e2f] warm:[text-shadow:0_1px_8px_rgba(242,230,206,0.92)] dark:text-[#E5DAC9] dark:[text-shadow:0_2px_10px_rgba(12,10,8,0.88)] tablet:leading-relaxed">
            {text.heroText}
          </p>

          <div className="mt-[clamp(6px,1.5cqw,22px)] flex flex-nowrap items-center justify-center gap-[clamp(6px,1.1cqw,14px)]">
            <button
              className="inline-flex min-h-[clamp(24px,3.5cqw,48px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.6cqw,8px)] whitespace-nowrap rounded-full border-0 bg-[#f9cb49] px-[clamp(10px,1.9cqw,28px)] py-[clamp(4px,0.8cqw,12px)] text-[clamp(9px,1.25cqw,15px)] font-extrabold leading-none text-[#1c355e] shadow-[0_2px_0_#d49b24,0_5px_12px_rgba(26,56,98,0.2)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#ffd55c] hover:shadow-[0_6px_0_#d49b24,0_12px_26px_rgba(26,56,98,0.24)] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus tablet:shadow-[0_4px_0_#d49b24,0_10px_24px_rgba(26,56,98,0.22)] wide:min-w-[184px] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_2px_0_#B3934E,0_5px_12px_rgba(62,50,38,0.18)] warm:hover:bg-[#E3CC90] tablet:warm:shadow-[0_4px_0_#B3934E,0_10px_22px_rgba(62,50,38,0.2)] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22,0_5px_14px_rgba(0,0,0,0.4)] dark:hover:bg-[#F2C666] tablet:dark:shadow-[0_4px_0_#A87B22,0_10px_26px_rgba(0,0,0,0.45)]"
              type="button"
              onClick={onExplore}
            >
              <span>{text.explore}</span>
              <ArrowRightIcon className="size-[clamp(10px,1.25cqw,16px)] shrink-0" />
            </button>

            <button
              className="inline-flex min-h-[clamp(24px,3.5cqw,48px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.6cqw,8px)] whitespace-nowrap rounded-full border border-white/95 bg-white/95 px-[clamp(10px,1.7cqw,24px)] py-[clamp(4px,0.8cqw,12px)] text-[clamp(9px,1.25cqw,15px)] font-extrabold leading-none text-[#1c355e] shadow-[0_2px_0_rgba(28,53,94,0.16),0_4px_10px_rgba(28,53,94,0.12)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_6px_0_rgba(28,53,94,0.18),0_10px_22px_rgba(28,53,94,0.16)] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus tablet:border-2 tablet:shadow-[0_4px_0_rgba(28,53,94,0.16),0_8px_20px_rgba(28,53,94,0.14)] wide:min-w-[168px] warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 warm:text-[#3E3226] warm:shadow-[0_2px_0_rgba(115,98,78,0.2)] warm:hover:bg-[#F2E6CE] tablet:warm:shadow-[0_4px_0_rgba(115,98,78,0.22)] dark:border-[#f5e5c8]/22 dark:bg-[#221F1C]/92 dark:text-[#F3ECE1] dark:shadow-[0_2px_0_rgba(0,0,0,0.4)] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2E2924] tablet:dark:shadow-[0_4px_0_rgba(0,0,0,0.45)]"
              type="button"
              onClick={onWrite}
            >
              <FeatherPenIcon className="size-[clamp(10px,1.25cqw,16px)] shrink-0" />
              <span>{text.createStory}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Trust pill bar sitting cleanly below the hero artwork with no overlap */}
      <div className="relative z-[3] bg-[#e4f6fb] px-5 pt-5 pb-2 transition-colors duration-500 warm:bg-[#E7D5B4] dark:bg-[#1D1A17] max-tablet:px-4 max-tablet:pt-4 max-compact:px-3 max-compact:pt-3">
        <div className="mx-auto max-w-[960px]">
          <ul className="m-0 grid list-none grid-cols-4 items-center gap-2 rounded-full border border-[#deebf7] bg-white px-5 py-3 shadow-[0_12px_28px_rgba(24,52,92,0.12)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_10px_24px_rgba(115,98,78,0.16)] dark:border-[#f5e5c8]/14 dark:bg-[#221F1C] dark:shadow-[0_12px_28px_rgba(0,0,0,0.44)] max-tablet:gap-1.5 max-tablet:px-3.5 max-tablet:py-2.5 max-compact:grid-cols-2 max-compact:gap-2 max-compact:rounded-[20px] max-compact:px-3 max-compact:py-2.5">
            {trustItems.map(({ id, label, Icon, badgeClasses }) => (
              <li className="flex min-w-0 items-center justify-center gap-2 max-tablet:gap-1.5 max-compact:justify-start" key={id}>
                <span className={`grid size-8 shrink-0 place-items-center rounded-full max-tablet:size-6 ${badgeClasses}`} aria-hidden="true">
                  <Icon className="size-4 max-tablet:size-3.5" />
                </span>
                <span className="truncate text-[13px] font-extrabold text-[#1f3963] warm:text-[#3E3226] dark:text-[#F3ECE1] max-tablet:text-[11px]">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
