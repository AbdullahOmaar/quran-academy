import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source=readFileSync(new URL('../src/lib/session-utils.ts',import.meta.url),'utf8');

test('persisted session start and end use the strict explicit-zone instant parser',()=>{
  assert.match(source,/import \{ academyLocalDateTimeToUtc, parseStrictPersistedInstant \} from '\.\/timezone'/);
  assert.match(source,/const persisted=parseStrictPersistedInstant\(session\.startsAt\);return persisted!==null\?persisted:academyDateTimeEpoch\(session\.date,session\.time,session\.academyTimezone\)/);
  assert.match(source,/const persisted=parseStrictPersistedInstant\(session\.endsAt\);if\(persisted!==null\)return persisted;const start=sessionStartEpoch\(session\)/);
  assert.doesNotMatch(source,/Date\.parse\(session\.(?:startsAt|endsAt)/);
});

test('invalid persisted start and end metadata preserve the existing academy-local fallback',()=>{
  assert.match(source,/persisted!==null\?persisted:academyDateTimeEpoch\(session\.date,session\.time,session\.academyTimezone\)/);
  assert.match(source,/return Number\.isFinite\(start\)\?start\+Math\.max\(0,Number\(session\.duration\)\|\|0\)\*60000:Number\.NaN/);
  assert.match(source,/if\(!timezone\)return Number\.NaN/);
  assert.match(source,/academyLocalDateTimeToUtc\(date\+'T'\+time,timezone\)/);
});

test('the scheduling window, status and sort policy remain unchanged',()=>{
  assert.match(source,/export function isUpcomingSessionAt/);
  assert.match(source,/return end>now&&\(session\.status==='planned'\|\|start<=now\)/);
  assert.match(source,/\.sort\(\(a,b\)=>sessionStartEpoch\(a\)-sessionStartEpoch\(b\)\)/);
});
