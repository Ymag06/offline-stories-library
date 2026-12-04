import { getStoryPages, getStoryTitle } from '../lib/storyContent.js'
import AudioAvailabilityBadge from './AudioAvailabilityBadge.jsx'
import { ArrowRightIcon } from './Icons.jsx'
import { getStoryArtClass } from './storyArtClasses.js'

export default function ReadingProgressCard({ story, record, language, text, onContinue }) {
  const title = getStoryTitle(story, language)
  const storyLanguage = story.userCreated ? (story.language || language) : language
  const fallbackPages = getStoryPages(story, storyLanguage).length || 1
  const safeLastPosition = Number.isFinite(Number(record.lastPosition))
    ? Math.max(0, Math.floor(Number(record.lastPosition)))
    : 0
  const savedTotalPages = Number.isFinite(Number(record.totalPages)) && Number(record.totalPages) >= 1
    ? Math.floor(Number(record.totalPages))
    : fallbackPages
  const totalPages = Math.max(1, savedTotalPages, safeLastPosition + 1)
  const isCompleted = Boolean(record.completed)
  const displayedPage = isCompleted ? totalPages : Math.min(safeLastPosition + 1, totalPages)
  const percent = isCompleted
    ? 100
    : Math.min(100, Math.round((displayedPage / totalPages) * 100))
  const lastOpened = new Intl.DateTimeFormat(language === 'my' ? 'my-MM' : 'en-US', { dateStyle: 'medium' })
    .format(new Date(record.lastOpenedAt))
  const cardLayout = 'grid-cols-[140px_1fr] max-compact:grid-cols-[104px_1fr]'

  return (
    <article
      className={`group grid ${cardLayout} cursor-pointer items-center gap-[17px] rounded-[19px] border border-[rgba(28,48,43,0.08)] bg-card p-[13px] transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-[#315fce]/30 hover:shadow-[0_10px_24px_rgba(36,61,120,0.1)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus active:scale-[0.99] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:hover:border-[#B3934E] max-compact:gap-[12px] max-compact:p-[10px] dark:border-line dark:hover:border-[#EAB952]/45`}
      role="button"
      tabIndex={0}
      aria-label={`${text.continueReading}: ${title}`}
      onClick={() => onContinue(story)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onContinue(story)
        }
      }}
    >
      <div
        className={`relative grid aspect-[4/3] w-full shrink-0 place-items-center overflow-hidden rounded-[12px] border-2 border-white text-[36px] shadow-[0_4px_12px_rgba(36,61,120,0.14)] max-compact:rounded-[10px] max-compact:text-[28px] dark:border-line ${story.coverImage ? '' : getStoryArtClass(story.art)}`}
        aria-hidden="true"
      >
        {story.coverImage ? (
          <img className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" src={story.coverImage} alt="" />
        ) : (
          <span>{story.icon}</span>
        )}
      </div>
      <div className="min-w-0 self-center">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#59806b] warm:text-[#6B4E24] dark:text-[#EAB952]">{isCompleted ? text.completed : `${percent}% ${text.read}`}</span>
            <h2 className="mt-[4px] mb-[8px] truncate font-story text-[19px] font-semibold leading-[1.3] text-green-dark my:py-0.5 my:leading-[1.55] max-compact:text-base">{title}</h2>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-lg bg-[#f0f2ec] px-2 py-[5px] text-[10px] font-bold text-[#718078] warm:bg-[#E7D5B4] warm:text-[#73624E] dark:bg-[#2E2924] dark:text-[#D9CEBE]">{displayedPage}/{totalPages}</span>
        </div>
        <div className="h-[5px] overflow-hidden rounded-full bg-[#e8ece3] warm:bg-[#DFCA9E] dark:bg-[#342F29]" role="progressbar" aria-label={text.progressTitle} aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}>
          <span className="block h-full rounded-[inherit] bg-[#75a783] transition-[width] duration-200 warm:bg-[#B3934E] dark:bg-[#EAB952]" style={{ width: `${percent}%` }} />
        </div>
        {!story.userCreated && (
          <div className="mt-[8px] mb-px">
            <AudioAvailabilityBadge story={story} language={language} text={text} />
          </div>
        )}
        <div className="mt-2 flex items-center justify-between gap-2">
          <small className="min-w-0 truncate text-[clamp(10px,1.5vw,11px)] text-[#89958e] warm:text-[#73624E] dark:text-[#B9AEA0]">{text.lastOpened}: {lastOpened}</small>
          <span className="pointer-events-none inline-flex min-h-[clamp(30px,4.6vw,36px)] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#e8efff] px-[clamp(9px,1.8vw,14px)] py-1 text-[clamp(11px,1.6vw,12px)] font-extrabold leading-none text-[#274fb3] shadow-[0_2px_0_rgba(49,95,206,0.14)] transition-[transform,background,color] duration-150 group-hover:bg-[#315fce] group-hover:text-white warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_2px_0_#B3934E] warm:group-hover:bg-[#D1B46D] warm:group-hover:text-[#2B2623] dark:bg-[#352D20] dark:text-[#F5D284] dark:group-hover:bg-[#EAB952] dark:group-hover:text-[#1D1710]">
            {text.continueReading}<ArrowRightIcon className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  )
}
