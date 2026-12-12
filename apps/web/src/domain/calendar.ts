export type CalendarPeriod = 'weekly' | 'monthly';

/** Shift a calendar without allowing Date#setMonth to overflow into another month. */
export function shiftCalendarAnchor(anchor: Date, amount: number, period: CalendarPeriod): Date {
  const next = new Date(anchor);
  if (period === 'weekly') {
    next.setDate(next.getDate() + amount * 7);
    return next;
  }
  const day = next.getDate();
  next.setDate(1);
  next.setMonth(next.getMonth() + amount);
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(day, lastDay));
  return next;
}
