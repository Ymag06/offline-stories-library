import { ClockBookIcon, HeadphonesIcon } from './Icons.jsx'

export default function AudioAvailabilityBadge({ story, language, text }) {
  if (story.userCreated) return null
  const audioLanguage = story.contentLanguage || language
  const available = story.audioEnabled !== false && Boolean(story.audioFiles?.[audioLanguage])
  const label = available ? text.audioAvailable : text.audioUnavailable
  const stateClasses = available
    ? 'border-[rgba(69,140,91,0.24)] bg-[#eaf6ec] text-[#356c43] dark:border-[rgba(131,196,154,0.32)] dark:bg-[#253c2c] dark:text-[#c5ebce]'
    : 'border-[#e3c375] bg-[#fef5db] text-[#7b5714] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#5B4631] dark:border-[#EAB952]/40 dark:bg-[#332A1C] dark:text-[#F6D78F]'

  return (
    <span className={`inline-flex w-fit max-w-full items-center gap-[5px] rounded-full border px-2 py-1 text-[10px] font-[750] leading-none max-compact:gap-1 max-compact:px-1.5 max-compact:py-0.5 max-compact:text-[9px] ${stateClasses}`} aria-label={label} title={label}>
      {available ? <HeadphonesIcon className="size-3.5 shrink-0 max-compact:size-3" /> : <ClockBookIcon className="size-3.5 shrink-0 max-compact:size-3" />}
      <span className="truncate">{label}</span>
    </span>
  )
}
