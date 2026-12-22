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
