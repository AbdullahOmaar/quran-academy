import { describe, expect, it } from 'vitest';
import { PHASE1_SCREENS } from '../screens/catalog';
describe('phase1 figma catalog', () => {
  it('has 38 unique screens with actions and rows', () => {
    expect(PHASE1_SCREENS).toHaveLength(38);
    expect(new Set(PHASE1_SCREENS.map(s => s.id)).size).toBe(38);
    for (const s of PHASE1_SCREENS) { expect(s.action.length).toBeGreaterThan(0); expect(s.rows.length).toBe(3); }
  });
});
