import test from 'node:test'
import assert from 'node:assert/strict'
import { getMushafKeyboardTarget } from '../src/lib/mushaf-keyboard-navigation.mjs'

test('left/right arrows follow Quran reading order in RTL and LTR', () => {
  assert.equal(getMushafKeyboardTarget(-1, 8, 'ArrowLeft', 'rtl'), 0)
  assert.equal(getMushafKeyboardTarget(2, 8, 'ArrowLeft', 'rtl'), 3)
  assert.equal(getMushafKeyboardTarget(2, 8, 'ArrowRight', 'rtl'), 1)
  assert.equal(getMushafKeyboardTarget(-1, 8, 'ArrowRight', 'ltr'), 0)
  assert.equal(getMushafKeyboardTarget(2, 8, 'ArrowRight', 'ltr'), 3)
  assert.equal(getMushafKeyboardTarget(2, 8, 'ArrowLeft', 'ltr'), 1)
})

test('vertical arrows move through the linear word sequence', () => {
  assert.equal(getMushafKeyboardTarget(2, 8, 'ArrowDown', 'rtl'), 3)
  assert.equal(getMushafKeyboardTarget(2, 8, 'ArrowUp', 'rtl'), 1)
})

test('Home and End select the first and last word', () => {
  assert.equal(getMushafKeyboardTarget(4, 8, 'Home', 'rtl'), 0)
  assert.equal(getMushafKeyboardTarget(4, 8, 'End', 'rtl'), 7)
})

test('navigation clamps at page boundaries and supports first focus', () => {
  assert.equal(getMushafKeyboardTarget(-1, 8, 'ArrowRight', 'rtl'), 7)
  assert.equal(getMushafKeyboardTarget(7, 8, 'ArrowLeft', 'rtl'), 7)
  assert.equal(getMushafKeyboardTarget(0, 8, 'ArrowRight', 'rtl'), 0)
})

test('empty pages, invalid counts and unrelated keys do not create word targets', () => {
  assert.equal(getMushafKeyboardTarget(-1, 0, 'Home', 'rtl'), null)
  assert.equal(getMushafKeyboardTarget(-1, -1, 'ArrowLeft', 'rtl'), null)
  assert.equal(getMushafKeyboardTarget(1, 8, 'Tab', 'rtl'), null)
  assert.equal(getMushafKeyboardTarget(1, 8, 'ArrowLeft', 'vertical'), null)
})
