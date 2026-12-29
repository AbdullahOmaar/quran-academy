import assert from 'node:assert/strict';
import test from 'node:test';
import { parseStrictPersistedInstant } from '../src/lib/strict-persisted-instant.mjs';

test('accepts explicit UTC, numeric-offset and fractional-second instants',()=>{
  assert.equal(parseStrictPersistedInstant('2026-12-29T09:00:00Z'),Date.parse('2026-12-29T09:00:00Z'));
  assert.equal(parseStrictPersistedInstant('2026-12-29T11:00:00+02:00'),Date.parse('2026-12-29T11:00:00+02:00'));
  assert.equal(parseStrictPersistedInstant('2026-12-29T09:00:00.123456Z'),Date.parse('2026-12-29T09:00:00.123456Z'));
});

test('equivalent explicit offsets resolve to the same instant',()=>{
  assert.equal(
    parseStrictPersistedInstant('2026-12-29T11:00:00+02:00'),
    parseStrictPersistedInstant('2026-12-29T09:00:00Z')
  );
});

test('rejects impossible Gregorian dates instead of allowing Date.parse normalization',()=>{
  for(const value of [
    '2026-02-30T09:00:00Z',
    '2026-04-31T09:00:00Z',
    '2025-02-29T09:00:00Z',
    '2026-13-01T09:00:00Z',
    '2026-00-01T09:00:00Z'
  ])assert.equal(parseStrictPersistedInstant(value),null,value);
  assert.notEqual(parseStrictPersistedInstant('2024-02-29T09:00:00Z'),null);
});

test('rejects invalid clock values and leap seconds',()=>{
  for(const value of [
    '2026-12-29T24:00:00Z',
    '2026-12-29T09:60:00Z',
    '2026-12-29T09:00:60Z'
  ])assert.equal(parseStrictPersistedInstant(value),null,value);
});

test('rejects malformed, out-of-range and unknown numeric offsets',()=>{
  for(const value of [
    '2026-12-29T09:00:00+25:00',
    '2026-12-29T09:00:00+02:60',
    '2026-12-29T09:00:00-00:00',
    '2026-12-29T09:00:00+2:00',
    '2026-12-29T09:00:00+0200'
  ])assert.equal(parseStrictPersistedInstant(value),null,value);
});

test('rejects missing, non-string, malformed and timezone-less values',()=>{
  for(const value of [null,undefined,0,{},'', '2026-12-29', '2026-12-29T09:00:00', '2026-12-29T09:00Z']) {
    assert.equal(parseStrictPersistedInstant(value),null,String(value));
  }
});
