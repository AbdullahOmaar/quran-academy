export type MushafDirection = 'rtl' | 'ltr'

export function getMushafKeyboardTarget(
  currentIndex: number,
  wordCount: number,
  key: string,
  direction?: MushafDirection,
): number | null
