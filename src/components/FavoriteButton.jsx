import { useState } from 'react'
import { HeartIcon } from './Icons.jsx'

export default function FavoriteButton({
  isFavorite = false,
  title = '',
  text,
  onToggle,
  className = '',
}) {
  const [popping, setPopping] = useState(false)
  const ariaLabel = (isFavorite ? text.removeFromFavorites : text.addToFavorites).replace('{title}', title)
  const tooltip = isFavorite ? text.removeFavoriteShort : text.addFavoriteShort

  const sizeClasses = /\bsize-/.test(className) ? '' : 'size-9 max-compact:size-8'

  return (
    <button
      className={`grid ${sizeClasses ? `${sizeClasses} ` : ''}cursor-pointer place-items-center rounded-full border border-white/80 bg-white/90 shadow-[0_3px_10px_rgba(30,45,70,0.16)] backdrop-blur-[2px] transition-[transform,color,background,border-color] duration-150 hover:scale-110 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus warm:border-[#C6A76E]/75 warm:bg-[#F2E6CE]/92 dark:border-[#f5e5c8]/18 dark:bg-[#1B1815]/88 ${
        isFavorite
          ? 'text-[#e11d48] warm:text-[#d92638] dark:text-[#fb7185]'
          : 'text-[#5b6b82] hover:text-[#e11d48] warm:text-[#6f5d49] warm:hover:text-[#d92638] dark:text-[#CFC5B7] dark:hover:text-[#fb7185]'
      }${className ? ` ${className}` : ''}`}
      type="button"
      aria-pressed={isFavorite}
      aria-label={ariaLabel}
      title={tooltip}
      onClick={(event) => {
        event.stopPropagation()
        if (!isFavorite) setPopping(true)
        onToggle?.()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.stopPropagation()
        }
      }}
    >
      <span
        className={`grid size-[52%] min-h-3.5 min-w-3.5 max-h-[18px] max-w-[18px] place-items-center ${popping ? 'heart-pop' : ''}`}
        onAnimationEnd={() => setPopping(false)}
      >
        <HeartIcon className="size-full" filled={isFavorite} />
      </span>
    </button>
  )
}
