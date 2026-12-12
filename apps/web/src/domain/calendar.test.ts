import { describe, expect, it } from 'vitest';
import { shiftCalendarAnchor } from './calendar';

describe('shiftCalendarAnchor', () => {
  it('clamps end-of-month dates instead of skipping February', () => {
    expect(shiftCalendarAnchor(new Date(2026, 0, 31), 1, 'monthly')).toEqual(new Date(2026, 1, 28));
    expect(shiftCalendarAnchor(new Date(2024, 0, 31), 1, 'monthly')).toEqual(new Date(2024, 1, 29));
  });
  it('moves backwards from the 31st into the previous month safely', () => {
    expect(shiftCalendarAnchor(new Date(2026, 2, 31), -1, 'monthly')).toEqual(new Date(2026, 1, 28));
  });
  it('preserves the weekday when shifting by weeks', () => {
    expect(shiftCalendarAnchor(new Date(2026, 11, 12), 1, 'weekly')).toEqual(new Date(2026, 11, 19));
  });
});
