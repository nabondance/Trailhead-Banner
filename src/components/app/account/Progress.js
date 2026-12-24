import Link from 'next/link';
import { getProgress } from '@/utils/account/progress';
import Panel from './Panel';
import ProgressChart from './ProgressChart';

const FIGURES = [
  ['badges', 'Badges'],
  ['superbadges', 'Superbadges'],
  ['certifications', 'Certifications'],
];

const thisYear = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const otherYear = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const number = (value) => value.toLocaleString('en-US');
const signed = new Intl.NumberFormat('en-US', { signDisplay: 'always' });

/** One figure on its own scale: badges run in the hundreds, certifications in the tens. */
function Figure({ label, points, range, formatDay }) {
  const first = points[0];
  const last = points.at(-1);
  const change = last.value - first.value;
  return (
    <div>
      <h3 className='text-xs text-muted-foreground'>{label}</h3>
      <p className='flex flex-wrap items-baseline gap-x-2'>
        <span className='text-xl font-semibold'>{number(last.value)}</span>
        {change !== 0 && (
          <span className='text-xs text-muted-foreground'>
            {signed.format(change)} since {formatDay(first.day)}
          </span>
        )}
      </p>
      {points.length > 1 && (
        <>
          <ProgressChart
            label={label}
            summary={`${label}: ${number(first.value)} on ${formatDay(first.day)}, ${number(last.value)} on ${formatDay(last.day)}`}
            points={points.map(({ day, value }) => ({ time: Date.parse(day), value, date: formatDay(day) }))}
            range={range.map((day) => Date.parse(day))}
          />
          <p aria-hidden='true' className='flex justify-between pl-9 text-xs text-muted-foreground'>
            <span>{formatDay(range[0])}</span>
            <span>{formatDay(range[1])}</span>
          </p>
        </>
      )}
    </div>
  );
}

function Charts({ days }) {
  const year = new Date().toISOString().slice(0, 4);
  const formatDay = (day) => (day.startsWith(year) ? thisYear : otherYear).format(new Date(day));
  const range = [days[0].taken_on, days.at(-1).taken_on];
  const ranks = [];
  days.forEach((day) => {
    if (day.rank && day.rank !== ranks.at(-1)?.rank) ranks.push(day);
  });
  return (
    <>
      <div className='grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-3'>
        {FIGURES.map(([key, label]) => {
          const points = days.filter((day) => day[key] != null).map((day) => ({ day: day.taken_on, value: day[key] }));
          return points.length > 0 && <Figure key={key} {...{ label, points, range, formatDay }} />;
        })}
      </div>
      {ranks.length > 1 && (
        <div className='mt-5'>
          <h3 className='text-xs text-muted-foreground'>Rank</h3>
          <ol className='mt-1 space-y-1 text-sm'>
            {ranks
              .slice(1)
              .toReversed()
              .map(({ rank, taken_on }) => (
                <li key={taken_on}>
                  <span className='font-medium'>{rank}</span>{' '}
                  <span className='text-muted-foreground'>since {formatDay(taken_on)}</span>
                </li>
              ))}
          </ol>
        </div>
      )}
    </>
  );
}

/** How the claimed profile grew: the days a banner was made while signed in and, once verified, those before. */
export default async function Progress({ userId, thUserId, verified, className }) {
  if (!thUserId) return null;
  const days = await getProgress(userId, thUserId);
  return (
    <Panel title='Your progress' className={className}>
      {days?.length > 1 ? (
        <Charts days={days} />
      ) : (
        <p className='text-sm text-muted-foreground'>
          {days
            ? 'Your progress starts today. Make a banner again later to see it grow.'
            : "Your progress can't be read right now. Try again later."}
        </p>
      )}
      {!verified && (
        <p className='mt-4 text-sm text-muted-foreground'>
          <Link
            href='/account/trailhead'
            className='font-medium text-foreground underline decoration-primary underline-offset-4'
          >
            Verify your profile
          </Link>{' '}
          to add the banners already made for it.
        </p>
      )}
    </Panel>
  );
}
