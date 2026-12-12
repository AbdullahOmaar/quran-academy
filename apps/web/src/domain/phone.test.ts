import { describe, expect, it } from 'vitest';
import { isE164Phone } from './phone';

describe('isE164Phone', () => {
  it('accepts international phone numbers including Egypt', () => {
    expect(isE164Phone('+201012345678')).toBe(true);
  });
  it('rejects local, malformed and whitespace-containing numbers', () => {
    expect(isE164Phone('01012345678')).toBe(false);
    expect(isE164Phone('+0201012345678')).toBe(false);
    expect(isE164Phone('+2010 1234 5678')).toBe(false);
  });
});
