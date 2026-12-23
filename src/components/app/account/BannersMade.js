import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getBannerHistory } from '@/utils/account/accountData';
import ActivityGrid from './ActivityGrid';
import Panel from './Panel';

const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

function daysAgo(date, now) {
  const midnight = (d) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const days = Math.round((midnight(new Date(date)) - midnight(now)) / (24 * 60 * 60 * 1000));
  if (days > -31) return relative.format(days, 'day');
  if (days > -365) return relative.format(Math.round(days / 30.4), 'month');
  return relative.format(Math.round(days / 365), 'year');
}

export default async function BannersMade({ userId, className }) {
  const history = await getBannerHistory(userId);
  const now = new Date();
  const month = now.toISOString().slice(0, 7);

  let content;
  if (!history) {
    content = (
      <p className='text-sm text-muted-foreground'>Your banners can&apos;t be read right now. Try again later.</p>
    );
  } else if (!history.total) {
    content = (
      <div className='flex flex-col items-start gap-4'>
        <p className='text-sm text-muted-foreground'>Banners you make while signed in are counted here.</p>
        <Button
          nativeButton={false}
          render={<Link href='/' />}
          variant='outline'
          className='font-semibold max-sm:h-11 max-sm:px-4'
        >
          Make a banner
        </Button>
      </div>
    );
  } else {
    const figures = [
      ['Total', history.total.toLocaleString('en-US')],
      ['This month', history.dates.filter((date) => date.startsWith(month)).length],
      ['Last one', daysAgo(history.dates[0], now)],
    ];
    content = (
      <div className='grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-[140px_minmax(0,1fr)]'>
        <dl className='grid grid-cols-[1fr_1fr_auto] gap-3 sm:grid-cols-1'>
          {figures.map(([label, value]) => (
            <div key={label}>
              <dt className='text-xs text-muted-foreground'>{label}</dt>
              <dd className='text-lg font-semibold whitespace-nowrap tabular-nums first-letter:uppercase sm:text-xl'>
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <ActivityGrid dates={history.dates} now={now} />
      </div>
    );
  }
  return (
    <Panel title='Banners you made' className={className}>
      {content}
    </Panel>
  );
}
