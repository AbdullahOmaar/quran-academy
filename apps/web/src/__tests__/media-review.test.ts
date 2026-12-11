import { describe, expect, it } from 'vitest';
import { decide, initialMedia, pendingCount, teacherPublished } from '../admin/media';

describe('teacher media review and approval', () => {
  it('publishes only when every required item is approved', () => {
    expect(teacherPublished(initialMedia, 'الشيخ كريم سامي')).toBe(true);
    expect(teacherPublished(initialMedia, 'الشيخ محمود حسن')).toBe(false);
    let items = decide(initialMedia, 'm2', 'معتمد');
    expect(teacherPublished(items, 'الشيخ محمود حسن')).toBe(false);
    items = decide(items, 'm3', 'معتمد');
    expect(teacherPublished(items, 'الشيخ محمود حسن')).toBe(true);
  });
  it('rejection or change request keeps the page unpublished', () => {
    const items = decide(initialMedia, 'm9', 'مرفوض');
    expect(teacherPublished(items, 'الشيخ كريم سامي')).toBe(false);
    expect(pendingCount(initialMedia)).toBeGreaterThan(0);
  });
});
