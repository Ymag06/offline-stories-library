import { useEffect, useRef, useState } from 'react'
import AudioAvailabilityBadge from '../components/AudioAvailabilityBadge.jsx'
import BackButton from '../components/BackButton.jsx'
import CelebrationBurst from '../components/CelebrationBurst.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import OwlMascot from '../components/OwlMascot.jsx'
import PageLoader from '../components/PageLoader.jsx'
import { primaryButtonClasses, secondaryButtonClasses, textButtonClasses } from '../components/buttonClasses.js'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  FeatherPenIcon,
  ImageIcon,
  PlusIcon,
  SparklesIcon,
  SproutIcon,
  TrashIcon,
  UploadIcon,
} from '../components/Icons.jsx'
import { getStoryArtClass } from '../components/storyArtClasses.js'
import { categories as allLibraryCategories, getStoryCategory } from '../data/stories.js'
import { grantStorytellerSeed } from '../lib/garden.js'
import { awardUserStoryWritingPoints, USER_STORY_WRITING_POINTS } from '../lib/points.js'
import { getStoryDescription } from '../lib/storyContent.js'
import { compressCoverImageFile, isPresetCoverImage, PRESET_STORY_COVERS } from '../lib/storyCovers.js'
import { getAllUserStories, removeUserStory, saveUserStory, USER_STORIES_UPDATED_EVENT } from '../lib/userStories.js'

const storyParts = [
  {
    id: 'beginning',
    title: 'beginning',
    guide: 'beginningGuide',
    placeholder: 'beginningPlaceholder',
    badgeClasses: 'bg-[#e3f1e4] text-[#2f6644] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#23372A] dark:text-[#A9DFBA]',
    filledBorderClasses: 'border-[#7fb08c]/55 warm:border-[#8BA879] dark:border-[#6FA684]/55',
  },
  {
    id: 'middle',
    title: 'middle',
    guide: 'middleGuide',
    placeholder: 'middlePlaceholder',
    badgeClasses: 'bg-[#e5efff] text-[#2850ad] warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#362C1B] dark:text-[#F5D284]',
    filledBorderClasses: 'border-[#6d94de]/55 warm:border-[#B3934E] dark:border-[#EAB952]/55',
  },
  {
    id: 'ending',
    title: 'ending',
    guide: 'endingGuide',
    placeholder: 'endingPlaceholder',
    badgeClasses: 'bg-[#fff1dc] text-[#9b5b19] warm:bg-[#E2C29B] warm:text-[#3E3226] dark:bg-[#3A2720] dark:text-[#F3B89E]',
    filledBorderClasses: 'border-[#e0a268]/60 warm:border-[#C28D64] dark:border-[#E58D74]/55',
  },
]

const eyebrowClasses =
  'inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#577065] warm:text-[#73624E] dark:text-[#EAB952]'
const headingTitleClasses =
  'mt-[6px] mb-1 font-story text-[clamp(26px,3vw,36px)] font-semibold leading-[1.2] tracking-[-0.03em] text-green-dark my:mb-2 my:leading-[1.58] my:tracking-normal max-compact:text-[26px]'
const storyIconButtonClasses =
  'inline-flex min-h-[clamp(32px,4.8vw,38px)] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#d6e0f0] bg-white px-[clamp(8px,1.6vw,12px)] py-[clamp(4px,0.8vw,6px)] text-[clamp(11px,1.6vw,12px)] font-bold text-[#3d5275] shadow-[0_2px_0_rgba(38,65,120,0.08)] transition-[transform,background,border-color] hover:-translate-y-px hover:border-[#315fce]/40 hover:bg-[#f4f8ff] active:translate-y-px active:shadow-none warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:border-[#B3934E] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#E7DDD0] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#35302B]'
const storyDeleteButtonClasses = 'text-[#9b5748] dark:text-[#f0a594]'
const storyErrorClasses =
  'my-4 rounded-2xl border border-[#e7b9ae] bg-[#fdf0ec] px-4 py-3 text-xs font-semibold leading-[1.55] text-[#934234] warm:border-[#C98F7D] warm:bg-[#F3DFD6] warm:text-[#7E3428] dark:border-[#633630] dark:bg-[#3A2322] dark:text-[#ffd9cc]'
const storyTextareaClasses =
  'min-h-[clamp(104px,16vw,132px)] w-full resize-y rounded-xl border border-[rgba(28,48,43,0.14)] bg-white px-[clamp(10px,1.8vw,14px)] py-[clamp(8px,1.5vw,12px)] text-[clamp(13px,1.9vw,15px)] leading-[1.7] text-[#24362e] placeholder:text-[#96a29c] focus:border-[#315fce] focus:outline-[3px] focus:outline-[rgba(49,95,206,0.18)] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#2B2623] warm:placeholder:text-[#8A7760] warm:focus:border-[#8C6D32] warm:focus:outline-[#DBC282]/55 dark:border-line dark:bg-[#171513] dark:text-ink dark:placeholder:text-[#857B6E] dark:focus:border-[#EAB952] dark:focus:outline-[#EAB952]/25'

function createDraft() {
  return {
    title: '',
    category: '',
    coverImage: '',
    sections: { beginning: '', middle: '', ending: '' },
  }
}

function draftFromStory(story) {
  const sections = { beginning: '', middle: '', ending: '' }
  story.pages.forEach((page, index) => {
    const section = typeof page === 'string' ? storyParts[index]?.id : page.section
    if (section && sections[section] !== undefined) {
      sections[section] = typeof page === 'string' ? page : page.text
    }
  })

  return {
    title: story.title || '',
    category: story.category || '',
    coverImage: story.coverImage || '',
    sections,
  }
}

