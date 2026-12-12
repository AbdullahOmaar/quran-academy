import { describe, expect, it } from 'vitest';
import { tokens } from '../tokens';

describe('design tokens (QOS-007 parity source)', () => {
  it('matches approved identity colors', () => {
    expect(tokens.color.primary).toBe('#173F3A');
    expect(tokens.color.interactive).toBe('#17665E');
    expect(tokens.color.gold).toBe('#D1AD69');
    expect(tokens.color.ivory).toBe('#F4F1E8');
  });
});
