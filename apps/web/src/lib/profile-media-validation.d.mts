export type ProfileMediaValidation =
  | { valid: true; extension: 'jpg' | 'png' | 'webp' | 'avif' }
  | { valid: false; reason: 'unsupported_type' | 'invalid_size' }

export const PROFILE_MEDIA_ACCEPT: string
export const PROFILE_MEDIA_MAX_BYTES: number
export function validateProfileMediaFile(file: Pick<File, 'type' | 'size'>): ProfileMediaValidation
