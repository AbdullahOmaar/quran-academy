import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'

const origin = (process.env.VISUAL_BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '')
const output = path.resolve('artifacts/wird-daily-exercise-e2e')
await fs.mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
const page = await context.newPage()
page.setDefaultTimeout(12000)
page.setDefaultNavigationTimeout(20000)
const runtimeErrors = []
const evidence = { status: 'running', mode: 'local_demo_fixture_only', origin, viewport: 390, steps: [], screenshots: [], runtimeErrors }
page.on('pageerror', error => runtimeErrors.push(error.message))
const record = (step, details = {}) => { evidence.steps.push({ step, ...details }); console.log('PASS daily exercise:', step, details) }
const fail = message => { throw new Error(message) }

async function loginDemo(roleLabel, routeRole) {
  await page.goto(origin + '/login', { waitUntil: 'domcontentloaded' })
  await page.locator('.login-card').waitFor({ state: 'visible' })
  const button = page.locator('.demo-access button').filter({ hasText: roleLabel }).first()
  await button.waitFor({ state: 'visible' })
  await button.click()
  await page.waitForURL(url => url.pathname === '/' + routeRole, { timeout: 12000 })
  await page.locator('.app-topbar .top-actions').waitFor({ state: 'visible' })
  await page.waitForFunction(() => {
    const loader = document.querySelector('.academy-loader')
    return !loader || getComputedStyle(loader).visibility === 'hidden' || getComputedStyle(loader).opacity === '0'
  })
}
async function logoutDemo() {
  await page.locator('.top-avatar-button').click()
  await page.locator('#academy-drawer.sidebar.open').waitFor({ state: 'visible' })
  await page.getByRole('button', { name: /تسجيل الخروج|Sign out/ }).click()
  await page.locator('.login-card').waitFor({ state: 'visible' })
}
async function openLearning(role) {
  await page.evaluate(target => {
    history.pushState({}, '', target)
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }))
  }, '/' + role + '/learning')
  await page.getByRole('heading', { name: /المسابقات والصوتيات والواجبات والتقارير|Contests, recitations, assignments & reports/ }).waitFor({ state: 'visible' })
  await page.getByRole('heading', { name: /حلقة التعلّم|Learning loop/ }).waitFor({ state: 'visible' })
}
async function inspectSheet(sheet, name, requireInternalScroll = false) {
  await sheet.waitFor({ state: 'visible' })
  await page.waitForFunction(element => element.open, await sheet.elementHandle())
  // OS-223 animates the portal disclosure from below the viewport. Wait for the
  // entrance animation to finish before measuring its final fixed geometry; an
  // immediate measurement observes the intentional off-screen start frame.
  await page.waitForFunction(element => element.getAnimations({ subtree: true }).every(animation => animation.playState === 'finished'), await sheet.elementHandle(), { timeout: 5000 })
  const metrics = await sheet.evaluate(element => {
    const form = element.querySelector(':scope > form')
    const nav = document.querySelector('.mobile-bottom-nav')
    const rect = element.getBoundingClientRect()
    const formRect = form?.getBoundingClientRect()
    const navRect = nav?.getBoundingClientRect()
    const style = form ? getComputedStyle(form) : null
    const navPoint = navRect ? document.elementFromPoint(Math.min(innerWidth - 12, navRect.right - 12), navRect.top + Math.min(24, navRect.height / 2)) : null
    return {
      width: innerWidth, documentWidth: document.documentElement.scrollWidth,
      presentation: element.dataset.os223Presentation,
      sheet: { left: rect.left, right: rect.right, width: rect.width, bottom: rect.bottom },
      form: form && style ? { left: formRect.left, right: formRect.right, width: formRect.width, bottom: formRect.bottom, scrollHeight: form.scrollHeight, clientHeight: form.clientHeight, overflowY: style.overflowY, overscroll: style.overscrollBehavior } : null,
      nav: nav && navRect ? { visible: getComputedStyle(nav).display !== 'none' && getComputedStyle(nav).visibility !== 'hidden', top: navRect.top, bottom: navRect.bottom, hit: !!navPoint && (navPoint === nav || nav.contains(navPoint)) } : null,
      bodyOverflow: document.body.style.overflow
    }
  })
  if (metrics.width !== 390 || metrics.documentWidth > 390) fail(name + ' caused horizontal overflow: ' + JSON.stringify(metrics))
  if (Math.abs(metrics.sheet.left) > 1 || Math.abs(metrics.sheet.right - 390) > 1 || Math.abs(metrics.sheet.width - 390) > 1) fail(name + ' is not full-width: ' + JSON.stringify(metrics))
  if (!metrics.form || Math.abs(metrics.form.left) > 1 || Math.abs(metrics.form.right - 390) > 1 || metrics.form.overflowY !== 'auto' || metrics.form.overscroll !== 'contain') fail(name + ' does not use the shared internally-scrollable sheet form: ' + JSON.stringify(metrics))
  if (metrics.presentation === 'page') {
    // Crowded forms intentionally become dedicated page surfaces; the page
    // owns the viewport and the persistent tab bar is hidden by policy.
    if (metrics.nav?.visible) fail(name + ' should use the dedicated page presentation for a crowded form: ' + JSON.stringify(metrics))
  } else if (!metrics.nav?.visible || !metrics.nav.hit || Math.abs(metrics.form.bottom - metrics.nav.top) > 2) {
    fail(name + ' obscures or blocks the persistent bottom navigation: ' + JSON.stringify(metrics))
  }
  if (requireInternalScroll && metrics.form.scrollHeight <= metrics.form.clientHeight + 8) fail(name + ' did not expose an internal scroll area for its long form: ' + JSON.stringify(metrics))
  const filename = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-390.png'
  await page.screenshot({ path: path.join(output, filename), fullPage: false })
  evidence.screenshots.push(filename)
  record(name + ' Bottom Sheet geometry', metrics)
  return sheet
}
async function closeSheet(sheet) {
  await sheet.locator(':scope > summary').click()
  await page.waitForFunction(element => !element.open, await sheet.elementHandle())
}

