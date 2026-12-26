export type StudentMonthlySummaryImageInput = {
  monthLabel: string
  completedDays: number
  completedAmounts: Array<{ unit: string; amount: number }>
  assessments: number
  averageScore: number | null
  errors: number
}

const escapeXml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

const amount = (value: number) => Number.isFinite(value) ? Math.max(0, value).toLocaleString('en-US') : '0'

export function buildStudentMonthlySummarySvg(input: StudentMonthlySummaryImageInput, language: 'ar' | 'en' = 'ar'): string {
  const english = language === 'en'
  const title = english ? 'Your month with Wird' : 'شهرك في وِرد'
  const subtitle = english ? 'A quiet summary of your recorded learning' : 'ملخص هادئ من إنجازاتك المسجلة'
  const days = english ? 'Completed days' : 'أيام مكتملة'
  const assessments = english ? 'Teacher assessments' : 'تقييمات المعلم'
  const average = english ? 'Average score' : 'متوسط التقييم'
  const errors = english ? 'Recorded errors' : 'أخطاء مسجلة'
  const empty = english ? 'No completed amount recorded' : 'لا يوجد مقدار منجز مسجل'
  const units: Record<string, string> = english
    ? { ayah: 'ayahs', page: 'pages', juz: 'juz', minute: 'minutes' }
    : { ayah: 'آية', page: 'صفحة', juz: 'جزء', minute: 'دقيقة' }
  const amounts = input.completedAmounts
    .filter(item => Number.isFinite(item.amount) && item.amount > 0)
    .map(item => `${amount(item.amount)} ${units[item.unit] || escapeXml(item.unit)}`)
  const completed = amounts.length ? amounts.join('  •  ') : empty
  const avg = input.averageScore === null || !Number.isFinite(input.averageScore)
    ? (english ? 'Not available' : 'غير متاح')
    : input.averageScore.toFixed(1)
  const month = escapeXml(input.monthLabel)
  const direction = english ? 'ltr' : 'rtl'
  const anchor = english ? 'start' : 'end'
  const metric = (x: number, y: number, label: string, value: string, sub: string) => {
    const textX = english ? x + 30 : x + 380
    return `<g><rect x="${x}" y="${y}" width="410" height="190" rx="26" fill="#fffdf8" stroke="#e4dfd2" stroke-width="2"/><text x="${textX}" y="${y + 52}" text-anchor="${anchor}" font-size="27" fill="#66766c">${escapeXml(label)}</text><text x="${textX}" y="${y + 112}" text-anchor="${anchor}" font-size="48" font-weight="700" fill="#183d35">${escapeXml(value)}</text><text x="${textX}" y="${y + 154}" text-anchor="${anchor}" font-size="20" fill="#718078">${escapeXml(sub)}</text></g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" direction="${direction}">
  <rect width="1080" height="1350" fill="#f4f1e8"/>
  <rect x="34" y="34" width="1012" height="1282" rx="42" fill="#173d35"/>
  <path d="M80 80h920" stroke="#c8a66d" stroke-width="3" opacity=".9"/>
  <circle cx="540" cy="176" r="42" fill="#c8a66d" opacity=".18"/>
  <path d="M522 153h36v46h-36z" rx="4" fill="none" stroke="#e2c58e" stroke-width="3"/>
  <path d="M540 153v46m-18-36h36" stroke="#e2c58e" stroke-width="2"/>
  <text x="540" y="292" text-anchor="middle" font-family="Noto Naskh Arabic, Amiri, sans-serif" font-size="58" font-weight="700" fill="#fffdf8">${escapeXml(title)}</text>
  <text x="540" y="352" text-anchor="middle" font-family="Noto Naskh Arabic, Amiri, sans-serif" font-size="25" fill="#d9e2d9">${escapeXml(subtitle)}</text>
  <text x="540" y="426" text-anchor="middle" font-family="Noto Naskh Arabic, Amiri, sans-serif" font-size="31" font-weight="700" fill="#e2c58e">${month}</text>
  ${metric(100, 500, days, amount(input.completedDays), english ? 'From your saved plan days' : 'من أيام خطتك المحفوظة')}
  ${metric(570, 500, assessments, amount(input.assessments), english ? 'Saved teacher assessments' : 'تقييمات المعلم المحفوظة')}
  ${metric(100, 720, average, avg, english ? 'Only when a score exists' : 'عند توفر درجة مسجلة فقط')}
  ${metric(570, 720, errors, amount(input.errors), english ? 'Recorded recitation errors' : 'أخطاء تسميع مسجلة')}
  <rect x="100" y="950" width="880" height="190" rx="26" fill="#204b41" stroke="#4b7163" stroke-width="2"/>
  <text x="540" y="1010" text-anchor="middle" font-family="Noto Naskh Arabic, Amiri, sans-serif" font-size="25" fill="#d9e2d9">${english ? 'Completed amount' : 'المقدار المنجز'}</text>
  <text x="540" y="1080" text-anchor="middle" font-family="Noto Naskh Arabic, Amiri, sans-serif" font-size="25" font-weight="700" fill="#fffdf8">${escapeXml(completed)}</text>
  <text x="540" y="1228" text-anchor="middle" font-family="Noto Naskh Arabic, Amiri, sans-serif" font-size="20" fill="#d9e2d9">${english ? 'Your progress, based on saved records' : 'تقدمك كما تسجله بياناتك المحفوظة'}</text>
  </svg>`
}

export async function createStudentMonthlySummaryPng(
  input: StudentMonthlySummaryImageInput,
  language: 'ar' | 'en' = 'ar',
): Promise<Blob> {
  const svg = buildStudentMonthlySummarySvg(input, language)
  const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('Could not render the monthly summary image'))
      image.src = source
    })
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 1350
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image rendering is unavailable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not export the monthly summary image')), 'image/png')
    })
  } finally {
    URL.revokeObjectURL(source)
  }
}
