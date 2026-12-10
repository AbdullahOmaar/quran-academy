import { describe, expect, it, vi } from 'vitest';
import { fetchHalaqat } from '../data/backend';

describe('backend service', () => {
  it('fails handled when not configured or rejects', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 401, json: async () => [] })));
    await expect(fetchHalaqat('token')).rejects.toThrow();
  });
});
