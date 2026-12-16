import test from 'node:test'
import assert from 'node:assert/strict'
import { assertNoHorizontalOverflow } from './responsive-geometry.mjs'

test('the responsive width gate accepts an exact 390px fit',()=>{
  assert.equal(assertNoHorizontalOverflow(390,390),true)
})

test('a deliberate 1px overflow at 390px fails the same document-width gate',()=>{
  assert.throws(()=>assertNoHorizontalOverflow(391,390),/horizontal overflow/)
})
