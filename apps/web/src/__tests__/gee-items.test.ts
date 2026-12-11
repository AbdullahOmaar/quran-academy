import { describe, expect, it } from 'vitest';
import { SERVICES } from '../screens/Demo';
import { SURAHS } from '../screens/Shell';
import { tokens } from '../tokens';

describe('Gee admin items 2 and 3', () => {
  it('six services exactly', () => {
    expect(SERVICES).toEqual(['تحفيظ', 'أحكام', 'مخارج', 'تطبيق عملي', 'نور البيان', 'عربية للأعاجم']);
  });
  it('Quran.com tokens merged', () => {
    expect(tokens.color.interactive).toBe('#0077D8');
    expect(tokens.color.primary).toBe('#00163D');
    expect(tokens.color.canvas).toBe('#F5F5F6');
    expect(SURAHS.length).toBeGreaterThan(0);
  });
});
