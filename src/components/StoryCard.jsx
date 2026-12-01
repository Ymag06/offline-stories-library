import { getStoryCategory } from '../data/stories.js'
import { getStoryDescription, getStoryTitle } from '../lib/storyContent.js'
import AudioAvailabilityBadge from './AudioAvailabilityBadge.jsx'
import { getStoryArtClass } from './storyArtClasses.js'

export default function StoryCard({ story, language, text, onChoose, className = '' }) {
  const category = getStoryCategory(story.category)
  const title = getStoryTitle(story, language)
  const description = getStoryDescription(story, language)

  return (
    <article
      className={`group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-[8px] border-[5px] border-white bg-card shadow-[0_9px_20px_rgba(41,56,81,0.16)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(44,57,47,0.18)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus active:scale-[0.99] dark:border-line ${className}`}
      role="button"
      tabIndex={0}
      aria-label={`${text.openStory}: ${title}`}
      onClick={() => onChoose(story)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onChoose(story)
        }
      }}
    >
      <div
        className={`group/cover relative grid h-[210px] w-full shrink-0 place-items-center overflow-hidden max-compact:h-[180px] ${getStoryArtClass(story.art)}`}
      >
        {story.coverImage ? (
          <img className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover/cover:scale-[1.03]" src={story.coverImage} alt="" />
        ) : (
          <>
            <span className="absolute -right-8 -top-10 size-40 rounded-full border-[18px] border-white/15" aria-hidden="true" />
            <span className="absolute -bottom-16 -left-7 size-48 rounded-full border-[22px] border-white/15" aria-hidden="true" />
            <span className="relative z-[1] grid size-32 place-items-center rounded-[38px] border-[5px] border-white/80 bg-white/55 text-[76px] shadow-[0_18px_28px_rgba(47,72,57,0.16)] backdrop-blur-[2px] transition-transform duration-300 group-hover/cover:-translate-y-1 group-hover/cover:rotate-3 max-compact:size-28 max-compact:text-[68px]" aria-hidden="true">{story.icon}</span>
          </>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-extrabold text-[#355744]">{category?.label[language]}</span>
      </div>
      <div className="flex flex-1 flex-col p-5 max-compact:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#edf3e9] px-3 py-1 text-xs font-bold text-[#466a50] dark:bg-[#2c4032] dark:text-[#c6e4c9]">{story.minutes} {text.readTime}</span>
          <AudioAvailabilityBadge story={story} language={language} text={text} />
        </div>
        <h3 className="mt-3 mb-1.5 min-h-[55px] font-story text-[22px] font-bold leading-[1.25] text-[#263755] dark:text-green-dark">{title}</h3>
        <p className="m-0 mb-4 min-h-[48px] text-[14px] leading-[1.65] text-[#64746b] dark:text-[#b8c5bd] max-compact:min-h-0">{description}</p>
        <span className="mt-auto inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#eaf1e6] px-4 py-3 text-sm font-extrabold text-[#285442] transition-colors group-hover:bg-[#dce9d9] dark:bg-[#304638] dark:text-[#e0f0e1] dark:group-hover:bg-[#3a5544]">
          {text.openStory}<span aria-hidden="true">→</span>
        </span>
      </div>
    </article>
  )
}

