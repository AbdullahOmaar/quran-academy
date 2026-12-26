/**
 * Default Quran Foundation Content API juz mapping (Hafs/default Madani mapping).
 * Source: GET https://api.quran.com/api/v4/juzs
 * Docs: https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/list-juzs/
 * Metadata only: no Quran text, glyphs, audio, or licensed mushaf assets.
 */
export type JuzVerseRange = readonly [surahId: number, firstAyah: number, lastAyah: number]
export type JuzDefinition = {
  juzNumber: number
  verseCount: number
  ranges: readonly JuzVerseRange[]
}

export const QURAN_FOUNDATION_DEFAULT_JUZS: readonly JuzDefinition[] = [
  { juzNumber: 1, verseCount: 148, ranges: [[1, 1, 7], [2, 1, 141]] },
  { juzNumber: 2, verseCount: 111, ranges: [[2, 142, 252]] },
  { juzNumber: 3, verseCount: 126, ranges: [[2, 253, 286], [3, 1, 92]] },
  { juzNumber: 4, verseCount: 131, ranges: [[3, 93, 200], [4, 1, 23]] },
  { juzNumber: 5, verseCount: 124, ranges: [[4, 24, 147]] },
  { juzNumber: 6, verseCount: 110, ranges: [[4, 148, 176], [5, 1, 81]] },
  { juzNumber: 7, verseCount: 149, ranges: [[5, 82, 120], [6, 1, 110]] },
  { juzNumber: 8, verseCount: 142, ranges: [[6, 111, 165], [7, 1, 87]] },
  { juzNumber: 9, verseCount: 159, ranges: [[7, 88, 206], [8, 1, 40]] },
  { juzNumber: 10, verseCount: 127, ranges: [[8, 41, 75], [9, 1, 92]] },
  { juzNumber: 11, verseCount: 151, ranges: [[9, 93, 129], [10, 1, 109], [11, 1, 5]] },
  { juzNumber: 12, verseCount: 170, ranges: [[11, 6, 123], [12, 1, 52]] },
  { juzNumber: 13, verseCount: 154, ranges: [[12, 53, 111], [13, 1, 43], [14, 1, 52]] },
  { juzNumber: 14, verseCount: 227, ranges: [[15, 1, 99], [16, 1, 128]] },
  { juzNumber: 15, verseCount: 185, ranges: [[17, 1, 111], [18, 1, 74]] },
  { juzNumber: 16, verseCount: 269, ranges: [[18, 75, 110], [19, 1, 98], [20, 1, 135]] },
  { juzNumber: 17, verseCount: 190, ranges: [[21, 1, 112], [22, 1, 78]] },
  { juzNumber: 18, verseCount: 202, ranges: [[23, 1, 118], [24, 1, 64], [25, 1, 20]] },
  { juzNumber: 19, verseCount: 339, ranges: [[25, 21, 77], [26, 1, 227], [27, 1, 55]] },
  { juzNumber: 20, verseCount: 171, ranges: [[27, 56, 93], [28, 1, 88], [29, 1, 45]] },
  { juzNumber: 21, verseCount: 178, ranges: [[29, 46, 69], [30, 1, 60], [31, 1, 34], [32, 1, 30], [33, 1, 30]] },
  { juzNumber: 22, verseCount: 169, ranges: [[33, 31, 73], [34, 1, 54], [35, 1, 45], [36, 1, 27]] },
  { juzNumber: 23, verseCount: 357, ranges: [[36, 28, 83], [37, 1, 182], [38, 1, 88], [39, 1, 31]] },
  { juzNumber: 24, verseCount: 175, ranges: [[39, 32, 75], [40, 1, 85], [41, 1, 46]] },
  { juzNumber: 25, verseCount: 246, ranges: [[41, 47, 54], [42, 1, 53], [43, 1, 89], [44, 1, 59], [45, 1, 37]] },
  { juzNumber: 26, verseCount: 195, ranges: [[46, 1, 35], [47, 1, 38], [48, 1, 29], [49, 1, 18], [50, 1, 45], [51, 1, 30]] },
  { juzNumber: 27, verseCount: 399, ranges: [[51, 31, 60], [52, 1, 49], [53, 1, 62], [54, 1, 55], [55, 1, 78], [56, 1, 96], [57, 1, 29]] },
  { juzNumber: 28, verseCount: 137, ranges: [[58, 1, 22], [59, 1, 24], [60, 1, 13], [61, 1, 14], [62, 1, 11], [63, 1, 11], [64, 1, 18], [65, 1, 12], [66, 1, 12]] },
  { juzNumber: 29, verseCount: 431, ranges: [[67, 1, 30], [68, 1, 52], [69, 1, 52], [70, 1, 44], [71, 1, 28], [72, 1, 28], [73, 1, 20], [74, 1, 56], [75, 1, 40], [76, 1, 31], [77, 1, 50]] },
  { juzNumber: 30, verseCount: 564, ranges: [[78, 1, 40], [79, 1, 46], [80, 1, 42], [81, 1, 29], [82, 1, 19], [83, 1, 36], [84, 1, 25], [85, 1, 22], [86, 1, 17], [87, 1, 19], [88, 1, 26], [89, 1, 30], [90, 1, 20], [91, 1, 15], [92, 1, 21], [93, 1, 11], [94, 1, 8], [95, 1, 8], [96, 1, 19], [97, 1, 5], [98, 1, 8], [99, 1, 8], [100, 1, 11], [101, 1, 11], [102, 1, 8], [103, 1, 3], [104, 1, 9], [105, 1, 5], [106, 1, 4], [107, 1, 7], [108, 1, 3], [109, 1, 6], [110, 1, 3], [111, 1, 5], [112, 1, 4], [113, 1, 5], [114, 1, 6]] },
] as const

export const QURAN_FOUNDATION_DEFAULT_TOTAL_VERSES = 6236

export type PassageRange = {
  surahFrom: number
  ayahFrom: number
  surahTo: number
  ayahTo: number
}

export function isValidPassageRange(range: PassageRange): boolean {
  return Number.isInteger(range.surahFrom) && Number.isInteger(range.surahTo) &&
    Number.isInteger(range.ayahFrom) && Number.isInteger(range.ayahTo) &&
    range.surahFrom >= 1 && range.surahTo <= 114 && range.surahFrom <= range.surahTo &&
    range.ayahFrom >= 1 && range.ayahTo >= 1 &&
    (range.surahFrom !== range.surahTo || range.ayahFrom <= range.ayahTo)
}

export function mapPassageToJuz(range: PassageRange): Array<{ juzNumber: number; verseKeys: string[] }> {
  if (!isValidPassageRange(range)) return []
  const mapped: Array<{ juzNumber: number; verseKeys: string[] }> = []
  for (const juz of QURAN_FOUNDATION_DEFAULT_JUZS) {
    const verseKeys: string[] = []
    for (const [surahId, firstAyah, lastAyah] of juz.ranges) {
      if (surahId < range.surahFrom || surahId > range.surahTo) continue
      const start = surahId === range.surahFrom ? Math.max(firstAyah, range.ayahFrom) : firstAyah
      const end = surahId === range.surahTo ? Math.min(lastAyah, range.ayahTo) : lastAyah
      for (let ayah = start; ayah <= end; ayah += 1) verseKeys.push(surahId + ':' + ayah)
    }
    if (verseKeys.length) mapped.push({ juzNumber: juz.juzNumber, verseKeys })
  }
  return mapped
}
