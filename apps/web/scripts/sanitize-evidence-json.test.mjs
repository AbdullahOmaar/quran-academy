import test from 'node:test'
import assert from 'node:assert/strict'
import { sanitizeText,sanitizeValue } from './sanitize-evidence-json.mjs'

test('evidence JSON sanitizer redacts credential-bearing keys recursively',()=>{
 const result=sanitizeValue({access_token:'abc',nested:{Authorization:'Bearer abc',ordinaryId:'lesson-123'}})
 assert.equal(result.access_token,'[REDACTED]')
 assert.equal(result.nested.Authorization,'[REDACTED]')
 assert.equal(result.nested.ordinaryId,'lesson-123')
})
test('evidence JSON sanitizer redacts sensitive URL query values and bearer/JWT strings',()=>{
 const result=sanitizeText('https://example.test/cb?code=abc&view=390 Bearer super-secret')
 assert.match(result,/code=\[REDACTED\]/)
 assert.match(result,/view=390/)
 assert.match(result,/Bearer \[REDACTED\]/)
 assert.equal(sanitizeText('eyJabcdefgh.abcdefgh.abcdefgh'),'[REDACTED_JWT]')
})
