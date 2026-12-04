import { getStoryCategory } from '../data/stories.js'
import { getStoryDescription, getStoryTitle } from '../lib/storyContent.js'
import AudioAvailabilityBadge from './AudioAvailabilityBadge.jsx'
import FavoriteButton from './FavoriteButton.jsx'
import { ArrowRightIcon, SparklesIcon } from './Icons.jsx'
import { getStoryArtClass } from './storyArtClasses.js'

export default function StoryCard({
  story,
  language,
  text,
  onChoose,
  isFavorite = false,
  onToggleFavorite,
  className = '',
}) {
  const category = getStoryCategory(story.category)
  const title = getStoryTitle(story, language)
  const description = getStoryDescription(story, language)
  const isComingSoon = story.canRead === false
  const canRead = !isComingSoon && typeof onChoose === 'function'
  const badgeLabel = category?.label[language] || (story.userCreated ? text.writtenByYou : '')

  return (
    <article
      className={`@container group flex h-full min-w-0 flex-col overflow-hidden rounded-[12px] border-[4px] border-white bg-card shadow-[0_9px_20px_rgba(41,56,81,0.16)] warm:border-2 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_8px_20px_rgba(115,98,78,0.14)] dark:border-2 dark:border-line dark:shadow-[0_10px_24px_rgba(0,0,0,0.34)] max-compact:border-2 ${canRead ? 'cursor-pointer transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(44,57,47,0.18)] warm:hover:shadow-[0_14px_28px_rgba(115,98,78,0.2)] dark:hover:shadow-[0_14px_28px_rgba(0,0,0,0.44)] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus active:scale-[0.99]' : ''} ${className}`}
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
      <div className={`group/cover relative grid aspect-[4/3] w-full shrink-0 place-items-center overflow-hidden ${getStoryArtClass(story.art)}`}>
        {story.coverImage ? (
          <img className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover/cover:scale-[1.03]" src={story.coverImage} alt="" />
        ) : (
          <>
            <span className="absolute -right-8 -top-10 size-40 rounded-full border-[18px] border-white/15" aria-hidden="true" />
            <span className="absolute -bottom-16 -left-7 size-48 rounded-full border-[22px] border-white/15" aria-hidden="true" />
            <span className="relative z-[1] grid size-[clamp(56px,34cqw,96px)] place-items-center rounded-[clamp(16px,10cqw,28px)] border-[4px] border-white/80 bg-white/55 text-[clamp(32px,20cqw,56px)] shadow-[0_18px_28px_rgba(47,72,57,0.16)] backdrop-blur-[2px] transition-transform duration-300 group-hover/cover:-translate-y-1 group-hover/cover:rotate-3" aria-hidden="true">{story.icon}</span>
          </>
        )}
        {badgeLabel && (
          <span className="absolute left-[clamp(6px,3.8cqw,12px)] top-[clamp(6px,3.8cqw,12px)] max-w-[calc(100%-clamp(44px,22cqw,64px))] truncate rounded-full bg-white/90 px-[clamp(7px,3.6cqw,10px)] py-[clamp(2px,1.4cqw,4px)] text-[clamp(9px,4.2cqw,11px)] font-extrabold text-[#355744] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#1B1815]/90 dark:text-[#F5D284]">
            {badgeLabel}
          </span>
        )}
        {typeof onToggleFavorite === 'function' && (
          <FavoriteButton
            className="absolute right-[clamp(6px,3.4cqw,10px)] top-[clamp(6px,3.4cqw,10px)] z-[2] size-[clamp(28px,14cqw,36px)]"
            isFavorite={isFavorite}
            title={title}
            text={text}
            onToggle={() => onToggleFavorite(story.id)}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-[clamp(9px,6cqw,16px)]">
        <div className="flex flex-wrap items-center justify-between gap-[clamp(4px,2.2cqw,6px)]">
          {story.minutes && <span className="rounded-full bg-[#edf3e9] px-[clamp(6px,3.4cqw,10px)] py-[clamp(2px,1.4cqw,4px)] text-[clamp(9px,4.2cqw,11px)] font-bold text-[#466a50] warm:bg-[#E7D5B4] warm:text-[#73624E] dark:bg-[#2E2924] dark:text-[#D9CEBE]">{story.minutes} {text.readTime}</span>}
          {isComingSoon ? (
            <span
              className="inline-flex w-fit max-w-full items-center gap-[5px] rounded-full border border-[#e3c375] bg-[#fef5db] px-2 py-1 text-[10px] font-[750] leading-none text-[#7b5714] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#5B4631] dark:border-[#EAB952]/40 dark:bg-[#332A1C] dark:text-[#F6D78F] max-compact:gap-1 max-compact:px-1.5 max-compact:py-0.5 max-compact:text-[9px]"
              aria-label={text.comingSoon}
              title={text.comingSoon}
            >
              <SparklesIcon className="size-3.5 shrink-0 max-compact:size-3" />
              <span className="truncate">{text.comingSoon}</span>
            </span>
          ) : (
            <AudioAvailabilityBadge story={story} language={story.language || language} text={text} />
          )}
        </div>
        <h3 className="mt-[clamp(6px,3.6cqw,10px)] mb-[clamp(4px,2cqw,6px)] min-h-[clamp(34px,16cqw,48px)] font-story text-[clamp(14px,7.4cqw,19px)] font-bold leading-[1.24] text-[#263755] my:mb-2 my:leading-[1.55] warm:text-[#3E3226] dark:text-green-dark">{title}</h3>
        {description && <p className="m-0 mb-[clamp(8px,5cqw,14px)] line-clamp-2 min-h-0 text-[clamp(11.5px,5.4cqw,14px)] leading-[1.45] text-[#64746b] my:leading-[1.7] warm:text-[#73624E] dark:text-[#B9AEA0] wide:line-clamp-3 wide:min-h-[44px] wide:leading-[1.55] my:wide:leading-[1.7]">{description}</p>}
        {canRead ? (
          <span className="mt-auto inline-flex min-h-[clamp(30px,16cqw,44px)] w-full items-center justify-center gap-[clamp(4px,2.2cqw,6px)] rounded-[clamp(10px,5.5cqw,16px)] bg-[#eaf1e6] px-[clamp(8px,4.5cqw,12px)] py-[clamp(5px,3.2cqw,10px)] text-[clamp(10.5px,5cqw,13px)] font-extrabold text-[#285442] shadow-[0_3px_0_rgba(40,84,66,0.14)] transition-[transform,background,box-shadow] group-hover:-translate-y-px group-hover:bg-[#dce9d9] group-hover:shadow-[0_4px_0_rgba(40,84,66,0.16)] group-active:translate-y-px group-active:shadow-none warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_3px_0_#B3934E] warm:group-hover:bg-[#D1B46D] warm:group-hover:shadow-[0_4px_0_#A4843F] warm:group-active:shadow-none dark:bg-[#332B20] dark:text-[#F5D284] dark:shadow-[0_3px_0_rgba(0,0,0,0.34)] dark:group-hover:bg-[#EAB952] dark:group-hover:text-[#1D1710] dark:group-hover:shadow-[0_4px_0_#A87B22] dark:group-active:shadow-none">
            {text.openStory}<ArrowRightIcon className="size-[clamp(12px,5.5cqw,16px)] transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        ) : isComingSoon ? (
          <span
            className="mt-auto inline-flex min-h-[clamp(30px,16cqw,44px)] w-full items-center justify-center gap-[clamp(4px,2.2cqw,6px)] rounded-[clamp(10px,5.5cqw,16px)] border border-dashed border-[#c9d3e3] bg-[#f4f7fb] px-[clamp(8px,4.5cqw,12px)] py-[clamp(5px,3.2cqw,10px)] text-[clamp(10.5px,5cqw,13px)] font-extrabold text-[#627491] warm:border-[#C6A76E] warm:bg-[#E7D5B4]/75 warm:text-[#73624E] dark:border-line dark:bg-[#2A2622] dark:text-[#AFA496]"
            aria-disabled="true"
          >
            {text.comingSoon}
          </span>
        ) : null}
      </div>
    </article>
  )
}
