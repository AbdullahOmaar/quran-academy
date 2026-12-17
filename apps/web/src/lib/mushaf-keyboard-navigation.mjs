const FORWARD_KEYS = Object.freeze({ rtl: new Set(['ArrowLeft', 'ArrowDown']), ltr: new Set(['ArrowRight', 'ArrowDown']) })
const BACKWARD_KEYS = Object.freeze({ rtl: new Set(['ArrowRight', 'ArrowUp']), ltr: new Set(['ArrowLeft', 'ArrowUp']) })

export function getMushafKeyboardTarget(currentIndex, wordCount, key, direction = 'rtl') {
  if (!Number.isSafeInteger(wordCount) || wordCount <= 0) return null
  if (key === 'Home') return 0
  if (key === 'End') return wordCount - 1
  const current = Number.isSafeInteger(currentIndex) && currentIndex >= 0 && currentIndex < wordCount
    ? currentIndex
    : -1
  if (FORWARD_KEYS[direction]?.has(key)) return Math.min(current + 1, wordCount - 1)
  if (BACKWARD_KEYS[direction]?.has(key)) return current < 0 ? wordCount - 1 : Math.max(current - 1, 0)
  return null
}
