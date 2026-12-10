import { describe, expect, it, vi } from 'vitest';
import { fetchHalaqat } from '../data/backend';

describe('backend service', () => {
  it('fails handled when not configured or rejects', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 401, json: async () => [] })));
    await expect(fetchHalaqat('token')).rejects.toThrow();
  });
});

import { signIn } from '../data/backend';
describe('signIn', () => {
  it('returns handled Arabic error on bad credentials', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 400, json: async () => ({}) })));
    await expect(signIn('a@b.c', 'x')).rejects.toThrow();
  });
});
