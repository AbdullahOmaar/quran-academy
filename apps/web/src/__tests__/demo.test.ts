import { describe, expect, it } from 'vitest';
import { halaqat, students, teachers } from '../data/demo';

describe('academy demo data', () => {
  it('students belong to known halaqat with sane progress', () => {
    const names = new Set(halaqat.map((h) => h.name));
    for (const s of students) {
      expect(names.has(s.halaqa)).toBe(true);
      expect(s.progress).toBeGreaterThanOrEqual(0);
      expect(s.progress).toBeLessThanOrEqual(100);
    }
  });
  it('halaqa attendance never exceeds roster', () => {
    for (const h of halaqat) expect(h.attendanceDone).toBeLessThanOrEqual(h.students);
    expect(teachers.length).toBeGreaterThan(0);
  });
});
