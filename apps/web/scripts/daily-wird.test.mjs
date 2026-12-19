import test from 'node:test';
import assert from 'node:assert/strict';
import { getDailyWirdBuckets } from '../src/lib/daily-wird.js';

const now = new Date('2026-12-19T12:00:00.000Z');
const row = (id, r, d, approvalStatus = 'approved') => ({ id, r, d, approvalStatus });
test('daily Wird groups only approved memorization and revision records by recency', () => {
  const result = getDailyWirdBuckets([
    row('new', 'memorization', '2026-12-18T10:00:00.000Z'),
    row('near', 'revision', '2026-12-01T10:00:00.000Z'),
    row('far', 'revision', '2026-11-01T10:00:00.000Z'),
    row('pending', 'memorization', '2026-12-19T10:00:00.000Z', 'pending'),
    row('rejected', 'revision', '2026-10-01T10:00:00.000Z', 'rejected')
  ], now);
  assert.deepEqual(result.fresh.map(x => x.id), ['new']);
  assert.deepEqual(result.near.map(x => x.id), ['near']);
  assert.deepEqual(result.far.map(x => x.id), ['far']);
});
test('daily Wird never invents a range when records are missing or dates are invalid', () => {
  const result = getDailyWirdBuckets([row('bad-date', 'memorization', 'not-a-date'), row('pending', 'revision', '2026-12-01', 'pending')], now);
  assert.deepEqual(result, { fresh: [], near: [], far: [] });
});
test('daily Wird uses calendar-day boundaries and caps fresh memorization at seven days', () => {
  const result = getDailyWirdBuckets([
    row('today', 'memorization', '2026-12-19T01:00:00.000Z'),
    row('seven', 'memorization', '2026-12-12T01:00:00.000Z'),
    row('eight', 'memorization', '2026-12-11T01:00:00.000Z'),
    row('thirty', 'revision', '2026-11-19T01:00:00.000Z'),
    row('thirty-one', 'revision', '2026-11-18T01:00:00.000Z')
  ], now);
  assert.deepEqual(result.fresh.map(x => x.id), ['today', 'seven']);
  assert.deepEqual(result.near.map(x => x.id), ['thirty']);
  assert.deepEqual(result.far.map(x => x.id), ['thirty-one']);
});
