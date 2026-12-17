import test from 'node:test'
import assert from 'node:assert/strict'
import { dateKey, formatDigits, formatLocaleDigits, formatPendingCount, formatScoreDigits, personInitial, normalizeVerseRange, normalizeJournalText, formatTime, journalDateLabel, formatIntlDate, formatIntlNumber, formatIntlCurrency } from '../src/lib/formatters.ts'

test('date keys use local calendar components and zero padding',()=>{
  assert.equal(dateKey(new Date(2026,11,4,12)), '2026-12-04')
})
test('Arabic digit formatting and pending zero stay consistent',()=>{
  assert.equal(formatDigits('Class 12:30'), 'Class ١٢:٣٠')
  assert.equal(formatPendingCount(0), '٠')
  assert.equal(formatPendingCount(12), '١٢')
  assert.equal(formatTime('09:05'), '٠٩:٠٥')
})
test('locale digit formatting uses Arabic numerals in Arabic and Western numerals in English',()=>{
  assert.equal(formatLocaleDigits('12 · ٤', 'ar'), '١٢ · ٤')
  assert.equal(formatLocaleDigits('12 · ٤', 'en'), '12 · 4')
})
test('score formatting normalizes Arabic and Persian digits to western digits',()=>{
  assert.equal(formatScoreDigits('٤٫٥'), '4٫5')
  assert.equal(formatScoreDigits('۴/۵'), '4/5')
})
test('person initials omit common Arabic honorifics',()=>{
  assert.equal(personInitial('الشيخ أحمد عبد الرحمن'), 'أ')
  assert.equal(personInitial('الأستاذة مريم خالد'), 'م')
})
test('verse ranges normalize order and Arabic-Indic numerals',()=>{
  assert.equal(normalizeVerseRange('البقرة 12-4'), 'البقرة من ٤ إلى ١٢')
  assert.equal(normalizeVerseRange('الفاتحة ۳–۵'), 'الفاتحة من ٣ إلى ٥')
})
test('journal ranges normalize order and all digits',()=>{
  assert.equal(normalizeJournalText('من ١٢-٤، الجزء 2'), 'من ٤ إلى ١٢، الجزء ٢')
})
test('journal dates accept ISO, local numeric, and Arabic month formats',()=>{
  assert.equal(journalDateLabel('2026-12-04'), '٠٤/١٢/٢٠٢٦')
  assert.equal(journalDateLabel('4/12/2026'), '٠٤/١٢/٢٠٢٦')
  assert.equal(journalDateLabel('٤ ديسمبر ٢٠٢٦'), '٠٤/١٢/٢٠٢٦')
  assert.equal(journalDateLabel('invalid'), 'invalid')
})

test('English localization formats verse ranges and homework copy',()=>{
  assert.equal(normalizeVerseRange('الآيات من ١ إلى ٥','en'),'Verses 1–5')
  assert.equal(normalizeJournalText('مراجعة الآيات ١–٥.','en'),'Review verses 1–5.')
  assert.equal(journalDateLabel('2026-12-04','en'),'Dec 4, 2026')
})


test('shared Intl date, number and currency formatters respect the selected locale',()=>{
  assert.equal(formatIntlDate('2026-12-04','en'),new Intl.DateTimeFormat('en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date('2026-12-04T12:00:00Z')))
  assert.equal(formatIntlNumber(12345.6,'en'),new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(12345.6))
  assert.equal(formatIntlCurrency(1250,'USD','en'),new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(1250))
  assert.equal(formatIntlNumber(12345.6,'ar'),new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2}).format(12345.6))
})