try {
  await loginDemo('المعلم', 'teacher')
  await openLearning('teacher')
  const ledger = page.locator('section').filter({ has: page.getByRole('heading', { name: 'سجل أخطاء التسميع' }) }).first()
  // Seed fixtures may contain timestamps later than the wall clock. Advance the
  // browser clock beyond the newest existing error so the newly recorded error is
  // deterministically the latest one, without changing production sort behavior.
  const latestSeededErrorAt = await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('ward-learning-loop-v2') || '{}')
    return Math.max(0, ...(saved.data?.errors || []).map(item => Date.parse(item.createdAt) || 0))
  })
  const clockEvidence = await page.evaluate(latest => {
    const NativeDate = Date
    // Keep the mocked clock on the current seeded Cairo date whenever possible.
    // The seed fixture itself is regenerated from seedDate(0); jumping weeks ahead
    // moves that fixture forward too, making its 10:06 Cairo entry later again.
    const offset = Math.max(0, latest + 60 * 1000 - NativeDate.now())
    class FutureDate extends NativeDate {
      constructor(...args) { super(...(args.length ? args : [NativeDate.now() + offset])) }
      static now() { return NativeDate.now() + offset }
    }
    window.Date = FutureDate
    return { latestSeededErrorAt: latest, mockedNow: Date.now(), offsetMs: offset }
  }, latestSeededErrorAt)
  if (clockEvidence.mockedNow <= latestSeededErrorAt) fail('Test clock did not advance beyond the latest seeded learning error: ' + JSON.stringify(clockEvidence))
  record('test clock advances beyond every seeded learning error', clockEvidence)
  const errorTrigger = ledger.getByRole('button', { name: 'تسجيل خطأ جديد' })
  await errorTrigger.waitFor({ state: 'visible' })
  await errorTrigger.click()
  // The portal is mounted at document.body, outside the ledger section. Resolve the
  // newly opened disclosure globally, then validate its actual summary instead of
  // assuming a specific portal text node is included in Playwright's hasText filter.
  await page.waitForFunction(() => document.querySelectorAll('details.form-disclosure[open]').length > 0, null, { timeout: 12000 }).catch(async error => {
    const diagnostic = await page.evaluate(() => ({
      route: location.pathname + location.search,
      openDisclosures: [...document.querySelectorAll('details.form-disclosure')].map(item => ({ open: item.open, presentation: item.getAttribute('data-os223-presentation'), summary: item.querySelector(':scope > summary')?.innerText || '' })),
      trigger: [...document.querySelectorAll('button')].find(item => item.innerText.includes('تسجيل خطأ جديد'))?.outerHTML || null,
      body: (document.body.innerText || '').slice(0, 1000)
    }))
    throw new Error('Recitation error Bottom Sheet did not open after its trigger: ' + JSON.stringify(diagnostic) + '; ' + error.message)
  })
  let errorSheet = page.locator('details.form-disclosure[open]').filter({ hasText: /تسجيل خطأ جديد|Record a recitation error/ }).last()
  if (!(await errorSheet.count())) {
    const openSheets = await page.locator('details.form-disclosure[open]').count()
    throw new Error('A disclosure opened, but it was not the recitation error form; open disclosures=' + openSheets)
  }
  await inspectSheet(errorSheet, 'Recitation error ledger', true)
  const errorForm = errorSheet.locator(':scope > form')
  const selects = errorForm.locator('select')
  await selects.nth(0).selectOption('learning-assessment-youssef')
  const numberInputs = errorForm.locator('input[type="number"]')
  await numberInputs.nth(0).fill('2')
  await numberInputs.nth(1).fill('6')
  await selects.nth(1).selectOption('tajweed')
  await numberInputs.nth(2).fill('3')
  const correctionPlan = 'تدريب موضع المد ثلاث مرات بهدوء، ثم إعادة التسميع دون استعجال.'
  const privateNote = 'ملاحظة خاصة بالمعلم — لا تظهر للطالب.'
  await errorForm.locator('textarea').nth(0).fill(correctionPlan)
  await errorForm.locator('textarea').nth(1).fill('أعد المحاولة بعد مراجعة المد.')
  await errorForm.locator('textarea').nth(2).fill(privateNote)
  await errorForm.getByRole('button', { name: 'حفظ الخطأ' }).click()
  await page.waitForFunction(() => {
    const saved = JSON.parse(localStorage.getItem('ward-learning-loop-v2') || '{}')
    return saved.data?.errors?.some(item => item.surahId === 2 && item.ayahNumber === 6 && item.correctionPlan === 'تدريب موضع المد ثلاث مرات بهدوء، ثم إعادة التسميع دون استعجال.')
  })
  const newError = await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('ward-learning-loop-v2') || '{}')
    return saved.data.errors.find(item => item.surahId === 2 && item.ayahNumber === 6)
  })
  if (!newError?.assessmentId || newError.repeatCount !== 3) fail('The new error was not linked to the expected assessment and repeat count: ' + JSON.stringify(newError))
  record('teacher records an assessment-linked error for student s1', { errorId: newError.id, assessmentId: newError.assessmentId, studentId: 's1', surahId: newError.surahId, ayahNumber: newError.ayahNumber, repeatCount: newError.repeatCount })
  await page.waitForFunction(() => !document.querySelector('details.form-disclosure[data-os223-presentation="sheet"][open]'))

  const daily = page.locator('section').filter({ has: page.getByRole('heading', { name: 'تمرين اليوم' }) }).first()
  await daily.locator('select').selectOption('s1')
  await page.waitForFunction(() => {
    const section = [...document.querySelectorAll('section')].find(item => item.querySelector('h2')?.textContent?.trim() === 'تمرين اليوم')
    const normalized = (section?.innerText || '').replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    return /السورة\s*2/.test(normalized) && /الآية\s*6/.test(normalized)
  }, null, { timeout: 12000 }).catch(async error => {
    const diagnostic = await page.evaluate(() => {
      const section = [...document.querySelectorAll('section')].find(item => item.querySelector('h2')?.textContent?.trim() === 'تمرين اليوم')
      const saved = JSON.parse(localStorage.getItem('ward-learning-loop-v2') || '{}')
      return {
        dailyText: section?.innerText || null,
        dailySelect: section?.querySelector('select')?.value || null,
        assessments: (saved.data?.assessments || []).map(item => ({ id: item.id, studentId: item.studentId })),
        latestErrors: (saved.data?.errors || []).slice(0, 5).map(item => ({ id: item.id, assessmentId: item.assessmentId, surahId: item.surahId, ayahNumber: item.ayahNumber, createdAt: item.createdAt, correctionPlan: item.correctionPlan }))
      }
    })
    throw new Error('Daily exercise did not render the newly recorded latest error suggestion: ' + JSON.stringify(diagnostic) + '; ' + error.message)
  })
  await daily.getByRole('button', { name: 'مراجعة التمرين واعتماده' }).click()
  let exerciseSheet = page.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').filter({ hasText: 'مراجعة التمرين اليومي' }).last()
  await inspectSheet(exerciseSheet, 'Teacher daily exercise approval')
  const exerciseForm = exerciseSheet.locator(':scope > form')
  const suggestedInstructions = await exerciseForm.locator('textarea').inputValue()
  if (!suggestedInstructions.includes(correctionPlan)) fail('Daily exercise suggestion did not reuse the latest error correction plan: ' + suggestedInstructions)
  const due = await page.evaluate(() => {
    const date = new Date(Date.now() + 24 * 60 * 60 * 1000)
    const pad = value => String(value).padStart(2, '0')
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + 'T18:00'
  })
  await exerciseForm.locator('input[type="datetime-local"]').fill(due)
  await exerciseForm.getByRole('button', { name: 'اعتماد وإسناد التمرين' }).click()
  await page.waitForFunction(() => !document.querySelector('details.form-disclosure[data-os223-presentation="sheet"][open]'))
  const assignment = await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('ward-loop1304-learning-v1') || '{}')
    return (saved.homework || []).find(item => item.title?.startsWith('تمرين اليوم:') && item.studentId === 's1' && item.teacherId === 't1')
  })
  if (!assignment?.id || !assignment.instructions?.includes(correctionPlan) || !assignment.dueAt) fail('Teacher approval did not create the expected daily exercise assignment: ' + JSON.stringify(assignment))
  record('teacher approves and assigns the exercise through existing homework', { assignmentId: assignment.id, studentId: assignment.studentId, teacherId: assignment.teacherId, title: assignment.title, dueAt: assignment.dueAt })

  await logoutDemo()
  await loginDemo('الطالب', 'student')
  await openLearning('student')
  await page.waitForFunction(expectedTitle => {
    const normalize = value => value.replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    return normalize(document.body.innerText).includes(normalize(expectedTitle))
  }, assignment.title, { timeout: 12000 })
  const privateVisible = await page.locator('body').innerText()
  if (privateVisible.includes(privateNote)) fail('Private teacher note leaked into the student learning view.')
  const homeworkCard = page.locator('#homework-' + assignment.id)
  await homeworkCard.waitFor({ state: 'visible' })
  const studentHomeworkText = await homeworkCard.innerText()
  if (!studentHomeworkText.includes(correctionPlan)) fail('Student homework card did not expose the approved correction instructions: ' + studentHomeworkText)
  await homeworkCard.getByRole('button', { name: 'تسليم الواجب' }).click()
  let submissionSheet = page.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').filter({ hasText: 'تسليم الواجب' }).last()
  await inspectSheet(submissionSheet, 'Student daily exercise submission')
  await submissionSheet.locator('textarea').fill('راجعت موضع المد ثلاث مرات وأعدت التسميع بهدوء.')
  await submissionSheet.getByRole('button', { name: 'إرسال الواجب' }).click()
  await page.waitForFunction(id => {
    const saved = JSON.parse(localStorage.getItem('ward-loop1304-learning-v1') || '{}')
    const item = (saved.homework || []).find(row => row.id === id)
    return item?.status === 'submitted' && item?.submission?.submissionText === 'راجعت موضع المد ثلاث مرات وأعدت التسميع بهدوء.'
  }, assignment.id)
  record('student sees the assigned exercise and submits a response', { assignmentId: assignment.id, status: 'submitted' })
  
  await logoutDemo()
  await loginDemo('المعلم', 'teacher')
  await openLearning('teacher')
  const teacherHomework = page.locator('#homework-' + assignment.id)
  await teacherHomework.waitFor({ state: 'visible' })
  await teacherHomework.getByText('راجعت موضع المد ثلاث مرات وأعدت التسميع بهدوء.', { exact: true }).waitFor({ state: 'visible' })
  await teacherHomework.getByRole('button', { name: 'مراجعة التسليم' }).click()
  let reviewSheet = page.locator('details.form-disclosure[data-os223-presentation="sheet"][open]').filter({ hasText: 'مراجعة التسليم' }).last()
  await inspectSheet(reviewSheet, 'Teacher homework review')
  await reviewSheet.locator('textarea').fill('أحسنت؛ تم ضبط موضع المد والتسميع واضح.')
  await reviewSheet.getByRole('button', { name: 'اعتماد التسليم' }).click()
  await page.waitForFunction(id => {
    const saved = JSON.parse(localStorage.getItem('ward-loop1304-learning-v1') || '{}')
    const item = (saved.homework || []).find(row => row.id === id)
    return item?.status === 'reviewed' && item?.submission?.feedback === 'أحسنت؛ تم ضبط موضع المد والتسميع واضح.'
  }, assignment.id)
  const final = await page.evaluate(id => {
    const saved = JSON.parse(localStorage.getItem('ward-loop1304-learning-v1') || '{}')
    return (saved.homework || []).find(item => item.id === id)
  }, assignment.id)
  if (final?.submission?.reviews?.at(-1)?.decision !== 'reviewed') fail('Teacher review history was not persisted: ' + JSON.stringify(final))
  record('teacher reviews and approves the student submission', { assignmentId: assignment.id, status: final.status, feedback: final.submission.feedback, reviewCount: final.submission.reviews.length })

  await page.evaluate(() => { history.pushState({}, '', '/teacher/learning'); window.dispatchEvent(new PopStateEvent('popstate', { state: null })) })
  await page.waitForFunction(id => {
    const saved = JSON.parse(localStorage.getItem('ward-loop1304-learning-v1') || '{}')
    return (saved.homework || []).some(item => item.id === id && item.status === 'reviewed')
  }, assignment.id)
  if (runtimeErrors.length) fail('Browser runtime errors: ' + JSON.stringify(runtimeErrors))
  evidence.status = 'passed_fixture'
  evidence.assignmentId = assignment.id
  evidence.errorId = newError.id
  evidence.assessmentId = newError.assessmentId
  evidence.finalStatus = final.status
  evidence.privateTeacherNoteVisibleToStudent = false
  await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify(evidence, null, 2))
  console.log('WIRD DAILY EXERCISE E2E PASSED — error → teacher exercise → student submission → teacher review')
} catch (error) {
  evidence.status = 'failed_fixture'
  evidence.error = String(error?.stack || error)
  await fs.writeFile(path.join(output, 'summary.json'), JSON.stringify(evidence, null, 2))
  console.error('WIRD DAILY EXERCISE E2E FAILED: ' + String(error?.message || error))
  process.exitCode = 1
} finally {
  await context.close()
  await browser.close()
}
