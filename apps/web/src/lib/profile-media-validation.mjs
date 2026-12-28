const MIME_TO_EXTENSION = Object.freeze({
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
})

export const PROFILE_MEDIA_ACCEPT = Object.keys(MIME_TO_EXTENSION).join(',')

/**
 * Validate a selected image without touching browser, storage, or account state.
 * @param {{ type: string, size: number }} file
 * @returns {{ valid: true, extension: string } | { valid: false, reason: 'unsupported_type' | 'invalid_size' }}
 */
export function validateProfileMediaFile(file) {
  const extension = MIME_TO_EXTENSION[file?.type]
  if (!extension) return { valid: false, reason: 'unsupported_type' }
  if (!(file?.size > 0 && file.size <= 3 * 1024 * 1024)) {
    return { valid: false, reason: 'invalid_size' }
  }
  return { valid: true, extension }
}
