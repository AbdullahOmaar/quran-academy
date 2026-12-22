import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const css=fs.readFileSync(path.resolve('public/internal-nusuk-theme.css'),'utf8')

test('text-bearing compact and lesson heroes do not receive the full-bleed OG watermark',()=>{
  assert.ok(css.includes('.app-shell .compact-focus::before,.app-shell .lesson-detail-hero::before{content:none!important}'))
  assert.ok(!css.includes("background:url('/og-image-v2.jpg') center 24%/cover no-repeat;opacity:.18"))
})

test('hero copy remains in the normal readable surface above the card background',()=>{
  assert.ok(css.includes('.app-shell .compact-focus{padding:20px!important;'))
  assert.ok(css.includes('.app-shell .compact-focus :is(h2,b,strong,.plain-link){color:var(--card-text)!important}'))
  assert.ok(css.includes('.app-shell .compact-focus :is(p,small,span){color:var(--card-muted)!important}'))
})

test('live UI review produces real official Nusuk-to-Wird comparisons instead of self-comparison',()=>{
  const comparison=fs.readFileSync(path.resolve('scripts/compare-nusuk-official-live-390.mjs'),'utf8')
  assert.ok(comparison.includes("const officialAssets={"))
  assert.ok(comparison.includes("'student-light':'app-store-01-home'"))
  assert.ok(comparison.includes("'teacher-dark':'google-play-01'"))
  assert.ok(comparison.includes('official_app_store_and_google_play_assets_only'))
  assert.ok(comparison.includes("'candidate-'+role+'-'+theme+'-390-00-viewport.png'"))
  assert.ok(comparison.includes("'baseline-'+role+'-'+theme+'-390-00-viewport.png'"))
  assert.ok(comparison.includes('const candidate=isPrPreview?previewCandidate:deployedLive'))
  assert.ok(comparison.includes("'Required '+(file===candidate?(isPrPreview?'PR candidate':'deployed live')"))
  assert.ok(comparison.includes('candidateKind:isPrPreview?\'PR preview\':\'deployed live Wird\''))
  assert.ok(comparison.includes('comparisonCount:verified.length'))
  assert.ok(comparison.includes('verified.length!==4'))
  assert.ok(comparison.includes("parityStatus:'not_signed_off'"))
})
