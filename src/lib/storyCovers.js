export const PRESET_STORY_COVERS = [
  {
    id: 'elephant',
    src: '/covers/elephant.webp',
    label: { en: 'Baby Elephant', my: 'ဆင်ကလေး' },
  },
  {
    id: 'kitten',
    src: '/covers/kitten.webp',
    label: { en: 'Cozy Kitten', my: 'ကြောင်ကလေး' },
  },
  {
    id: 'bunny',
    src: '/covers/bunny.webp',
    label: { en: 'Meadow Bunny', my: 'ယုန်ကလေး' },
  },
  {
    id: 'fox',
    src: '/covers/fox.svg',
    label: { en: 'Little Fox', my: 'မြေခွေးလေး' },
  },
  {
    id: 'owl',
    src: '/covers/owl.svg',
    label: { en: 'Starry Owl', my: 'ဇီးကွက်လေး' },
  },
  {
    id: 'panda',
    src: '/covers/panda.svg',
    label: { en: 'Bamboo Panda', my: 'ပန်ဒါလေး' },
  },
  {
    id: 'dolphin',
    src: '/covers/dolphin.svg',
    label: { en: 'Ocean Dolphin', my: 'လင်းပိုင်လေး' },
  },
  {
    id: 'deer',
    src: '/covers/deer.svg',
    label: { en: 'Forest Fawn', my: 'သမင်လေး' },
  },
]

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/bmp',
])

const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024
const MAX_COVER_WIDTH = 800
const MAX_COVER_HEIGHT = 600

export function isPresetCoverImage(src) {
  return PRESET_STORY_COVERS.some((preset) => preset.src === src)
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('IMAGE_DECODE_FAILED'))
    }
    image.src = objectUrl
  })
}

export async function compressCoverImageFile(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error('INVALID_IMAGE_TYPE')
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('IMAGE_TOO_LARGE')
  }

  let source = null
  let width = 0
  let height = 0
  let closeBitmap = null

  if (typeof globalThis.createImageBitmap === 'function') {
    try {
      const bitmap = await globalThis.createImageBitmap(file)
      source = bitmap
      width = bitmap.width
      height = bitmap.height
      closeBitmap = () => bitmap.close()
    } catch {
      source = null
    }
  }

  if (!source) {
    const image = await loadImageFromFile(file)
    source = image
    width = image.naturalWidth || image.width
    height = image.naturalHeight || image.height
  }

  try {
    if (!width || !height) {
      throw new Error('IMAGE_DECODE_FAILED')
    }

    const scale = Math.min(1, MAX_COVER_WIDTH / width, MAX_COVER_HEIGHT / height)
    const targetWidth = Math.max(1, Math.round(width * scale))
    const targetHeight = Math.max(1, Math.round(height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight
    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('IMAGE_DECODE_FAILED')
    }

    // Fill soft neutral paper tone so transparent PNGs stay clean and EXIF data is stripped on re-encode.
    context.fillStyle = '#fffaf2'
    context.fillRect(0, 0, targetWidth, targetHeight)
    context.drawImage(source, 0, 0, targetWidth, targetHeight)

    const webpUrl = canvas.toDataURL('image/webp', 0.82)
    if (webpUrl.startsWith('data:image/webp')) {
      return webpUrl
    }
    return canvas.toDataURL('image/jpeg', 0.84)
  } finally {
    closeBitmap?.()
  }
}
