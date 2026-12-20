'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  CalendarDays,
  Check,
  Download,
  ExternalLink,
  Heart,
  IdCard,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Mountain,
  Plus,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import banners from '@/data/banners.json';
import Shell, { DEMO_USER, DraftPanel } from '../home-draft/Shell';
import { GitHubMark } from '../home-draft/HomeDraft';
import { Avatar } from '../home-draft/MobileNav';

const MONTHS = [
  ['Jul', 3],
  ['Aug', 5],
  ['Sep', 9],
  ['Oct', 4],
  ['Nov', 12],
  ['Dec', 9],
];
const SETUP = [
  ['Background', 'Library · Dreamforce Background 1'],
  ['Counters', 'Badge, Superbadge, Certification'],
  ['Rank', 'Rank logo · Agentblazer (Current)'],
  ['Certifications', 'Salesforce + Accredited Pro · Date, newest first'],
];
const link = 'font-medium underline decoration-primary underline-offset-4';

function TrailheadUsername() {
  return (
    <div className='space-y-2'>
      <div className='flex gap-2'>
        <div className='relative flex-1'>
          <Input defaultValue='nabondance' className='h-10 bg-card pr-9' />
          <Check className='absolute top-1/2 right-3 size-4 -translate-y-1/2 text-success' />
        </div>
        <Button size='lg' className='h-10 px-5 font-semibold'>
          Save
        </Button>
      </div>
      <p className='text-sm text-muted-foreground'>Public profile found. Filled in for you on the banner page.</p>
    </div>
  );
}

