import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync('../../supabase/functions/admin-create-member/index.ts', 'utf8')

test('member provisioning accepts only active product roles', () => {
  assert.match(source, /role !== "student" && role !== "teacher"/)
  assert.match(source, /Guardian accounts are retired from the product/)
  assert.match(source, /Unsupported account role\./)
  assert.doesNotMatch(source, /role === "guardian"|role === 'guardian'/)
  assert.doesNotMatch(source, /student_guardians|guardians/)
})

test('provisioning role selection cannot fall through to a guardian table', () => {
  assert.match(source, /const table = role === "student" \? "students" : "teachers"/)
  assert.doesNotMatch(source, /: "guardians"/)
})
