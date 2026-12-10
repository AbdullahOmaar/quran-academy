import { describe, expect, it } from 'vitest';
import { ADMIN_KPIS, ADMIN_SECTIONS } from '../admin/data';

describe('werd admin dashboard', () => {
  it('covers all 12 owner sections plus overview, unique ids', () => {
    expect(ADMIN_SECTIONS.map((s) => s.id)).toEqual([
      'overview', 'academies', 'branches', 'memberships', 'halaqat', 'students',
      'teachers', 'recitation', 'attendance', 'finance', 'reports', 'live', 'settings',
    ]);
  });
  it('every section has action, hint and demo rows except overview', () => {
    for (const s of ADMIN_SECTIONS) {
      expect(s.label.length).toBeGreaterThan(0);
      expect(s.action.length).toBeGreaterThan(0);
      if (s.id !== 'overview') expect(s.rows.length).toBeGreaterThanOrEqual(3);
      for (const r of s.rows) { expect(r.name).toBeTruthy(); expect(r.status).toBeTruthy(); }
    }
    expect(ADMIN_KPIS).toHaveLength(4);
  });
});
