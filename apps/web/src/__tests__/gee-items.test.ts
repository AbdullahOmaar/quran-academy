import { describe, expect, it } from 'vitest';
import { SERVICES } from '../screens/Demo';
import { SURAHS } from '../screens/Shell';
import { tokens } from '../tokens';

describe('Gee admin items 2 and 3', () => {
  it('six services exactly', () => {
    expect(SERVICES).toEqual(['تحفيظ', 'أحكام', 'مخارج', 'تطبيق عملي', 'نور البيان', 'عربية للأعاجم']);
  });
  it('Quran.com tokens merged', () => {
    expect(tokens.color.interactive).toBe('#17665E');
    expect(tokens.color.primary).toBe('#173F3A');
    expect(tokens.color.canvas).toBe('#F5F5F6');
    expect(SURAHS.length).toBeGreaterThan(0);
  });
});