function newStoryId() {
  const randomId = globalThis.crypto?.randomUUID?.()
  return `written-${randomId || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`}`
}

export default function MyStoriesPage({ text, language, onChooseStory, onOpenGarden, favoriteIds, onToggleFavorite, onBack }) {
  const [stories, setStories] = useState([])
  const [status, setStatus] = useState('loading')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState(createDraft)
  const [saving, setSaving] = useState(false)
  const [coverMenuOpen, setCoverMenuOpen] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [coverError, setCoverError] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [gardenRewardEarned, setGardenRewardEarned] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const titleInputRef = useRef(null)
  const firstTextareaRef = useRef(null)
  const coverFileInputRef = useRef(null)
  const categoryScrollRef = useRef(null)

  useEffect(() => {
    if (!coverMenuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setCoverMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [coverMenuOpen])

  useEffect(() => {
    let active = true
    const loadStories = () => {
      getAllUserStories()
        .then((items) => {
          if (!active) return
          setStories(items)
          setStatus('ready')
        })
        .catch(() => {
          if (active) setStatus('error')
        })
    }
    loadStories()
    window.addEventListener(USER_STORIES_UPDATED_EVENT, loadStories)
    return () => {
      active = false
      window.removeEventListener(USER_STORIES_UPDATED_EVENT, loadStories)
    }
  }, [])

  const legacyDraftCategory =
    draft.category && !allLibraryCategories.some((category) => category.id === draft.category)
      ? getStoryCategory(draft.category)
      : null
  const categoryOptions = legacyDraftCategory ? [legacyDraftCategory, ...allLibraryCategories] : allLibraryCategories
  const selectedCategory = draft.category ? getStoryCategory(draft.category) : null
  const filledPartsCount = storyParts.filter((part) => draft.sections[part.id].trim().length > 0).length
  const selectedPresetCover = PRESET_STORY_COVERS.find((preset) => preset.src === draft.coverImage) || null
  const hasCustomUploadedCover = Boolean(draft.coverImage) && !isPresetCoverImage(draft.coverImage)
  const activeCoverLabel = selectedPresetCover
    ? selectedPresetCover.label[language] || selectedPresetCover.label.en
    : hasCustomUploadedCover
      ? text.customCoverBadge
      : text.noCoverSelected

  const startNewStory = () => {
    setDraft(createDraft())
    setEditingId(null)
    setEditorOpen(true)
    setCoverMenuOpen(false)
    setError('')
    setCoverError('')
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startEditing = (story) => {
    setDraft(draftFromStory(story))
    setEditingId(story.id)
    setEditorOpen(true)
    setCoverMenuOpen(false)
    setError('')
    setCoverError('')
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cancelEditing = () => {
    setEditorOpen(false)
    setCoverMenuOpen(false)
    setEditingId(null)
    setError('')
    setCoverError('')
  }

  const updateSection = (section, value) => {
    setDraft((current) => ({ ...current, sections: { ...current.sections, [section]: value } }))
  }

  const toggleCategory = (categoryId) => {
    setDraft((current) => ({
      ...current,
      category: current.category === categoryId ? '' : categoryId,
    }))
  }

  const scrollCategories = (direction) => {
    const scroller = categoryScrollRef.current
    if (!scroller) return
    scroller.scrollBy({ left: direction * 220, behavior: 'smooth' })
  }

  const selectPresetCover = (src) => {
    setCoverError('')
    setDraft((current) => ({ ...current, coverImage: src }))
    setCoverMenuOpen(false)
  }

  const clearCover = () => {
    setCoverError('')
    setDraft((current) => ({ ...current, coverImage: '' }))
    setCoverMenuOpen(false)
  }

  const handleCoverFileChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setCoverError('')
    setUploadingCover(true)
    try {
      const dataUrl = await compressCoverImageFile(file)
      setDraft((current) => ({ ...current, coverImage: dataUrl }))
      setCoverMenuOpen(false)
    } catch (uploadError) {
      if (uploadError?.message === 'INVALID_IMAGE_TYPE') {
        setCoverError(text.coverInvalidType)
      } else if (uploadError?.message === 'IMAGE_TOO_LARGE') {
        setCoverError(text.coverTooLarge)
      } else {
        setCoverError(text.coverLoadError)
      }
    } finally {
      setUploadingCover(false)
    }
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setError('')

    const title = draft.title.trim()
    if (!title) {
      setError(text.storyTitleRequired)
      titleInputRef.current?.focus()
      return
    }

    const pages = storyParts
      .map((part) => ({ section: part.id, text: draft.sections[part.id].trim() }))
      .filter((part) => part.text)

    if (pages.length === 0) {
      setError(text.storyTextRequired)
      firstTextareaRef.current?.focus()
      return
    }

    const existingStory = stories.find((story) => story.id === editingId)
    const storyLanguage = existingStory?.language || language
    const now = new Date().toISOString()
    const story = {
      id: editingId || newStoryId(),
      title,
      description: getStoryDescription({ description: pages[0].text }, storyLanguage).slice(0, 180),
      category: draft.category,
      coverImage: draft.coverImage || '',
      language: storyLanguage,
      pages,
      userCreated: true,
      icon: '✍️',
      art: 'written',
      createdAt: existingStory?.createdAt || now,
      updatedAt: now,
    }

    setSaving(true)
    try {
      await saveUserStory(story)
      setStories((current) => [story, ...current.filter((item) => item.id !== story.id)])
      setEditorOpen(false)
      setEditingId(null)

      let rewardMessage = text.storySaved
      let earnedGardenReward = false
      try {
        const [pointsRes, seedRes] = await Promise.all([
          awardUserStoryWritingPoints(),
          grantStorytellerSeed(),
        ])
        const seedName = seedRes?.seed ? (seedRes.seed.name[language] || seedRes.seed.name.en) : ''
        if (pointsRes?.awarded && seedRes?.granted && seedName) {
          rewardMessage = text.gardenWritingRewardBanner
            .replace('{points}', String(USER_STORY_WRITING_POINTS))
            .replace('{plant}', seedName)
          earnedGardenReward = true
        } else if (seedRes?.granted && seedName) {
          rewardMessage = text.gardenWritingSeedOnlyBanner.replace('{plant}', seedName)
          earnedGardenReward = true
        }
      } catch {
        // Keep story save successful even if garden reward check fails.
      }

      setGardenRewardEarned(earnedGardenReward)
      setMessage(rewardMessage)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setError(text.storySaveError)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (storyId) => {
    setError('')
    try {
      await removeUserStory(storyId)
      setStories((current) => current.filter((story) => story.id !== storyId))
      setDeleteId(null)
    } catch {
      setError(text.storyDeleteError)
    }
  }

  if (editorOpen) {
    return (
      <section className="mx-auto max-w-[980px] pt-1 pb-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <BackButton
            label={text.backToMyStories}
            onClick={cancelEditing}
            disabled={saving}
          />
        </div>

        <form onSubmit={handleSave} noValidate>
          <div className="rounded-[clamp(18px,3vw,26px)] border border-[rgba(28,48,43,0.1)] bg-card p-[clamp(14px,2.8vw,24px)] shadow-[0_12px_30px_rgba(44,57,47,0.06)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_10px_24px_rgba(115,98,78,0.12)] dark:border-line dark:shadow-[0_14px_30px_rgba(0,0,0,0.3)]">
            <div className="mb-[clamp(14px,2.4vw,20px)] flex flex-wrap items-center justify-between gap-2.5 border-b border-ink/10 pb-[clamp(12px,2vw,16px)] dark:border-line">
              <div className="flex items-center gap-[clamp(8px,1.6vw,12px)]">
                <OwlMascot pose="writing" className="size-[clamp(44px,7vw,64px)] shrink-0" />
                <div>
                  <span className={eyebrowClasses}>{text.writtenByYou}</span>
                  <h1 className="mt-1 mb-0 font-story text-[clamp(20px,3vw,32px)] font-semibold leading-[1.2] text-green-dark my:mb-1 my:leading-[1.55]">
                    {editingId ? text.editStory : text.createStory}
                  </h1>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf3e9] px-[clamp(9px,1.8vw,12px)] py-1 text-[clamp(10.5px,1.5vw,12px)] font-extrabold text-[#3c6848] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#233529] dark:text-[#A9DFBA]">
                <SparklesIcon className="size-3.5" />
                {text.partsWrittenCount.replace('{count}', String(filledPartsCount))}
              </span>
            </div>

            {error && (
              <p className={storyErrorClasses} role="alert">
                {error}
              </p>
            )}

            {/* Studio Top: Live Book Preview + Details & Cover Trigger */}
            <div className="grid grid-cols-[260px_minmax(0,1fr)] items-start gap-6 max-wide:grid-cols-[230px_minmax(0,1fr)] max-tablet:grid-cols-1 max-tablet:gap-5">
              {/* Live Book Preview Card */}
              <div className="rounded-[20px] border border-[#dce4f2] bg-[#f8fbff] p-3.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4]/70 dark:border-line dark:bg-[#1B1815] max-tablet:p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#577065] warm:text-[#73624E] dark:text-[#EAB952]">
                    {text.bookPreview}
                  </span>
                  <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-extrabold text-[#475d7c] shadow-xs warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2723] dark:text-[#E7DDD0]">
                    {language === 'my' ? text.burmese : text.english}
                  </span>
                </div>

                <div className="overflow-hidden rounded-[14px] border-2 border-white bg-card shadow-[0_8px_18px_rgba(36,61,120,0.12)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C] max-tablet:grid max-tablet:grid-cols-[118px_minmax(0,1fr)] max-compact:grid-cols-[96px_minmax(0,1fr)]">
                  <button
                    type="button"
                    onClick={() => {
                      setCoverError('')
                      setCoverMenuOpen(true)
                    }}
                    aria-label={draft.coverImage ? text.changeCover : text.chooseCover}
                    className={`group relative grid aspect-[4/3] w-full cursor-pointer place-items-center overflow-hidden border-0 p-0 text-left max-tablet:h-full max-tablet:aspect-auto ${
                      draft.coverImage ? 'bg-[#f4efe4] dark:bg-[#181512]' : getStoryArtClass('written')
                    }`}
                  >
                    {draft.coverImage ? (
                      <img
                        key={draft.coverImage}
                        className="cover-swap-pop absolute inset-0 size-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                        src={draft.coverImage}
                        alt=""
                      />
                    ) : (
                      <div key="default-cover" className="cover-swap-pop relative z-[1] grid place-items-center gap-1 text-[#2d53a8] warm:text-[#5B4631] dark:text-[#EAB952]">
                        <span className="grid size-12 place-items-center rounded-2xl border-2 border-white/85 bg-white/75 shadow-sm transition-transform duration-200 group-hover:scale-105 warm:border-[#F2E6CE] warm:bg-[#F2E6CE]/85 dark:border-[#EAB952]/30 dark:bg-[#221F1C]/80 max-tablet:size-10">
                          <FeatherPenIcon className="size-6 max-tablet:size-5" />
                        </span>
                      </div>
                    )}
                    {selectedCategory && (
                      <span className="absolute left-2 top-2 max-w-[calc(100%-16px)] truncate rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-extrabold text-[#2b5240] shadow-xs warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#1B1815]/90 dark:text-[#F5D284] max-tablet:hidden">
                        {selectedCategory.label[language]}
                      </span>
                    )}
                    <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-[2px] max-tablet:hidden">
                      <ImageIcon className="size-3" />
                      <span>{draft.coverImage ? text.changeCover : text.chooseCover}</span>
                    </span>
                  </button>

                  <div className="p-3 max-tablet:flex max-tablet:flex-col max-tablet:justify-center max-tablet:p-3">
                    {selectedCategory && (
                      <span className="mb-1 hidden w-fit rounded-full bg-[#e8f0e2] px-2 py-0.5 text-[10px] font-extrabold text-[#355744] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#2A392E] dark:text-[#A9DFBA] max-tablet:inline-flex">
                        {selectedCategory.label[language]}
                      </span>
                    )}
                    <p
                      className={`m-0 line-clamp-2 break-words font-story text-[16px] font-bold leading-[1.3] my:leading-[1.55] ${
                        draft.title.trim() ? 'text-green-dark' : 'text-muted/75 italic'
                      }`}
                    >
                      {draft.title.trim() || text.bookPreviewUntitled}
                    </p>
                    <p className="mt-1.5 mb-0 text-[11px] font-bold text-muted">
                      {filledPartsCount} {filledPartsCount === 1 ? text.storyPartOne : text.storyPartMany}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Title, Scrollable Category Chips, Cover Menu Trigger */}
              <div className="grid min-w-0 gap-5">
                {/* Title Input */}
                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-sm font-extrabold text-green-dark" htmlFor="story-title-input">
                      {text.storyTitle}
                    </label>
                    <span className="text-[11px] font-bold text-muted" aria-hidden="true">
                      {draft.title.length}/90
                    </span>
                  </div>
                  <input
                    id="story-title-input"
                    ref={titleInputRef}
                    className="min-h-[clamp(42px,6vw,50px)] w-full rounded-[clamp(12px,2vw,16px)] border-2 border-[rgba(28,48,43,0.14)] bg-white px-[clamp(12px,2vw,16px)] py-2 font-story text-[clamp(14px,2vw,16px)] font-semibold text-ink placeholder:font-sans placeholder:font-medium placeholder:text-[#96a29c] focus:border-[#315fce] focus:outline-[3px] focus:outline-[rgba(49,95,206,0.18)] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#2B2623] warm:placeholder:text-[#8A7760] warm:focus:border-[#8C6D32] warm:focus:outline-[#DBC282]/55 dark:border-line dark:bg-[#171513] dark:text-ink dark:placeholder:text-[#857B6E] dark:focus:border-[#EAB952] dark:focus:outline-[#EAB952]/25"
                    autoFocus={!editingId}
                    maxLength={90}
                    lang={language === 'my' ? 'my' : 'en'}
                    dir="auto"
                    aria-required="true"
                    value={draft.title}
                    onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                    placeholder={text.storyTitlePlaceholder}
                  />
                </div>

                {/* Single-Row Horizontally Scrollable Category Chips (All 11 Library Categories) */}
                <div className="grid min-w-0 gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-extrabold text-green-dark">{text.storyCategory}</span>
                      <span className="text-[11px] font-semibold text-muted">{text.categoryOptionalHint}</span>
                    </div>
                    <div className="flex items-center gap-1.5 max-compact:hidden">
                      <button
                        type="button"
                        onClick={() => scrollCategories(-1)}
                        aria-label={text.scrollCategoriesLeft}
                        className="grid size-8 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#3d5275] transition-colors hover:border-[#315fce]/50 hover:bg-[#f2f6ff] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#4F4031] warm:hover:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1816] dark:text-[#D9CEBE] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2B2723]"
                      >
                        <ChevronLeftIcon className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollCategories(1)}
                        aria-label={text.scrollCategoriesRight}
                        className="grid size-8 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#3d5275] transition-colors hover:border-[#315fce]/50 hover:bg-[#f2f6ff] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#4F4031] warm:hover:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1816] dark:text-[#D9CEBE] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2B2723]"
                      >
                        <ChevronRightIcon className="size-4" />
                      </button>
                    </div>
                  </div>
                  <div
                    ref={categoryScrollRef}
                    className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto scroll-smooth py-1 pr-2"
                    role="group"
                    aria-label={text.storyCategory}
                  >
                    {categoryOptions.map((category) => {
                      const active = draft.category === category.id
                      return (
                        <button
                          key={category.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleCategory(category.id)}
                          className={`inline-flex min-h-[clamp(32px,5vw,40px)] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-[clamp(10px,1.8vw,14px)] py-1 text-[clamp(11px,1.6vw,12px)] font-extrabold transition-[transform,background,border-color,color] duration-150 active:scale-[0.97] ${
                            active
                              ? 'border-[#315fce] bg-[#315fce] text-white shadow-[0_3px_0_#224499] warm:border-[#8FA97E] warm:bg-[#C6D8B9] warm:text-[#3E3226] warm:shadow-[0_3px_0_#9AB389] dark:border-[#EAB952] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_3px_0_#A87B22]'
                              : 'border-[#d6e0f0] bg-white text-[#3d5275] hover:border-[#315fce]/45 hover:bg-[#f2f6ff] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#4F4031] warm:hover:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1816] dark:text-[#D9CEBE] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2B2723]'
                          }`}
                        >
                          {active && <CheckCircleIcon className="size-3.5" />}
                          <span>{category.label[language]}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Compact Cover Image Menu Trigger */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[rgba(28,48,43,0.1)] bg-[#f9fbff] px-[clamp(12px,2vw,16px)] py-[clamp(10px,1.8vw,14px)] warm:border-[#C6A76E] warm:bg-[#E7D5B4]/65 dark:border-line dark:bg-[#1B1815]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <ImageIcon className="size-4 text-[#315fce] warm:text-[#6B4E24] dark:text-[#EAB952]" />
                      <span className="text-sm font-extrabold text-green-dark">{text.storyCover}</span>
                      <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-bold text-muted warm:bg-[#F2E6CE] dark:bg-[#2B2723]">
                        {text.storyCoverOptional}
                      </span>
                    </div>
                    <p className="mt-0.5 mb-0 text-xs font-semibold text-muted">{activeCoverLabel}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="inline-flex min-h-[clamp(34px,5.2vw,42px)] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#315fce]/35 bg-white px-[clamp(10px,1.8vw,14px)] py-1.5 text-center text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#264178] shadow-[0_2px_0_rgba(38,65,120,0.1)] transition-[transform,background,border-color] hover:-translate-y-px hover:border-[#315fce] hover:bg-[#edf3ff] active:translate-y-px active:shadow-none warm:border-[#B3934E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#DBC282]/70 dark:border-[#EAB952]/45 dark:bg-[#2B2723] dark:text-[#F5D284] dark:hover:bg-[#3A3020]"
                      onClick={() => {
                        setCoverError('')
                        setCoverMenuOpen(true)
                      }}
                      disabled={saving}
                    >
                      <ImageIcon className="size-[clamp(13px,1.9vw,16px)] shrink-0" />
                      <span>{draft.coverImage ? text.changeCover : text.chooseCover}</span>
                    </button>

                    {draft.coverImage && (
                      <button
                        type="button"
                        className="inline-flex min-h-[clamp(34px,5.2vw,42px)] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e3c3bc] bg-white px-[clamp(9px,1.6vw,12px)] py-1.5 text-center text-[clamp(11px,1.6vw,12px)] font-bold text-[#9b493b] transition-colors hover:bg-[#fdf0ec] warm:border-[#C99B89] warm:bg-[#F2E6CE] warm:text-[#863B2E] warm:hover:bg-[#EBCEC2] dark:border-[#5E3A35] dark:bg-[#2B2220] dark:text-[#f0a594] dark:hover:bg-[#3B2A27]"
                        onClick={clearCover}
                        disabled={saving}
                      >
                        <CloseIcon className="size-3.5 shrink-0" />
                        <span>{text.removeCover}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Guided Story Sections: Beginning, Middle, Ending */}
            <div className="mt-7 border-t border-ink/10 pt-6 dark:border-line">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="m-0 font-story text-[21px] font-semibold text-green-dark">{text.outlineTitle}</h2>
                  <p className="mt-1 mb-0 max-w-[680px] text-[13px] leading-[1.6] text-muted">{text.outlineHelp}</p>
                </div>
                <SparklesIcon className="size-7 shrink-0 text-[#d29a55] max-compact:hidden" />
              </div>

              <div className="grid gap-4">
                {storyParts.map((part, index) => {
                  const hasText = draft.sections[part.id].trim().length > 0
                  return (
                    <div
                      key={part.id}
                      className={`rounded-2xl border bg-[#fffefa] p-[clamp(12px,2.2vw,16px)] transition-colors warm:bg-[#E7D5B4]/75 dark:bg-[#1C1A17] ${
                        hasText
                          ? part.filledBorderClasses
                          : 'border-[rgba(28,48,43,0.1)] warm:border-[#C6A76E] dark:border-line'
                      }`}
                    >
                      <div className="mb-2.5 flex items-start justify-between gap-2.5">
                        <label
                          className="flex cursor-pointer items-center gap-2.5"
                          htmlFor={`story-part-${part.id}`}
                        >
                          <span
                            className={`grid size-[clamp(26px,4.2vw,32px)] shrink-0 place-items-center rounded-xl text-[clamp(11px,1.6vw,12px)] font-extrabold ${part.badgeClasses}`}
                            aria-hidden="true"
                          >
                            {index + 1}
                          </span>
                          <span>
                            <span className="block font-story text-[clamp(14.5px,2.1vw,17px)] font-bold leading-snug text-green-dark">
                              {text[part.title]}
                            </span>
                            <span className="block text-[clamp(11px,1.6vw,12px)] leading-[1.45] text-[#667770] warm:text-[#73624E] dark:text-[#B9AEA0]">
                              {text[part.guide]}
                            </span>
                          </span>
                        </label>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                            hasText
                              ? 'bg-[#e6f3e8] text-[#2e6542] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#23372A] dark:text-[#A9DFBA]'
                              : 'bg-[#f1f4f0] text-muted warm:bg-[#DFCA9E] warm:text-[#73624E] dark:bg-[#2B2723] dark:text-[#9F9587]'
                          }`}
                        >
                          {hasText && <CheckCircleIcon className="size-3" />}
                          <span>{hasText ? text.partWrittenBadge : text.partOptionalBadge}</span>
                        </span>
                      </div>

                      <textarea
                        id={`story-part-${part.id}`}
                        ref={index === 0 ? firstTextareaRef : undefined}
                        className={storyTextareaClasses}
                        lang={language === 'my' ? 'my' : 'en'}
                        dir="auto"
                        rows={5}
                        value={draft.sections[part.id]}
                        onChange={(event) => updateSection(part.id, event.target.value)}
                        placeholder={text[part.placeholder]}
                      />
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Footer Save Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5 dark:border-line">
              <p className="m-0 flex items-center gap-2 text-xs leading-[1.5] text-[#65756b] warm:text-[#73624E] dark:text-[#B9AEA0]">
                <span className="text-[#59916d] warm:text-[#6B875B] dark:text-[#6FA684]" aria-hidden="true">
                  ●
                </span>
                <span>{text.storyStoredLocally}</span>
              </p>

              <div className="flex items-center justify-end gap-[clamp(8px,1.5vw,12px)]">
                <button
                  className={secondaryButtonClasses}
                  type="button"
                  onClick={cancelEditing}
                  disabled={saving}
                >
                  {text.cancel}
                </button>
                <button
                  className={primaryButtonClasses}
                  type="submit"
                  disabled={saving || uploadingCover}
                >
                  {saving ? text.savingStory : text.saveStory}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Cover Image Picker Modal */}
        {coverMenuOpen && (
          <div
            className="dialog-backdrop-in fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(17,31,58,0.55)] p-4 backdrop-blur-[5px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setCoverMenuOpen(false)
            }}
          >
            <div
              className="dialog-panel-in my-auto w-full max-w-[680px] rounded-[24px] border border-[#d6e0f0] bg-card p-6 text-ink shadow-[0_24px_70px_rgba(17,31,58,0.28)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#221F1C] dark:shadow-[0_26px_72px_rgba(0,0,0,0.55)] max-compact:rounded-[20px] max-compact:p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cover-picker-title"
              aria-describedby="cover-picker-desc"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={eyebrowClasses}>{text.storyCover}</span>
                  <h2
                    id="cover-picker-title"
                    className="mt-1 mb-1 font-story text-[clamp(20px,3vw,26px)] font-semibold leading-[1.2] text-green-dark my:mb-2 my:leading-[1.55]"
                  >
                    {text.coverModalTitle}
                  </h2>
                  <p id="cover-picker-desc" className="m-0 text-xs leading-[1.55] text-muted">
                    {text.coverModalHelp}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCoverMenuOpen(false)}
                  aria-label={text.closeCoverMenu}
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#38322C]"
                >
                  <CloseIcon className="size-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-ink/10 py-3.5 dark:border-line">
                <input
                  ref={coverFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="sr-only"
                  onChange={handleCoverFileChange}
                />
                <button
                  type="button"
                  className="inline-flex min-h-[clamp(34px,5.2vw,44px)] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#315fce]/35 bg-[#edf3ff] px-[clamp(10px,2vw,16px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-extrabold text-[#22459c] shadow-[0_2px_0_rgba(38,65,120,0.12)] transition-[transform,background,border-color] hover:-translate-y-px hover:border-[#315fce] hover:bg-[#dfeaff] active:translate-y-px active:shadow-none disabled:cursor-wait disabled:opacity-65 warm:border-[#B3934E] warm:bg-[#DBC282] warm:text-[#3E3226] warm:hover:bg-[#D1B46D] dark:border-[#EAB952]/45 dark:bg-[#362C1B] dark:text-[#F5D284] dark:hover:bg-[#463822]"
                  onClick={() => coverFileInputRef.current?.click()}
                  disabled={uploadingCover}
                >
                  <UploadIcon className="size-[clamp(13px,1.9vw,16px)] shrink-0" />
                  <span>{uploadingCover ? text.uploadingCover : text.uploadCover}</span>
                </button>

                {hasCustomUploadedCover && (
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#e6f3e8] px-3 py-1 text-[11px] font-extrabold text-[#2e6542] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#23372A] dark:text-[#A9DFBA]">
                    <CheckCircleIcon className="size-3.5" />
                    <span>{text.customCoverBadge}</span>
                  </span>
                )}

                {draft.coverImage && (
                  <button
                    type="button"
                    className="ml-auto inline-flex min-h-[clamp(34px,5.2vw,44px)] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e3c3bc] bg-white px-[clamp(10px,1.8vw,14px)] py-1.5 text-[clamp(11px,1.6vw,12px)] font-bold text-[#9b493b] transition-colors hover:bg-[#fdf0ec] warm:border-[#C99B89] warm:bg-[#E7D5B4] warm:text-[#863B2E] warm:hover:bg-[#DFC6B4] dark:border-[#5E3A35] dark:bg-[#2B2220] dark:text-[#f0a594] dark:hover:bg-[#3B2A27]"
                    onClick={clearCover}
                    disabled={uploadingCover}
                  >
                    <TrashIcon className="size-3.5 shrink-0" />
                    <span>{text.removeCover}</span>
                  </button>
                )}
              </div>

              {coverError && (
                <p className="mt-3 mb-0 rounded-xl bg-[#f9e8e2] px-3.5 py-2.5 text-xs font-semibold text-[#934234] dark:bg-[#3A2322] dark:text-[#ffd9cc]" role="alert">
                  {coverError}
                </p>
              )}

              <div
                className="mt-4 grid grid-cols-4 gap-3 max-tablet:grid-cols-2 max-compact:gap-2.5"
                role="group"
                aria-label={text.storyCover}
              >
                {PRESET_STORY_COVERS.map((preset) => {
                  const selected = draft.coverImage === preset.src
                  const presetLabel = preset.label[language] || preset.label.en
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectPresetCover(preset.src)}
                      className={`group flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border-2 bg-white text-left transition-[transform,border-color,box-shadow] duration-150 hover:-translate-y-0.5 active:scale-[0.98] warm:bg-[#FAF1DE] dark:bg-[#1B1815] ${
                        selected
                          ? 'border-[#315fce] ring-2 ring-[#315fce]/30 warm:border-[#6B4E24] warm:ring-[#B3934E]/45 dark:border-[#EAB952] dark:ring-[#EAB952]/35'
                          : 'border-[#dce4f2] hover:border-[#315fce]/50 warm:border-[#C6A76E] warm:hover:border-[#8C6D32] dark:border-line dark:hover:border-[#EAB952]/55'
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#efe8da] dark:bg-[#231F1B]">
                        <img
                          className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                          src={preset.src}
                          alt=""
                          loading="lazy"
                        />
                        {selected && (
                          <span
                            className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-[#315fce] text-white shadow-sm warm:bg-[#6B4E24] dark:bg-[#EAB952] dark:text-[#1D1710]"
                            aria-hidden="true"
                          >
                            <CheckCircleIcon className="size-4" />
                          </span>
                        )}
                      </div>
                      <span className="block truncate px-2.5 py-2 text-xs font-extrabold text-green-dark">
                        {presetLabel}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    )
  }

  return (
    <section className="pt-2 pb-6">
      {onBack && <BackButton label={text.back} onClick={onBack} className="mb-4" />}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-[clamp(10px,2vw,16px)]">
        <div className="flex min-w-0 flex-1 items-center gap-4 max-compact:gap-3">
          <OwlMascot pose="writing" className="size-20 shrink-0 max-compact:size-14" />
          <div className="min-w-0">
            <span className={eyebrowClasses}>{text.brand}</span>
            <h1 className={headingTitleClasses}>{text.myStoriesTitle}</h1>
            <p className="m-0 max-w-[580px] text-[14px] leading-[1.6] text-muted max-compact:text-[13px]">
              {text.myStoriesText}
            </p>
          </div>
        </div>

        <button
          className={`${primaryButtonClasses} shrink-0`}
          type="button"
          onClick={startNewStory}
        >
          <PlusIcon className="size-[clamp(14px,1.9vw,16px)] shrink-0" />
          <span>{text.createStory}</span>
        </button>
      </div>

      {message && (
        <div
          key={message}
          className="ui-fade-up relative my-4 flex flex-wrap items-center justify-between gap-2.5 overflow-hidden rounded-2xl border border-[#b8d8bd] bg-[#e9f4ea] px-4 py-3 text-xs font-bold leading-[1.5] text-[#2f6440] warm:border-[#9AB589] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#23372A] dark:text-[#d6ebd8]"
          role="status"
        >
          {gardenRewardEarned && <CelebrationBurst />}
          <span className="relative z-[1] flex items-center gap-2">
            <CheckCircleIcon className="size-4 shrink-0" />
            <span>{message}</span>
          </span>
          {gardenRewardEarned && typeof onOpenGarden === 'function' && (
            <button
              type="button"
              onClick={onOpenGarden}
              className="relative z-[1] inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-[#2a8c4a] px-3.5 py-1 text-[11px] font-extrabold text-white transition-colors hover:bg-[#21703b] warm:bg-[#6b4e24] warm:text-[#F7EBD3] dark:bg-[#6FA684] dark:text-[#142018]"
            >
              <SproutIcon className="size-3.5 shrink-0" />
              <span>{text.gardenPlantInGardenCta}</span>
            </button>
          )}
        </div>
      )}
      {error && (
        <p className={storyErrorClasses} role="alert">
          {error}
        </p>
      )}

      {status === 'loading' ? (
        <PageLoader label={text.progressLoading} compact />
      ) : status === 'error' ? (
        <p className={storyErrorClasses} role="alert">
          {text.storyLoadError}
        </p>
      ) : stories.length === 0 ? (
        <div className="mx-auto my-6 max-w-[660px] overflow-hidden rounded-[26px] border border-[rgba(28,48,43,0.12)] bg-card shadow-[0_12px_30px_rgba(44,57,47,0.06)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C]">
          <div className="relative aspect-[16/8] w-full overflow-hidden bg-[#dce9f7] warm:bg-[#DFCA9E] dark:bg-[#1B1815] max-compact:aspect-[16/9]">
            <img
              className="size-full object-cover"
              src="/home/create-story-banner.webp"
              alt=""
            />
          </div>
          <div className="grid justify-items-center gap-3 px-6 py-7 text-center max-compact:px-4 max-compact:py-6">
            <h2 className="m-0 font-story text-[24px] font-semibold text-green-dark max-compact:text-[21px]">
              {text.emptyStoriesTitle}
            </h2>
            <p className="m-0 max-w-[460px] text-[14px] leading-[1.65] text-muted max-compact:text-[13px]">
              {text.emptyStoriesText}
            </p>
            <div className="my-1 flex flex-wrap justify-center gap-2" aria-hidden="true">
              {storyParts.map((part, index) => (
                <span
                  key={part.id}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${part.badgeClasses}`}
                >
                  <span>{index + 1}.</span>
                  <span>{text[part.title]}</span>
                </span>
              ))}
            </div>
            <button
              className={`${primaryButtonClasses} mt-2`}
              type="button"
              onClick={startNewStory}
            >
              <PlusIcon className="size-[clamp(14px,1.9vw,16px)] shrink-0" />
              <span>{text.createFirstStory}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-3 gap-[clamp(10px,2vw,20px)] max-wide:grid-cols-2">
          {stories.map((story) => {
            const category = getStoryCategory(story.category)
            const partCount = story.pages.length
            return (
              <article
                key={story.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-[clamp(14px,2.2vw,20px)] border-[3px] border-white bg-card shadow-[0_9px_20px_rgba(41,56,81,0.12)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(41,56,81,0.16)] warm:border-2 warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_8px_20px_rgba(115,98,78,0.14)] dark:border-2 dark:border-line dark:shadow-[0_10px_24px_rgba(0,0,0,0.34)]"
              >
                <div
                  className="cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-focus"
                  role="button"
                  tabIndex={0}
                  aria-label={`${text.readYourStory}: ${story.title}`}
                  onClick={() => onChooseStory(story)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onChooseStory(story)
                    }
                  }}
                >
                  <div
                    className={`relative grid aspect-[4/3] w-full place-items-center overflow-hidden ${
                      story.coverImage ? 'bg-[#efe8da] dark:bg-[#191613]' : getStoryArtClass(story.art)
                    }`}
                  >
                    {story.coverImage ? (
                      <img
                        className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        src={story.coverImage}
                        alt=""
                      />
                    ) : (
                      <span
                        className="relative z-[1] grid size-[clamp(48px,9vw,80px)] place-items-center rounded-[clamp(16px,2.6vw,24px)] border-4 border-white/85 bg-white/75 text-[#2d53a8] shadow-[0_14px_24px_rgba(47,72,57,0.14)] warm:border-[#F2E6CE] warm:bg-[#F2E6CE]/85 warm:text-[#5B4631] dark:border-[#EAB952]/30 dark:bg-[#221F1C]/80 dark:text-[#EAB952]"
                        aria-hidden="true"
                      >
                        <FeatherPenIcon className="size-[clamp(22px,4vw,36px)]" />
                      </span>
                    )}
                    <span className="absolute left-2.5 top-2.5 max-w-[calc(100%-56px)] truncate rounded-full bg-white/92 px-2 py-0.5 text-[clamp(9.5px,1.4vw,10px)] font-extrabold text-[#355744] shadow-xs warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#1B1815]/90 dark:text-[#F5D284]">
                      {category?.label[language] || text.writtenByYou}
                    </span>
                    <span className="absolute left-2.5 bottom-2.5 rounded-full bg-white/92 px-2 py-0.5 text-[clamp(9.5px,1.4vw,10px)] font-extrabold text-[#475d7c] shadow-xs warm:bg-[#F2E6CE]/95 warm:text-[#3E3226] dark:bg-[#1B1815]/90 dark:text-[#E7DDD0]">
                      {story.language === 'my' ? text.burmese : text.english}
                    </span>
                    {typeof onToggleFavorite === 'function' && (
                      <FavoriteButton
                        className="absolute right-2 top-2 z-[2]"
                        isFavorite={favoriteIds?.has(story.id)}
                        title={story.title}
                        text={text}
                        onToggle={() => onToggleFavorite(story.id)}
                      />
                    )}
                  </div>

                  <div className="px-[clamp(10px,2vw,16px)] pt-[clamp(10px,2vw,16px)] pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <AudioAvailabilityBadge story={story} language={story.language || language} text={text} />
                      <small className="text-[clamp(10px,1.4vw,11px)] font-bold text-[#7d8a83] warm:text-[#73624E] dark:text-[#B9AEA0]">
                        {partCount} {partCount === 1 ? text.storyPartOne : text.storyPartMany}
                      </small>
                    </div>
                    <h2 className="mt-2 mb-1 line-clamp-2 break-words font-story text-[clamp(14px,2.2vw,19px)] font-bold leading-[1.28] text-green-dark my:mb-1.5 my:leading-[1.55]">
                      {story.title}
                    </h2>
                    <p className="m-0 line-clamp-2 min-h-[34px] break-words text-[clamp(11.5px,1.7vw,13px)] leading-[1.5] text-muted my:leading-[1.65] dark:text-[#B9AEA0]">
                      {story.description}
                    </p>
                  </div>
                </div>

                <div className="mt-auto px-[clamp(10px,2vw,16px)] pt-2 pb-[clamp(10px,2vw,16px)]">
                  <div className="flex flex-wrap items-center gap-[clamp(6px,1.2vw,8px)] border-t border-ink/10 pt-3 dark:border-line">
                    <button
                      className={`${textButtonClasses} mt-0 mr-auto px-2.5`}
                      type="button"
                      onClick={() => onChooseStory(story)}
                    >
                      <span>{text.readYourStory}</span>
                      <ArrowRightIcon className="size-[clamp(13px,1.9vw,16px)] shrink-0" />
                    </button>
                    <button
                      className={storyIconButtonClasses}
                      type="button"
                      onClick={() => startEditing(story)}
                      aria-label={`${text.editStory}: ${story.title}`}
                    >
                      <FeatherPenIcon className="size-3.5 shrink-0" />
                      <span>{text.editStory}</span>
                    </button>
                    <button
                      className={`${storyIconButtonClasses} ${storyDeleteButtonClasses}`}
                      type="button"
                      onClick={() => {
                        setDeleteId(story.id)
                        setMessage('')
                      }}
                      aria-label={`${text.deleteStory}: ${story.title}`}
                    >
                      <TrashIcon className="size-3.5 shrink-0" />
                      <span>{text.deleteStory}</span>
                    </button>
                  </div>

                  {deleteId === story.id && (
                    <div
                      className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#e7b9ae] bg-[#fdf0ec] p-3 warm:border-[#C98F7D] warm:bg-[#F3DFD6] dark:border-[#633630] dark:bg-[#2F1F1D]"
                      role="group"
                      aria-label={text.deleteStoryConfirm}
                    >
                      <p className="m-0 mb-1 basis-full text-[11px] font-semibold leading-[1.5] text-[#7b4338] dark:text-[#efd2c9]">
                        {text.deleteStoryConfirm}
                      </p>
                      <button
                        className={`${storyIconButtonClasses} rounded-[10px] bg-white font-extrabold dark:bg-[#1A1816]`}
                        type="button"
                        onClick={() => handleDelete(story.id)}
                      >
                        <span className={storyDeleteButtonClasses}>{text.confirmDeleteStory}</span>
                      </button>
                      <button
                        className={`${storyIconButtonClasses} rounded-[10px] font-bold`}
                        type="button"
                        onClick={() => setDeleteId(null)}
                      >
                        {text.keepStory}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
