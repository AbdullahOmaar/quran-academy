import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const script=readFileSync(new URL('./wird-28-mascot-state-matrix-390.mjs',import.meta.url),'utf8')
const mascot=readFileSync(new URL('../src/WirdMascot.tsx',import.meta.url),'utf8')
const css=readFileSync(new URL('../src/WirdMascot.css',import.meta.url),'utf8')
const naturalAudit=readFileSync(new URL('./wird-14-28-natural-live-state-audit.mjs',import.meta.url),'utf8')

test('WIRD-28 matrix covers three roles, both themes and all three states',()=>{
 for(const role of ['student','teacher','admin'])assert.ok(script.includes("key:'"+role+"'"))
 for(const theme of ['light','dark'])assert.ok(script.includes("'"+theme+"'"))
 for(const state of ['loading','empty','error'])assert.ok(script.includes("key:'"+state+"'"))
 assert.ok(script.includes('combinations:results.length*3'))
 assert.ok(script.includes('visualCaptures:results.length'))
})

test('WIRD-28 matrix validates the real mascot assets, labels and visible geometry',()=>{
 assert.ok(script.includes('getComputedStyle(element)'))
 assert.ok(script.includes('backgroundImage'))
 assert.ok(script.includes("sourceMascot?.querySelector('.wird-mascot-layered')"))
 assert.ok(script.includes('images[0]?.getAttribute(\'href\')'))
 assert.ok(script.includes('item.layerCount!==8||item.animatedLayers!==7'))
 assert.ok(script.includes('page.request.get'))
 assert.ok(script.includes('getAttribute(\'aria-label\')'))
 assert.ok(script.includes('rect.width')&&script.includes('rect.height'))
 for(const label of ['شخصية وِرد تفكر أثناء التحميل','شخصية وِرد تستريح حتى يظهر المحتوى','شخصية وِرد تنبّه إلى تعذّر إتمام الخطوة'])assert.ok(mascot.includes(label))
})

test('WIRD-28 matrix verifies reduced-motion and emits six 390px captures',()=>{
 assert.ok(script.includes("page.emulateMedia({reducedMotion:'reduce'})"))
 assert.ok(script.includes("reducedAnimations.some(name=>name!=='none')"))
 assert.ok(script.includes("normalAnimation!=='wird-mascot-wave'||normalCoverAnimation!=='wird-mascot-cover'"))
 assert.ok(script.includes("page.emulateMedia({reducedMotion:'no-preference'})"))
 assert.ok(script.includes("role.key+'-'+theme+'-390.png'"))
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'))
 assert.ok(script.includes('summary.json'))
})

test('natural live-state evidence reads the layered SVG source as well as static fallback assets',()=>{
 assert.ok(naturalAudit.includes("node.querySelector('.wird-mascot-layered')"))
 assert.ok(naturalAudit.includes("images[0]?.getAttribute('href')"))
 assert.ok(naturalAudit.includes('layerCount:images.length'))
})

test('WIRD-28 remains local fixture-only and never writes academy data',()=>{
 assert.ok(script.includes('local seeded demo fixture only'))
 assert.ok(script.includes('http://127.0.0.1:4173'))
 assert.doesNotMatch(script,/fetch\(['"]https?:\/\//)
 assert.doesNotMatch(script,/\.insert\(|\.update\(|\.delete\(|\.upsert\(/)
})
