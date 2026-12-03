export const FOX_MASCOT_POSES = {
  reading: '/mascot/fox-reading.svg',
  writing: '/mascot/fox-writing.svg',
  celebrating: '/mascot/fox-celebrating.svg',
  thinking: '/mascot/fox-thinking.svg',
  searching: '/mascot/fox-searching.svg',
  pointing: '/mascot/fox-pointing.svg',
  curious: '/mascot/fox-curious.svg',
  encouraging: '/mascot/fox-encouraging.svg',
  gardening: '/mascot/fox-gardening.svg',
}

export default function FoxMascot({
  pose = 'reading',
  className = 'size-24',
  alt = '',
  loading = 'lazy',
  animate = true,
}) {
  const src = FOX_MASCOT_POSES[pose] || FOX_MASCOT_POSES.reading
  const motionClass = animate ? (pose === 'celebrating' ? 'fox-celebrate' : 'fox-float') : ''

  return (
    <img
      className={`block shrink-0 select-none object-contain drop-shadow-[0_10px_18px_rgba(36,48,68,0.14)] transition-transform duration-200 hover:scale-[1.04] hover:-rotate-2 dark:drop-shadow-[0_10px_20px_rgba(0,0,0,0.42)] ${motionClass} ${className}`}
      src={src}
      alt={alt}
      aria-hidden={alt ? undefined : 'true'}
      loading={loading}
      decoding="async"
    />
  )
}
