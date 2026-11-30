import { storyPages } from '../data/storyPages.js'

export function getStoryTitle(story, language) {
  return typeof story.title === 'string' ? story.title : (story.title?.[language] || story.title?.en || '')
}

export function getStoryDescription(story, language) {
  return typeof story.description === 'string'
    ? story.description
    : (story.description?.[language] || story.description?.en || '')
}

export function getStoryPages(story, language) {
  if (Array.isArray(story.pages)) {
    return story.pages
      .map((page) => (typeof page === 'string' ? page : page?.text))
      .filter((page) => typeof page === 'string' && page.trim())
  }
  const pageSet = storyPages[story.id]
  return pageSet?.[language] || pageSet?.en || []
}

export function getStoryPageImage(story, pageIndex, language) {
  const languageImages = story.pageImagesByLanguage?.[language]
  const images = Array.isArray(languageImages) && languageImages.length > 0
    ? languageImages
    : story.pageImages

  if (!Array.isArray(images) || images.length === 0) {
    return story.coverImage || '/storybook.svg'
  }

  if (images[pageIndex]) return images[pageIndex]
  for (let distance = 1; distance < images.length; distance += 1) {
    const earlierImage = images[pageIndex - distance]
    if (earlierImage) return earlierImage
    const laterImage = images[pageIndex + distance]
    if (laterImage) return laterImage
  }

  return story.coverImage || '/storybook.svg'
}
