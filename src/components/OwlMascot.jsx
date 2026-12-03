export const OWL_MASCOT_POSES = {
  reading: '/mascot/owl-reading.svg',
  writing: '/mascot/owl-writing.svg',
  celebrating: '/mascot/owl-celebrating.svg',
  thinking: '/mascot/owl-thinking.svg',
  searching: '/mascot/owl-searching.svg',
  pointing: '/mascot/owl-pointing.svg',
}

export default function OwlMascot({
  pose = 'reading',
  className = 'size-24',
  alt = '',
  loading = 'lazy',
  animate = true,
}) {
  const src = OWL_MASCOT_POSES[pose] || OWL_MASCOT_POSES.reading
  const motionClass = animate ? (pose === 'celebrating' ? 'owl-celebrate' : 'owl-float') : ''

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
