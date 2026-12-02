import { HeadphonesIcon, VolumeOffIcon } from './Icons.jsx'

export default function AudioAvailabilityBadge({ story, language, text }) {
  const available = story.audioEnabled !== false && Boolean(story.audioFiles?.[language])
  const label = available ? text.audioAvailable : text.audioUnavailable
  const stateClasses = available
    ? 'border-[rgba(69,140,91,0.24)] bg-[#eaf6ec] text-[#356c43] dark:border-[rgba(131,196,154,0.32)] dark:bg-[#253c2c] dark:text-[#c5ebce]'
    : 'border-[rgba(211,87,71,0.24)] bg-[#fff0ed] text-[#9e3934] dark:border-[rgba(255,151,145,0.45)] dark:bg-[#492b2b] dark:text-[#ffd0cc]'

  return (
    <span className={`inline-flex w-fit max-w-full items-center gap-[5px] rounded-full border px-2 py-1 text-[10px] font-[750] leading-none max-compact:gap-1 max-compact:px-1.5 max-compact:py-0.5 max-compact:text-[9px] ${stateClasses}`} aria-label={label} title={label}>
      {available ? <HeadphonesIcon className="size-3.5 shrink-0 max-compact:size-3" /> : <VolumeOffIcon className="size-3.5 shrink-0 max-compact:size-3" />}
      <span className="truncate">{label}</span>
    </span>
  )
}
