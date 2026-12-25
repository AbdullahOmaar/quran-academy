import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const origin = process.env.VISUAL_BASE_URL || process.env.LIVE_VISUAL_BASE_URL || 'https://wirdacademy.pages.dev'
const expectedCommit = process.env.EXPECTED_LIVE_COMMIT || ''
const expectedBundle = process.env.LIVE_EXPECTED_BUNDLE || ''
const output = path.resolve('artifacts/wird-mascot-home-visual')
fs.mkdirSync(output, { recursive: true })
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
const blockedPublicEvents=[]
await page.route('**/*',async route=>{
  const request=route.request()
  const url=new URL(request.url())
  if(url.pathname.endsWith('/rest/v1/rpc/record_public_home_event')){
    blockedPublicEvents.push({method:request.method(),pathname:url.pathname})
    await route.fulfill({status:200,contentType:'application/json',body:'null'})
    return
  }
  await route.continue()
})
const errors = []
page.on('pageerror', error => errors.push(error.message))

async function assertExactLiveRelease() {
  if (!expectedCommit) return { status: 'candidate_preview_or_local', origin }
  if (!/^[0-9a-f]{40}$/i.test(expectedCommit)) throw new Error('Expected a full deployed commit SHA.')
  const response = await page.request.get(origin + '/?__wird_mascot_release=' + expectedCommit + '-' + Date.now(), { timeout: 20000 })
  if (!response.ok()) throw new Error('Live home returned HTTP ' + response.status())
  const html = await response.text()
  const commit = html.match(/<meta\b[^>]*\bname=["']wird-build-commit["'][^>]*\bcontent=["']([0-9a-f]{40})["']/i)?.[1] || ''
  const bundle = html.match(/<script\b[^>]*\bsrc=(["'])(.*?)\1/i)?.[2] || ''
  if (commit !== expectedCommit) throw new Error('Live commit mismatch: expected ' + expectedCommit + ', observed ' + (commit || 'missing'))
  const bundlePath = new URL(bundle, origin).pathname
  if (expectedBundle && bundlePath !== expectedBundle) throw new Error('Live bundle mismatch: expected ' + expectedBundle + ', observed ' + bundlePath)
  const asset = await page.request.get(new URL(bundlePath, origin).toString(), { timeout: 20000 })
  if (!asset.ok()) throw new Error('Exact deployed JavaScript bundle returned HTTP ' + asset.status() + ': ' + bundlePath)
  return { status: 'exact_live_release', commit, bundle: bundlePath, assetStatus: asset.status() }
}

try {
  const release = await assertExactLiveRelease()
  const evidence = []
  for (const width of [390, 1440]) {
    const height = width === 390 ? 844 : 1000
    await page.setViewportSize({ width, height })
    const response = await page.goto(origin + '/?__wird_mascot_home=' + width + '-' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 45000 })
    if (!response || response.status() !== 200) throw new Error('Home did not return HTTP 200 at ' + width + 'px: ' + response?.status())
    await page.locator('.landing-copy h1').waitFor({ state: 'visible', timeout: 20000 })
    const mascot = page.locator('.landing-art .wird-mascot-layered')
    await mascot.waitFor({ state: 'visible', timeout: 20000 })
    await page.waitForFunction(() => {
      const layers = [...document.querySelectorAll('.wird-mascot-layered image')]
      return layers.length >= 8 && layers.every(layer => getComputedStyle(layer).display !== 'none')
    }, null, { timeout: 15000 })
    const initial = await page.evaluate(() => {
      const hero = document.querySelector('.landing-hero')
      const art = document.querySelector('.landing-art')
      const mascot = document.querySelector('.wird-mascot-layered')
      const copy = document.querySelector('.landing-copy')
      const cta = document.querySelector('.landing-copy .hero-cta')
      if (!hero || !art || !mascot || !copy || !cta) throw new Error('Home hero mascot geometry nodes are missing.')
      const rect = node => { const r = node.getBoundingClientRect(); return { left:r.left, right:r.right, top:r.top, bottom:r.bottom, width:r.width, height:r.height } }
      const style = getComputedStyle(mascot)
      const layers = [...mascot.querySelectorAll('image')].map(node => ({ name:node.getAttribute('class'), animation:getComputedStyle(node).animationName, transform:getComputedStyle(node).transform, blend:getComputedStyle(node).mixBlendMode }))
      return {
        width:innerWidth, documentWidth:document.documentElement.scrollWidth,
        heroBackground:getComputedStyle(hero).backgroundImage,
        art:rect(art), mascot:rect(mascot), copy:rect(copy), cta:rect(cta),
        mascotSurface:{backgroundColor:style.backgroundColor,backgroundImage:style.backgroundImage,borderWidth:style.borderWidth,borderRadius:style.borderRadius},
        layers
      }
    })
    if (initial.width !== width || initial.documentWidth > width) throw new Error('Home hero overflows at ' + width + 'px: ' + JSON.stringify(initial))
    if (initial.mascotSurface.backgroundImage !== 'none' || initial.mascotSurface.backgroundColor !== 'rgba(0, 0, 0, 0)' || initial.mascotSurface.borderWidth !== '0px' || initial.mascotSurface.borderRadius !== '0px') {
      throw new Error('Mascot must be a transparent overlay with no card/background: ' + JSON.stringify(initial.mascotSurface))
    }
    if (initial.mascot.right > initial.art.right + 2 || initial.mascot.left < initial.art.left - 30 || initial.mascot.bottom > initial.art.bottom + 12) {
      throw new Error('Mascot escaped the existing art column at ' + width + 'px: ' + JSON.stringify({ art:initial.art,mascot:initial.mascot }))
    }
    if (initial.mascot.right >= initial.copy.left && initial.mascot.left <= initial.copy.right && initial.mascot.bottom >= initial.copy.top && initial.mascot.top <= initial.copy.bottom) {
      throw new Error('Mascot overlaps the hero copy at ' + width + 'px.')
    }
    const motionBefore = Object.fromEntries(['cover','wave','pencil','scarf-tail','scarf-front','eyes','pages'].map(part => [part, initial.layers.find(layer => layer.name?.includes('--' + part))?.transform || 'missing']))
    await page.waitForTimeout(1150)
    const motionAfter = await page.evaluate(() => Object.fromEntries(['cover','wave','pencil','scarf-tail','scarf-front','eyes','pages'].map(part => {
      const layer = document.querySelector('.wird-mascot-layer--' + part)
      return [part, layer ? getComputedStyle(layer).transform : 'missing']
    })))
    const movedParts = Object.keys(motionAfter).filter(part => motionAfter[part] !== motionBefore[part] && motionAfter[part] !== 'missing')
    if (movedParts.length < 4 || !movedParts.includes('cover')) throw new Error('Cover and independent part animations did not produce separate visible transforms at ' + width + 'px: ' + JSON.stringify({ motionBefore,motionAfter }))
    await page.locator('.wird-mascot-layer--eyes').evaluate(node => {
      const animation = node.getAnimations().find(item => item.animationName === 'wird-mascot-blink')
      if (!animation) throw new Error('Eye layer has no independent blink animation.')
      animation.currentTime = Number(animation.effect?.getTiming().duration) * .95
    })
    await page.waitForTimeout(40)
    const blinkScale = await page.locator('.wird-mascot-layer--eyes').evaluate(node => {
      const match = getComputedStyle(node).transform.match(/matrix\(([^)]+)\)/)
      return match ? Number(match[1].split(',')[3]) : 1
    })
    if (!Number.isFinite(blinkScale) || blinkScale > .5) throw new Error('Eye layer did not visibly close during its blink keyframe: ' + blinkScale)
    await page.screenshot({ path:path.join(output, 'home-' + width + '.png'), fullPage:true })
    await page.emulateMedia({ reducedMotion:'reduce' })
    await page.waitForTimeout(100)
    const reduced = await page.locator('.wird-mascot-layered image').evaluateAll(nodes => nodes.map(node => getComputedStyle(node).animationName))
    if (reduced.some(name => name !== 'none')) throw new Error('Reduced-motion preference did not disable all mascot part animations: ' + JSON.stringify(reduced))
    await page.emulateMedia({ reducedMotion:'no-preference' })
    evidence.push({ width, initial, motionBefore, motionAfter, movedParts, blinkScale, reducedMotionAnimations:reduced })
  }
  if (errors.length) throw new Error('Browser runtime errors: ' + JSON.stringify(errors))
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify({ status:'passed', origin, release, productionWrites:0, blockedPublicEvents, evidence, runtimeErrors:errors }, null, 2) + '\n')
  console.log('WIRD MASCOT HOME VISUAL PASS ' + JSON.stringify({ release, widths:evidence.map(item=>item.width), movedParts:evidence.map(item=>item.movedParts) }))
} catch (error) {
  fs.writeFileSync(path.join(output, 'summary.json'), JSON.stringify({ status:'failed', origin, expectedCommit, expectedBundle, runtimeErrors:errors, error:String(error?.stack || error) }, null, 2) + '\n')
  await page.screenshot({ path:path.join(output, 'failure.png'), fullPage:true, timeout:5000 }).catch(() => {})
  throw error
} finally {
  await browser.close()
}
