import { spawn } from 'node:child_process'
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(scriptDir, '..')
const output = path.resolve(appRoot, 'artifacts/qps-locale-browser')
const origin = 'http://127.0.0.1:4174'
const widths = [390, 1440]
const errors = []
fs.mkdirSync(output, { recursive: true })

const productionIndex = path.join(appRoot, 'dist/index.html')
const productionPreview = path.join(appRoot, 'dist/qps-preview.html')
if (!fs.existsSync(productionIndex)) throw new Error('Production build output is missing before qps exclusion check.')
if (fs.existsSync(productionPreview)) throw new Error('Test-only qps preview leaked into the production dist output.')

const server = spawn(process.execPath, [
  path.join(appRoot, 'node_modules/vite/bin/vite.js'),
  '--host', '127.0.0.1',
  '--port', '4174',
  '--strictPort'
], { cwd: appRoot, stdio: ['ignore', 'pipe', 'pipe'] })

let serverOutput = ''
server.stdout.on('data', chunk => { serverOutput += chunk.toString() })
server.stderr.on('data', chunk => { serverOutput += chunk.toString() })

const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
const waitForServer = async () => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) throw new Error('QPS Vite server exited early: ' + serverOutput)
    try {
      const response = await fetch(origin + '/qps-preview.html')
      if (response.ok) return
    } catch {}
    await delay(400)
  }
  throw new Error('QPS Vite server did not become ready: ' + serverOutput)
}

let browser
try {
  await waitForServer()
  browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push('console: ' + message.text())
  })

  const results = []
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(origin + '/qps-preview.html', { waitUntil: 'networkidle' })
    const result = await page.evaluate(() => {
      const root = document.querySelector('[data-qps-preview="true"]')
      const entries = Array.from(document.querySelectorAll('[data-qps-entry="true"]'))
      const values = entries.map(entry => ({
        key: entry.getAttribute('data-key') || '',
        value: entry.querySelector('[data-qps-value="true"]')?.textContent?.trim() || ''
      }))
      return {
        locale: document.documentElement.dataset.testLocale,
        language: document.documentElement.lang,
        declaredTotal: Number(root?.getAttribute('data-qps-total') || 0),
        renderedTotal: entries.length,
        uniqueKeys: new Set(values.map(item => item.key)).size,
        invalidValues: values.filter(item => !item.value.startsWith('［') || !item.value.endsWith('］') || item.value.length < 3).map(item => item.key),
        emptyKeys: values.filter(item => !item.key).length,
        viewport: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth
      }
    })

    if (result.locale !== 'qps' || result.language !== 'en') throw new Error('The isolated qps preview metadata is incorrect: ' + JSON.stringify(result))
    if (!result.renderedTotal || result.renderedTotal !== result.declaredTotal || result.uniqueKeys !== result.renderedTotal) {
      throw new Error('Not every translation key rendered exactly once: ' + JSON.stringify(result))
    }
    if (result.invalidValues.length || result.emptyKeys) throw new Error('QPS values are missing or not bracketed: ' + JSON.stringify(result))
    if (result.viewport !== width || result.documentWidth > width || result.bodyWidth > width) {
      throw new Error('QPS preview overflows at ' + width + 'px: ' + JSON.stringify(result))
    }
    if (errors.length) throw new Error('QPS browser runtime errors: ' + JSON.stringify(errors))

    const screenshot = path.join(output, 'qps-' + width + '.png')
    await page.screenshot({ path: screenshot, fullPage: true })
    results.push({ ...result, screenshot: path.basename(screenshot) })
  }

  if (errors.length) throw new Error('QPS browser runtime errors: ' + JSON.stringify(errors))
  const summary = {
    status: 'passed',
    locale: 'qps',
    productionLanguages: ['ar', 'en'],
    widths,
    results,
    runtimeErrors: errors,
    productionPreviewEmitted: fs.existsSync(productionPreview)
  }
  fs.writeFileSync(path.join(output, 'qps-locale-browser.json'), JSON.stringify(summary, null, 2) + '\n')
  console.log('WIRD-088 QPS BROWSER PROOF PASS', summary)
} finally {
  if (browser) await browser.close()
  server.kill('SIGTERM')
  await Promise.race([new Promise(resolve => server.once('close', resolve)), delay(3000)])
}
