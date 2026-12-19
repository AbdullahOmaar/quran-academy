export function getDailyWirdBuckets(entries, now = new Date()) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const approved = (Array.isArray(entries) ? entries : []).filter(entry => {
    if (entry?.approvalStatus !== 'approved') return false;
    const date = Date.parse(entry.d || '');
    return Number.isFinite(date) && date <= now.getTime() + 86400000;
  });
  const ageDays = entry => {
    const date = new Date(entry.d);
    return Math.max(0, Math.floor((today - Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())) / 86400000));
  };
  const newest = (a, b) => Date.parse(b.d) - Date.parse(a.d);
  return {
    fresh: approved.filter(entry => entry.r === 'memorization' && ageDays(entry) <= 7).sort(newest),
    near: approved.filter(entry => entry.r === 'revision' && ageDays(entry) <= 30).sort(newest),
    far: approved.filter(entry => entry.r === 'revision' && ageDays(entry) > 30).sort(newest)
  };
}
