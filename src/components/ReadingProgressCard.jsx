import { getStoryTitle } from '../lib/storyContent.js'
import AudioAvailabilityBadge from './AudioAvailabilityBadge.jsx'
import { ArrowRightIcon } from './Icons.jsx'
import { getStoryArtClass } from './storyArtClasses.js'

export default function ReadingProgressCard({ story, record, language, text, onContinue }) {
  const title = getStoryTitle(story, language)
  const totalPages = Math.max(1, record.totalPages || 1)
  const isCompleted = Boolean(record.completed && record.lastPosition >= totalPages - 1)
  const displayedPage = isCompleted ? totalPages : Math.min(record.lastPosition + 1, totalPages)
  const percent = isCompleted
    ? 100
    : Math.min(100, Math.round(((record.lastPosition + 1) / totalPages) * 100))
  const lastOpened = new Intl.DateTimeFormat(language === 'my' ? 'my-MM' : 'en-US', { dateStyle: 'medium' })
    .format(new Date(record.lastOpenedAt))
  const cardLayout = 'grid-cols-[84px_1fr] max-compact:grid-cols-[68px_1fr]'

  return (
    <article
      className={`group grid ${cardLayout} cursor-pointer items-center gap-[17px] rounded-[19px] border border-[rgba(28,48,43,0.08)] bg-card p-[13px] transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-[#315fce]/30 hover:shadow-[0_10px_24px_rgba(36,61,120,0.1)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus active:scale-[0.99] warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:hover:border-[#C7AA63] max-compact:gap-[12px] max-compact:p-[10px] dark:border-line dark:hover:border-[#83a9ff]/40`}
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
        className={`relative grid aspect-[2/3] w-full shrink-0 place-items-center overflow-hidden rounded-[10px] border-2 border-white text-[36px] shadow-[0_4px_12px_rgba(36,61,120,0.14)] max-compact:text-[28px] dark:border-line ${story.coverImage ? '' : getStoryArtClass(story.art)}`}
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
            <span className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#59806b] dark:text-[#a3d1ad]">{isCompleted ? text.completed : `${percent}% ${text.read}`}</span>
            <h2 className="mt-[4px] mb-[8px] truncate font-story text-[19px] font-semibold leading-[1.3] text-green-dark max-compact:text-base">{title}</h2>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-lg bg-[#f0f2ec] px-2 py-[5px] text-[10px] font-bold text-[#718078] warm:bg-[#F5E6C8] warm:text-[#85745F] dark:bg-[#2b3831] dark:text-[#d1ddd4]">{displayedPage}/{totalPages}</span>
        </div>
        <div className="h-[5px] overflow-hidden rounded-full bg-[#e8ece3] warm:bg-[#F0DFAE] dark:bg-[#344139]" role="progressbar" aria-label={text.progressTitle} aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}>
          <span className="block h-full rounded-[inherit] bg-[#75a783] transition-[width] duration-200 warm:bg-[#E8D39A]" style={{ width: `${percent}%` }} />
        </div>
        <div className="mt-[8px] mb-px"><AudioAvailabilityBadge story={story} language={story.userCreated ? (story.language || language) : language} text={text} /></div>
        <div className="mt-2 flex items-center justify-between gap-3 max-compact:items-start max-compact:flex-col max-compact:gap-0.5">
          <small className="text-[10px] text-[#89958e] warm:text-[#85745F] dark:text-[#b1beb6]">{text.lastOpened}: {lastOpened}</small>
          <span className="pointer-events-none inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-[#e8efff] px-3.5 py-1.5 text-xs font-extrabold leading-none text-[#274fb3] shadow-[0_2px_0_rgba(49,95,206,0.14)] transition-[transform,background,color] duration-150 group-hover:bg-[#315fce] group-hover:text-white warm:bg-[#E8D39A] warm:text-[#3E3226] warm:shadow-[0_2px_0_#C7AA63] warm:group-hover:bg-[#DFC684] warm:group-hover:text-[#2B2623] dark:bg-[#2a3b61] dark:text-[#dce6ff] dark:group-hover:bg-[#416fda] dark:group-hover:text-white">
            {text.continueReading}<ArrowRightIcon className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  )
}
