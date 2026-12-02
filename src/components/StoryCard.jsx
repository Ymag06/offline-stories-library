import { getStoryCategory } from '../data/stories.js'
import { getStoryDescription, getStoryTitle } from '../lib/storyContent.js'
import AudioAvailabilityBadge from './AudioAvailabilityBadge.jsx'
import { ArrowRightIcon } from './Icons.jsx'
import { getStoryArtClass } from './storyArtClasses.js'

export default function StoryCard({ story, language, text, onChoose, className = '' }) {
  const category = getStoryCategory(story.category)
  const title = getStoryTitle(story, language)
  const description = getStoryDescription(story, language)
  const canRead = story.canRead !== false && typeof onChoose === 'function'

  return (
    <article
      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-[12px] border-[4px] border-white bg-card shadow-[0_9px_20px_rgba(41,56,81,0.16)] warm:border-2 warm:border-[#D9BC83] warm:bg-[#FFF8E9] warm:shadow-[0_8px_20px_rgba(133,116,95,0.14)] dark:border-line ${canRead ? 'cursor-pointer transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(44,57,47,0.18)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus active:scale-[0.99]' : ''} ${className}`}
      role={canRead ? 'button' : undefined}
      tabIndex={canRead ? 0 : undefined}
      aria-label={canRead ? `${text.openStory}: ${title}` : undefined}
      onClick={canRead ? () => onChoose(story) : undefined}
      onKeyDown={canRead ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onChoose(story)
        }
      } : undefined}
    >
      <div className={`group/cover relative grid aspect-[2/3] w-full shrink-0 place-items-center overflow-hidden ${getStoryArtClass(story.art)}`}>
        {story.coverImage ? (
          <img className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover/cover:scale-[1.03]" src={story.coverImage} alt="" />
        ) : (
          <>
            <span className="absolute -right-8 -top-10 size-40 rounded-full border-[18px] border-white/15" aria-hidden="true" />
            <span className="absolute -bottom-16 -left-7 size-48 rounded-full border-[22px] border-white/15" aria-hidden="true" />
            <span className="relative z-[1] grid size-28 place-items-center rounded-[34px] border-[5px] border-white/80 bg-white/55 text-[68px] shadow-[0_18px_28px_rgba(47,72,57,0.16)] backdrop-blur-[2px] transition-transform duration-300 group-hover/cover:-translate-y-1 group-hover/cover:rotate-3 max-compact:size-20 max-compact:rounded-[26px] max-compact:text-[48px]" aria-hidden="true">{story.icon}</span>
          </>
        )}
        {category && <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-extrabold text-[#355744] warm:bg-[#D4E4C8] warm:text-[#3E3226] max-compact:left-2 max-compact:top-2 max-compact:px-2 max-compact:text-[10px]">{category.label[language]}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4 max-compact:p-3">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          {story.minutes && <span className="rounded-full bg-[#edf3e9] px-2.5 py-1 text-[11px] font-bold text-[#466a50] warm:bg-[#F5E6C8] warm:text-[#85745F] dark:bg-[#2c4032] dark:text-[#c6e4c9]">{story.minutes} {text.readTime}</span>}
          <AudioAvailabilityBadge story={story} language={language} text={text} />
        </div>
        <h3 className="mt-2.5 mb-1.5 min-h-[46px] font-story text-[18px] font-bold leading-[1.25] text-[#263755] warm:text-[#3E3226] dark:text-green-dark max-compact:min-h-[38px] max-compact:text-[15px]">{title}</h3>
        {description && <p className="m-0 mb-3.5 line-clamp-3 min-h-[42px] text-[13px] leading-[1.55] text-[#64746b] warm:text-[#85745F] dark:text-[#b8c5bd] max-compact:mb-2.5 max-compact:min-h-0 max-compact:text-[12px]">{description}</p>}
        {canRead && (
          <span className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-[#eaf1e6] px-3 py-2.5 text-[13px] font-extrabold text-[#285442] shadow-[0_3px_0_rgba(40,84,66,0.14)] transition-[transform,background,box-shadow] group-hover:-translate-y-px group-hover:bg-[#dce9d9] group-hover:shadow-[0_4px_0_rgba(40,84,66,0.16)] group-active:translate-y-px group-active:shadow-none warm:bg-[#E8D39A] warm:text-[#3E3226] warm:shadow-[0_3px_0_#C7AA63] warm:group-hover:bg-[#DFC684] dark:bg-[#304638] dark:text-[#e0f0e1] dark:group-hover:bg-[#3a5544] max-compact:min-h-10 max-compact:text-xs">
            {text.openStory}<ArrowRightIcon className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        )}
      </div>
    </article>
  )
}