function SavedSetup() {
  return (
    <div>
      <dl className='divide-y border-y text-sm'>
        {SETUP.map(([k, v]) => (
          <div key={k} className='grid grid-cols-[120px_1fr] gap-3 py-2.5'>
            <dt className='text-muted-foreground'>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className='mt-4 flex items-center gap-4'>
        <Button nativeButton={false} render={<a href='/home-draft' />} className='font-semibold'>
          Open the banner page
        </Button>
        <button type='button' className='text-sm text-muted-foreground hover:text-foreground'>
          Remove
        </button>
      </div>
    </div>
  );
}

function SignInMethods() {
  return (
    <div className='divide-y rounded-lg border text-sm'>
      <div className='flex items-center gap-3 p-3'>
        <GitHubMark className='size-5' />
        <span className='flex-1'>
          GitHub <span className='text-muted-foreground'>· nabondance</span>
        </span>
        <span className='flex items-center gap-1 text-success'>
          <Check className='size-4' /> Connected
        </span>
      </div>
      <div className='flex items-center gap-3 p-3'>
        <span className='flex size-5 items-center justify-center text-base font-bold'>G</span>
        <span className='flex-1'>Google</span>
        <Button variant='outline' size='sm'>
          Connect
        </Button>
      </div>
    </div>
  );
}

function Favorites() {
  return (
    <div>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
        {[banners[5], banners[3], banners[12]].map((b) => (
          <figure key={b.src}>
            <Image
              src={b.src}
              alt={b.alt}
              width={320}
              height={80}
              className='aspect-[4/1] w-full rounded-md object-cover'
            />
            <figcaption className='mt-1 truncate text-xs text-muted-foreground'>{b.alt}</figcaption>
          </figure>
        ))}
      </div>
      <a href='/gallery' className={`mt-3 inline-block text-sm ${link}`}>
        Browse the backgrounds
      </a>
    </div>
  );
}

function Danger({ open, setOpen, compact }) {
  const [typed, setTyped] = useState('');
  if (!open)
    return (
      <div className='space-y-3 text-sm'>
        {!compact && (
          <p className='text-muted-foreground'>
            Removes your profile, saved setup and favorites. Banners you downloaded are yours to keep.
          </p>
        )}
        <Button variant='destructive' onClick={() => setOpen(true)}>
          <Trash2 /> Delete my account
        </Button>
      </div>
    );
  return (
    <div className='space-y-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm'>
      <p className='font-medium'>Delete your account for good?</p>
      <p className='text-muted-foreground'>
        This removes your profile, saved setup and favorites, and signs you out. It can&apos;t be undone. Type{' '}
        <span className='font-mono text-foreground'>delete</span> to confirm.
      </p>
      <Input value={typed} onChange={(e) => setTyped(e.target.value)} className='h-10 max-w-xs bg-card' />
      <div className='flex gap-3'>
        <Button variant='destructive' disabled={typed !== 'delete'} className='bg-destructive text-white'>
          Delete my account
        </Button>
        <Button variant='ghost' onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

// Deterministic fake activity: 26 weeks x 7 days
const ACTIVITY = (() => {
  let a = 12;
  const rand = () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648;
  };
  return Array.from({ length: 26 * 7 }, (_, i) => {
    const r = rand();
    const busy = i > 120 ? 0.55 : 0.8;
    return r < busy ? 0 : r < 0.9 ? 1 : r < 0.97 ? 2 : 3;
  });
})();

function Heatmap() {
  const shade = ['bg-muted', 'bg-primary/35', 'bg-primary/65', 'bg-primary'];
  return (
    <div>
      <div className='grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto'>
        {ACTIVITY.map((v, i) => (
          <span key={i} className={`size-3 rounded-[3px] ${shade[v]}`} title={`${v} banner${v === 1 ? '' : 's'}`} />
        ))}
      </div>
      <div className='mt-2 flex items-center justify-between text-xs text-muted-foreground'>
        <span>July</span>
        <span className='flex items-center gap-1'>
          Less{' '}
          {shade.map((c) => (
            <span key={c} className={`size-3 rounded-[3px] ${c}`} />
          ))}{' '}
          More
        </span>
        <span>December</span>
      </div>
    </div>
  );
}

function Panel({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-xl border bg-card p-5 ${className}`}>
      {(title || action) && (
        <div className='mb-4 flex items-center justify-between gap-3'>
          <h2 className='font-semibold'>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function LatestBanner() {
  return (
    <Panel
      title='Your latest banner'
      action={<span className='text-xs text-muted-foreground'>2 days ago · saved setup</span>}
      className='lg:col-span-2'
    >
      <Image
        src='/assets/examples/default.webp'
        alt='Your latest banner'
        width={1584}
        height={396}
        className='w-full rounded-md border'
      />
      <div className='mt-4 flex flex-wrap gap-2'>
        <Button className='font-semibold'>
          <RefreshCw /> Refresh with my setup
        </Button>
        <Button variant='outline'>
          <Download /> Download
        </Button>
        <Button variant='ghost' nativeButton={false} render={<a href='/home-draft' />}>
          <SlidersHorizontal /> Edit setup
        </Button>
      </div>
    </Panel>
  );
}

function TrailheadSnapshot() {
  return (
    <Panel
      title='Your Trailhead'
      action={
        <a
          href='https://www.salesforce.com/trailblazer/nabondance'
          target='_blank'
          rel='noopener noreferrer'
          className='flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground'
        >
          nabondance <ExternalLink className='size-3' />
        </a>
      }
    >
      <div className='flex items-center gap-3'>
        <span className='flex size-11 items-center justify-center rounded-full bg-brand/15'>
          <Mountain className='size-5' />
        </span>
        <div>
          <p className='font-medium'>All Star Ranger</p>
          <p className='text-xs text-muted-foreground'>Agentblazer Legend</p>
        </div>
      </div>
      <dl className='mt-4 grid grid-cols-3 gap-2 text-center'>
        {[
          ['853', 'Badges'],
          ['16', 'Superbadges'],
          ['5', 'Certifications'],
        ].map(([v, k]) => (
          <div key={k} className='rounded-lg bg-muted/60 py-2'>
            <dd className='text-lg font-semibold tabular-nums'>{v}</dd>
            <dt className='text-xs text-muted-foreground'>{k}</dt>
          </div>
        ))}
      </dl>
      <div className='mt-4 rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm'>
        <p className='flex items-center gap-1.5 font-medium'>
          <Sparkles className='size-4 text-primary' /> New since your last banner
        </p>
        <p className='mt-1 text-muted-foreground'>Data 360 Consultant, earned 3 days ago.</p>
        <Button size='sm' className='mt-3 font-semibold'>
          Refresh my banner
        </Button>
      </div>
    </Panel>
  );
}

const SOON = [
  [Link2, 'Your banner link', 'One URL that always shows your latest banner, for your README or email signature'],
  [Mail, 'Certification alerts', 'An email when a new certification can refresh your banner'],
  [CalendarDays, 'Upcoming events', 'The Salesforce events you registered for'],
  [IdCard, 'Trailblazer card', 'Your profile as a collectible card'],
  [Users, 'Team space', 'Banners and progress for your whole team'],
];

function ComingSoon({ compact }) {
  return (
    <Panel title='Coming to your space' action={<span className='text-xs text-muted-foreground'>After 2.0</span>}>
      <ul className={`grid gap-3 ${compact ? '' : 'sm:grid-cols-2 lg:grid-cols-5'}`}>
        {SOON.map(([Icon, title, hint]) => (
          <li key={title} className='rounded-lg border border-dashed p-3'>
            <Icon className='size-4 text-muted-foreground' />
            <p className='mt-2 text-sm font-medium'>{title}</p>
            <p className='mt-0.5 text-xs text-muted-foreground'>{hint}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Overview() {
  return (
    <div className='grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3'>
      <LatestBanner />
      <TrailheadSnapshot />
      <Panel title='Banners you made' className='lg:col-span-2'>
        <div className='grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-[160px_minmax(0,1fr)]'>
          <dl className='grid grid-cols-3 gap-3 sm:grid-cols-1'>
            {[
              ['Total', '42'],
              ['This month', '9'],
              ['Last one', '2 days ago'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className='text-xs text-muted-foreground'>{k}</dt>
                <dd className='text-xl font-semibold tabular-nums'>{v}</dd>
              </div>
            ))}
          </dl>
          <Heatmap />
        </div>
      </Panel>
      <Panel
        title='Favorite backgrounds'
        action={
          <a href='/gallery' className='text-xs text-muted-foreground hover:text-foreground'>
            Browse all
          </a>
        }
      >
        <div className='grid grid-cols-2 gap-2'>
          {[banners[5], banners[3], banners[12], banners[20]].map((b) => (
            <Image
              key={b.src}
              src={b.src}
              alt={b.alt}
              width={240}
              height={60}
              className='aspect-[4/1] w-full rounded-md object-cover'
            />
          ))}
        </div>
      </Panel>
      <div className='lg:col-span-3'>
        <ComingSoon />
      </div>
    </div>
  );
}

const PAGES = [
  ['overview', 'Overview', LayoutDashboard],
  ['banner', 'My banner', ImageIcon],
  ['favorites', 'Favorites', Heart],
  ['trailhead', 'Trailhead profile', Mountain],
  ['settings', 'Settings', Settings],
];
const SOON_NAV = [
  ['Banner link', Link2],
  ['Trailblazer card', IdCard],
  ['Team', Users],
];

function PageBody({ page, open, setOpen }) {
  if (page === 'overview') return <Overview />;
  if (page === 'banner')
    return (
      <div className='grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3'>
        <LatestBanner />
        <Panel title='Saved setup'>
          <SavedSetup />
        </Panel>
      </div>
    );
  if (page === 'favorites')
    return (
      <Panel title='Favorite backgrounds'>
        <Favorites />
      </Panel>
    );
  if (page === 'trailhead')
    return (
      <div className='grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3'>
        <Panel title='Trailhead username' className='lg:col-span-2'>
          <TrailheadUsername />
        </Panel>
        <TrailheadSnapshot />
      </div>
    );
  return (
    <div className='grid max-w-3xl gap-4'>
      <Panel title='Sign-in methods'>
        <SignInMethods />
      </Panel>
      <Panel title='Delete account' className='border-destructive/30'>
        <Danger open={open} setOpen={setOpen} />
      </Panel>
    </div>
  );
}

export default function AccountDraft({ brandFont, stars }) {
  const [nav, setNav] = useState('sidebar');
  const [page, setPage] = useState('overview');
  const [open, setOpen] = useState(false);
  const current = PAGES.find(([id]) => id === page);

  const header = (
    <div className='flex flex-wrap items-center gap-4'>
      <div className='flex-1'>
        <p className='text-sm text-muted-foreground'>Your space</p>
        <h1 className={`${brandFont} text-3xl`}>{page === 'overview' ? 'Welcome back, Nathan' : current[1]}</h1>
      </div>
      <Button size='lg' nativeButton={false} render={<a href='/home-draft' />} className='h-11 px-5 font-semibold'>
        <Plus /> New banner
      </Button>
    </div>
  );

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      user={DEMO_USER}
      dots={false}
      panel={<DraftPanel rows={[['Nav', nav, setNav, ['sidebar', 'tabs']]]} />}
    >
      {nav === 'sidebar' ? (
        <div className='mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-8 lg:grid-cols-[220px_minmax(0,1fr)]'>
          <aside className='min-w-0 lg:sticky lg:top-24 lg:self-start'>
            <div className='flex items-center gap-3 rounded-xl border bg-card p-3'>
              <Avatar user={DEMO_USER} size='size-10' />
              <div className='min-w-0'>
                <p className='truncate text-sm font-medium'>{DEMO_USER.name}</p>
                <p className='truncate text-xs text-muted-foreground'>@nabondance on Trailhead</p>
              </div>
            </div>
            <nav className='mt-4 flex gap-1 overflow-x-auto lg:flex-col'>
              {PAGES.map(([id, label, Icon]) => (
                <button
                  key={id}
                  type='button'
                  onClick={() => setPage(id)}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm whitespace-nowrap ${
                    page === id
                      ? 'bg-card font-medium shadow-[inset_3px_0_0_var(--brand)] ring-1 ring-border'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className='size-4' /> {label}
                </button>
              ))}
              <p className='mt-4 hidden px-3 text-xs tracking-widest text-muted-foreground uppercase lg:block'>Soon</p>
              {SOON_NAV.map(([label, Icon]) => (
                <span
                  key={label}
                  className='hidden items-center gap-2.5 px-3 py-2 text-sm text-muted-foreground/60 lg:flex'
                >
                  <Icon className='size-4' /> {label}
                </span>
              ))}
            </nav>
            <button
              type='button'
              className='mt-4 hidden items-center gap-2.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground lg:flex'
            >
              <LogOut className='size-4' /> Sign out
            </button>
          </aside>
          <main className='min-w-0 space-y-6'>
            {header}
            <PageBody page={page} open={open} setOpen={setOpen} />
          </main>
        </div>
      ) : (
        <main className='mx-auto w-full max-w-7xl space-y-6 px-4 pt-8'>
          {header}
          <nav className='flex gap-6 overflow-x-auto border-b text-sm'>
            {PAGES.map(([id, label]) => (
              <button
                key={id}
                type='button'
                onClick={() => setPage(id)}
                className={`-mb-px border-b-2 py-2.5 whitespace-nowrap ${
                  page === id
                    ? 'border-brand font-medium'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
          <PageBody page={page} open={open} setOpen={setOpen} />
        </main>
      )}
    </Shell>
  );
}
