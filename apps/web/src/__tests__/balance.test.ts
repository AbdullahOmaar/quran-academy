import { describe, expect, it } from 'vitest';
import { absenceMovement, balanceOf, cancelMovement, certificateText, initialCertificates, initialMovements } from '../admin/balance';

describe('session balance, cancellation, absence, certificates', () => {
  it('ledger balance is sum of movements', () => {
    expect(balanceOf(initialMovements, 'يوسف أحمد')).toBe(11);
  });
  it('cancel >=12h refunds, late cancel deducts', () => {
    expect(cancelMovement('x', 12, 1).delta).toBe(0);
    expect(cancelMovement('x', 3, 2).delta).toBe(-1);
  });
  it('excused absence earns makeup, unexcused deducts', () => {
    expect(absenceMovement('x', true, 1).delta).toBe(0);
    expect(absenceMovement('x', false, 2).delta).toBe(-1);
  });
  it('certificate text names student and scope', () => {
    expect(certificateText(initialCertificates[0])).toContain('يوسف أحمد');
  });
});
