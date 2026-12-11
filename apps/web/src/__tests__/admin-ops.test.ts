import { describe, expect, it } from 'vitest';
import { PACKAGES, SAFEGUARDING_RULES, dueAmount, duesOutstanding, initialDues, reportsCsv } from '../admin/ops';

describe('admin ops: packages, dues, safeguarding, reports', () => {
  it('packages cover individual and group', () => {
    expect(PACKAGES.some((p) => p.mode === 'فردي')).toBe(true);
    expect(PACKAGES.some((p) => p.mode === 'جماعي')).toBe(true);
    expect(PACKAGES.every((p) => p.priceEgp > 0 && p.sessions > 0)).toBe(true);
  });
  it('teacher dues are sessions times rate, outstanding excludes paid', () => {
    expect(dueAmount(initialDues[0])).toBe(42 * 90);
    expect(duesOutstanding(initialDues)).toBe(42 * 90 + 36 * 85);
  });
  it('safeguarding rules and report export exist', () => {
    expect(SAFEGUARDING_RULES.length).toBeGreaterThanOrEqual(5);
    expect(reportsCsv()).toContain('الحضور الشهري');
  });
});
