export function getDailyWirdBuckets(entries, now = new Date()) {
  const day = date => {
    const value = new Date(date);
    return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
  };
  const today = day(now);
  const approved = (Array.isArray(entries) ? entries : []).filter(entry =>
    entry?.a === 'approved' && Number.isFinite(Date.parse(entry.d || '')) && Date.parse(entry.d) <= now.getTime() + 86400000
  );
  const age = entry => Math.max(0, Math.floor((today - day(entry.d)) / 86400000));
  const recent = (a, b) => Date.parse(b.d) - Date.parse(a.d);
  return {
    fresh: approved.filter(entry => entry.r === 'memorization' && age(entry) <= 7).sort(recent),
    near: approved.filter(entry => entry.r === 'revision' && age(entry) <= 30).sort(recent),
    far: approved.filter(entry => entry.r === 'revision' && age(entry) > 30).sort(recent)
  };
}
