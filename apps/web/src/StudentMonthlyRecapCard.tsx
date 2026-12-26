import { useRef, useState } from 'react'

type MonthlyRecap = {
  monthKey: string
  completedDays: number
  completedAmount: number
  unit: string
  assessments: number
  averageScore: number | null
}

type Props = MonthlyRecap

const ar = (arabic: string, english: string) => document.documentElement.lang === 'en' ? english : arabic
const numberLabel = (value: number) => new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-US' : 'ar-EG', { maximumFractionDigits: 1 }).format(value)
const xmlEntities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
const xml = (value: string) => value.replace(/[&<>"']/g, char => xmlEntities[char] || char)

function monthLabel(monthKey: string): string {
  const date = new Date(monthKey + '-01T12:00:00.000Z')
  if (!Number.isFinite(date.getTime())) return monthKey
  return date.toLocaleDateString(document.documentElement.lang === 'en' ? 'en-US' : 'ar-EG', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function paletteFrom(element: HTMLElement | null) {
  if (!element) return { paper: '#fffefa', deep: '#193d3b', line: '#d8d5cb', muted: '#68736e' }
  const style = getComputedStyle(element)
  return {
    paper: style.backgroundColor || '#fffefa',
    deep: style.color || '#193d3b',
    line: style.borderColor || '#d8d5cb',
    muted: style.getPropertyValue('--muted').trim() || '#68736e',
  }
}

function buildSvg(data: MonthlyRecap, palette: ReturnType<typeof paletteFrom>): string {
  const english = document.documentElement.lang === 'en'
  const title = english ? 'Your month with Wird' : 'شهرك في وِرد'
  const subtitle = english ? 'A personal summary from your academy records' : 'ملخص شخصي من سجلات الأكاديمية'
  const month = monthLabel(data.monthKey)
  const metrics = [
    { label: english ? 'Completed days' : 'أيام مكتملة', value: numberLabel(data.completedDays) },
    { label: english ? 'Completed amount' : 'مقدار الورد المنجز', value: numberLabel(data.completedAmount) + ' ' + data.unit },
    { label: english ? 'Assessments' : 'التقييمات', value: numberLabel(data.assessments) },
    ...(data.averageScore === null ? [] : [{ label: english ? 'Average assessment' : 'متوسط التقييم', value: numberLabel(data.averageScore) }]),
  ]
  const cards = metrics.map((item, index) => {
    const x = index % 2 === 0 ? 140 : 620
    const y = index < 2 ? 500 : 820
    return `<rect x="${x}" y="${y}" width="440" height="250" rx="28" fill="${xml(palette.paper)}" stroke="${xml(palette.line)}" stroke-width="3"/><text x="${x + 390}" y="${y + 92}" text-anchor="end" font-size="34" fill="${xml(palette.muted)}">${xml(item.label)}</text><text x="${x + 390}" y="${y + 178}" text-anchor="end" font-size="54" font-weight="700" fill="${xml(palette.deep)}">${xml(item.value)}</text>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1400" viewBox="0 0 1200 1400"><rect width="1200" height="1400" fill="${xml(palette.paper)}"/><rect x="70" y="70" width="1060" height="1260" rx="48" fill="${xml(palette.paper)}" stroke="${xml(palette.line)}" stroke-width="3"/><path d="M118 70h964a48 48 0 0 1 48 48v250H70V118a48 48 0 0 1 48-48z" fill="#193d3b"/><text x="1030" y="190" text-anchor="end" font-size="62" font-weight="700" fill="#ffffff" direction="rtl">${xml(title)}</text><text x="1030" y="258" text-anchor="end" font-size="30" fill="#f2ead6" direction="rtl">${xml(subtitle)}</text><text x="1030" y="420" text-anchor="end" font-size="40" font-weight="600" fill="${xml(palette.deep)}" direction="rtl">${xml(month)}</text>${cards}<text x="1030" y="1230" text-anchor="end" font-size="26" fill="${xml(palette.muted)}" direction="rtl">${xml(english ? 'Based only on saved academy records' : 'الأرقام من السجلات المحفوظة فقط')}</text><text x="1030" y="1280" text-anchor="end" font-size="22" fill="${xml(palette.muted)}" direction="rtl">${xml(english ? 'Shared only when you choose to share' : 'لا تتم المشاركة إلا باختيارك')}</text></svg>`
}

async function createPng(data: MonthlyRecap, palette: ReturnType<typeof paletteFrom>): Promise<File> {
  const svg = buildSvg(data, palette)
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('image-render-failed'))
      image.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 1400
    const context = canvas.getContext('2d')
    if (!context) throw new Error('canvas-unavailable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(value => value ? resolve(value) : reject(new Error('png-export-failed')), 'image/png')
    })
    return new File([blob], `wird-monthly-recap-${data.monthKey}.png`, { type: 'image/png' })
  } finally {
    URL.revokeObjectURL(url)
  }
}

function download(file: File) {
  const url = URL.createObjectURL(file)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = file.name
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1200)
}

export default function StudentMonthlyRecapCard(data: Props) {
  const previewRef = useRef<HTMLDivElement>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const month = monthLabel(data.monthKey)
  const unitLabel = data.unit
  const metrics = [
    { label: ar('أيام مكتملة','Completed days'), value: numberLabel(data.completedDays) },
    { label: ar('الورد المنجز','Completed amount'), value: numberLabel(data.completedAmount) + ' ' + unitLabel },
    { label: ar('التقييمات','Assessments'), value: numberLabel(data.assessments) },
    ...(data.averageScore === null ? [] : [{ label: ar('متوسط التقييم','Average assessment'), value: numberLabel(data.averageScore) }]),
  ]

  async function handleDownload() {
    setBusy(true)
    setStatus('')
    try {
      const file = await createPng(data, paletteFrom(previewRef.current))
      download(file)
      setStatus(ar('تم تجهيز صورة الشهر وتنزيلها.','Your monthly image was created and downloaded.'))
    } catch {
      setStatus(ar('تعذر تجهيز الصورة على هذا الجهاز. جرّب متصفحًا أحدث.','Could not create the image on this device. Try a newer browser.'))
    } finally {
      setBusy(false)
    }
  }

  async function handleShare() {
    setBusy(true)
    setStatus('')
    try {
      const file = await createPng(data, paletteFrom(previewRef.current))
      const shareData: ShareData = { files: [file], title: ar('شهرك في وِرد','Your month with Wird'), text: ar('ملخص من سجلات الأكاديمية.','A summary from academy records.') }
      if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare(shareData)) {
        await navigator.share(shareData)
        setStatus(ar('تم فتح المشاركة بناءً على اختيارك.','Share sheet opened at your request.'))
      } else {
        download(file)
        setStatus(ar('المشاركة بالملفات غير مدعومة هنا؛ تم تنزيل الصورة بدلًا منها.','File sharing is unavailable here; the image was downloaded instead.'))
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') setStatus(ar('ألغيت المشاركة. لم يتم إرسال شيء.','Sharing was cancelled. Nothing was sent.'))
      else setStatus(ar('تعذرت المشاركة الآن. يمكنك تنزيل الصورة بدلًا منها.','Sharing is unavailable. You can download the image instead.'))
    } finally {
      setBusy(false)
    }
  }

  return <section style={{ display: 'grid', gap: 10 }} aria-label={ar('صورة ملخص الشهر','Monthly recap image')}>
    <div ref={previewRef} style={{ border: '1px solid var(--line)', borderRadius: 16, padding: 16, background: 'var(--paper,#fffefa)', color: 'var(--deep,#193d3b)', display: 'grid', gap: 12, minWidth: 0 }}>
      <div style={{ borderRadius: 12, padding: 16, background: 'var(--deep,#193d3b)', color: '#fff', display: 'grid', gap: 5 }}>
        <strong style={{ fontSize: 19 }}>{ar('شهرك في وِرد','Your month with Wird')}</strong>
        <span style={{ fontSize: 13, opacity: .88 }}>{month}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 8 }}>
        {metrics.map(item => <div key={item.label} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: 10, minWidth: 0 }}>
          <small style={{ display: 'block', color: 'var(--muted)', fontSize: 11 }}>{item.label}</small>
          <strong style={{ display: 'block', marginTop: 4, overflowWrap: 'anywhere' }}>{item.value}</strong>
        </div>)}
      </div>
      <small style={{ color: 'var(--muted)', fontSize: 11 }}>{ar('من سجلات الأكاديمية المحفوظة فقط. المشاركة لا تتم إلا باختيارك.','Based only on saved academy records. Nothing is shared unless you choose to.')}</small>
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button type="button" className="btn outline" disabled={busy} onClick={() => void handleDownload()}>{busy ? ar('جارٍ التجهيز…','Preparing…') : ar('تحميل صورة الشهر','Download monthly image')}</button>
      <button type="button" className="btn primary" disabled={busy} onClick={() => void handleShare()}>{ar('مشاركة الصورة','Share image')}</button>
    </div>
    {status && <p role="status" aria-live="polite" style={{ margin: 0, color: 'var(--muted)', fontSize: 12 }}>{status}</p>}
  </section>
}
