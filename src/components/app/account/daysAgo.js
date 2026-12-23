const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

/** "today", "3 days ago", "2 months ago" */
export function daysAgo(date, now) {
  const midnight = (d) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const days = Math.round((midnight(new Date(date)) - midnight(now)) / (24 * 60 * 60 * 1000));
  if (days > -31) return relative.format(days, 'day');
  if (days > -365) return relative.format(Math.round(days / 30.4), 'month');
  return relative.format(Math.round(days / 365), 'year');
}
