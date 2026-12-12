import { describe, expect, it } from 'vitest';
import { SECTION_TABLE, fetchAdminSection, mapRow } from '../admin/service';

describe('admin backend wiring', () => {
  it('maps every section to its quran_academy table', () => {
    expect(Object.keys(SECTION_TABLE)).toHaveLength(12);
    expect(SECTION_TABLE.academies).toBe('tenants');
    expect(SECTION_TABLE.memberships).toBe('tenant_memberships');
    expect(SECTION_TABLE.users).toBe('tenant_memberships');
    expect(SECTION_TABLE.finance).toBe('invoices');
    expect(SECTION_TABLE.live).toBe('live_sessions');
  });
  it('maps live rows with status tones', () => {
    expect(mapRow({ name: 'حلقة الفجر', surah: 'الملك', status: 'active' }))
      .toEqual({ name: 'حلقة الفجر', detail: 'الملك', status: 'active', tone: 'ok' });
    expect(mapRow({ period: '2026-12', amount_egp: 300, status: 'overdue' }).tone).toBe('bad');
    expect(mapRow({ role: 'student', status: 'active', person: { display_name: 'يوسف أحمد', phone: '+201012345678' } }))
      .toEqual({ name: 'يوسف أحمد', detail: 'طالب · +201012345678', status: 'نشط', tone: 'ok' });
  });
  it('never throws raw errors: handled demo fallback', async () => {
    const noToken = await fetchAdminSection('students', null);
    expect(noToken.state).toBe('demo');
    const boom = await fetchAdminSection('students', 'tok', async () => { throw new Error('net'); }, 'tenant-id');
    expect(boom.state).toBe('demo');
    if (boom.state === 'demo') expect(boom.reason).not.toContain('net');
  });
});
