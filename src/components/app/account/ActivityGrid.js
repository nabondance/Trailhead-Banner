const WEEKS = 26;
const DAY_MS = 24 * 60 * 60 * 1000;
const SHADES = ['bg-muted', 'bg-primary/35', 'bg-primary/65', 'bg-primary'];
const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });

/** Banners per day over the last 26 weeks, one column per week, days in UTC. */
export default function ActivityGrid({ dates, now }) {
  const perDay = new Map();
  dates.forEach((date) => perDay.set(date.slice(0, 10), (perDay.get(date.slice(0, 10)) ?? 0) + 1));
  // Weeks start on Sunday and the last column is this week, up to today
  const total = (WEEKS - 1) * 7 + now.getUTCDay() + 1;
  const days = Array.from({ length: total }, (_, i) => {
    const day = new Date(now.getTime() - (total - 1 - i) * DAY_MS);
    const key = day.toISOString().slice(0, 10);
    return { key, day, count: perDay.get(key) ?? 0 };
  });
  const recent = days.reduce((sum, { count }) => sum + count, 0);

  return (
    <div>
      <div
        role='img'
        aria-label={`${recent} banner${recent === 1 ? '' : 's'} in the last 6 months`}
        className='grid max-w-lg auto-cols-fr grid-flow-col grid-rows-7 gap-[3px] sm:gap-1'
      >
        {days.map(({ key, count }) => (
          <span
            key={key}
            title={`${key}: ${count}`}
            className={`aspect-square rounded-[2px] sm:rounded-[3px] ${SHADES[Math.min(count, 3)]}`}
          />
        ))}
      </div>
      <div aria-hidden className='mt-2 flex max-w-lg items-center justify-between text-xs text-muted-foreground'>
        <span>{monthName.format(days[0].day)}</span>
        <span className='flex items-center gap-1'>
          Less
          {SHADES.map((shade) => (
            <span key={shade} className={`size-3 rounded-[3px] ${shade}`} />
          ))}
          More
        </span>
        <span>{monthName.format(now)}</span>
      </div>
    </div>
  );
}
