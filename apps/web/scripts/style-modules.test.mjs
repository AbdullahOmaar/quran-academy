import assert from 'node:assert/strict'
import { test } from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readStyleSource } from './style-source.mjs'

const scriptDir=path.dirname(fileURLToPath(import.meta.url))
const appRoot=path.resolve(scriptDir,'..')

test('ordered CSS modules preserve the complete legacy stylesheet',()=>{
  const entry=fs.readFileSync(path.join(appRoot,'src/styles.css'),'utf8')
  const names=[...entry.matchAll(/@import\s+['"]\.\/styles\/([^'"]+)['"]\s*;/g)].map(match=>match[1])
  assert.equal(names.length,6,'all ordered style modules must be imported')
  const moduleContents=names.map(name=>fs.readFileSync(path.join(appRoot,'src/styles',name),'utf8'))
  assert.equal(readStyleSource(),moduleContents.join(''),'source reader must preserve cascade order without omissions')
  assert.ok(readStyleSource().includes('.mobile-bottom-nav{display:none}'),'global shell styles remain present')
  assert.ok(readStyleSource().includes('OS-223'),'Bottom Sheet contracts remain present')
  const largest=Math.max(...names.map(name=>fs.statSync(path.join(appRoot,'src/styles',name)).size))
  assert.ok(largest<40000,'largest style module should be focused; got '+largest)
  assert.ok(Buffer.byteLength(entry,'utf8')<1200,'styles.css remains a small ordered entry point')
})
