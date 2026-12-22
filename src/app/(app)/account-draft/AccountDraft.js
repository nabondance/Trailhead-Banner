'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  CalendarDays,
  Check,
  ChevronDown,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import banners from '@/data/banners.json';
import Shell, { DEMO_USER, DraftPanel } from '../home-draft/Shell';
import { GitHubMark } from '../home-draft/HomeDraft';
import { Avatar } from '../home-draft/MobileNav';
import { SaveImageButton, USERNAME_FIELD, usePng, ZoomOnPhone } from '../home-draft/Phone';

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
          <Input defaultValue='nabondance' {...USERNAME_FIELD} className='h-10 bg-card pr-9 max-sm:h-11' />
          <Check className='absolute top-1/2 right-3 size-4 -translate-y-1/2 text-success' />
        </div>
        <Button size='lg' className='h-10 px-5 font-semibold max-sm:h-11'>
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
        <Button
          nativeButton={false}
          render={<a href='/home-draft' />}
          className='font-semibold max-sm:h-11 max-sm:px-4'
        >
          Open the banner page
        </Button>
        <button type='button' className='text-sm text-muted-foreground hover:text-foreground max-sm:h-11 max-sm:px-2'>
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
        <Button variant='outline' size='sm' className='max-sm:h-11 max-sm:px-4'>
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
      <a href='/gallery' className={`mt-3 inline-block text-sm max-sm:mt-1 max-sm:py-3 ${link}`}>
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
        <Button variant='destructive' onClick={() => setOpen(true)} className='max-sm:h-11 max-sm:px-4'>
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
      <Input
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        autoCapitalize='none'
        autoCorrect='off'
        className='h-10 max-w-xs bg-card max-sm:h-11'
      />
      <div className='flex gap-3'>
        <Button
          variant='destructive'
          disabled={typed !== 'delete'}
          className='bg-destructive text-white max-sm:h-11 max-sm:px-4'
        >
          Delete my account
        </Button>
        <Button variant='ghost' onClick={() => setOpen(false)} className='max-sm:h-11 max-sm:px-4'>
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
      <div className='grid grid-flow-col grid-rows-7 gap-1 max-sm:auto-cols-fr max-sm:gap-[3px]'>
        {ACTIVITY.map((v, i) => (
          <span
            key={i}
            className={`size-3 rounded-[3px] max-sm:aspect-square max-sm:size-auto max-sm:rounded-[2px] ${shade[v]}`}
            title={`${v} banner${v === 1 ? '' : 's'}`}
          />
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

const LATEST = '/assets/examples/default.webp';

function LatestBanner() {
  const png = usePng(LATEST, 'trailhead-banner-nabondance.png');
  return (
    <Panel
      title='Your latest banner'
      action={
        <span className='text-xs text-muted-foreground'>
          2 days ago<span className='max-sm:hidden'> · saved setup</span>
        </span>
      }
      className='lg:col-span-2'
    >
      <ZoomOnPhone src={LATEST} title='Your latest banner'>
        <Image src={LATEST} alt='Your latest banner' width={1584} height={396} className='w-full rounded-md border' />
      </ZoomOnPhone>
      <div className='mt-4 flex flex-wrap gap-2'>
        <Button className='font-semibold max-sm:h-11 max-sm:w-full max-sm:text-base'>
          <RefreshCw /> Refresh with my setup
        </Button>
        <SaveImageButton
          png={png}
          fileName='trailhead-banner-nabondance.png'
          variant='outline'
          className='max-sm:h-11 max-sm:flex-1'
        />
        <Button
          variant='ghost'
          nativeButton={false}
          render={<a href='/home-draft' />}
          className='max-sm:h-11 max-sm:flex-1'
        >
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
          className='relative flex items-center gap-1 text-xs text-muted-foreground after:absolute after:-inset-3.5 hover:text-foreground'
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
        <Button
          size='sm'
          className='mt-3 font-semibold max-sm:h-11 max-sm:border-border max-sm:bg-card max-sm:px-4 max-sm:text-sm max-sm:text-foreground max-sm:hover:bg-muted'
        >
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

function ComingSoon({ compact, phone }) {
  if (phone === 'a')
    return (
      <>
        <details className='group rounded-xl border bg-card sm:hidden'>
          <summary className='flex min-h-13 cursor-pointer list-none items-center gap-3 px-5 [&::-webkit-details-marker]:hidden'>
            <span className='font-semibold'>Coming to your space</span>
            <span className='text-xs text-muted-foreground'>{SOON.length} features</span>
            <ChevronDown className='ml-auto size-4 text-muted-foreground transition group-open:rotate-180' />
          </summary>
          <ul className='divide-y border-t px-5'>
            {SOON.map(([Icon, title, hint]) => (
              <li key={title} className='flex gap-3 py-3'>
                <Icon className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
                <div>
                  <p className='text-sm font-medium'>{title}</p>
                  <p className='mt-0.5 text-xs text-muted-foreground'>{hint}</p>
                </div>
              </li>
            ))}
          </ul>
        </details>
        <div className='max-sm:hidden'>
          <ComingSoon />
        </div>
      </>
    );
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

function Overview({ soon }) {
  return (
    <div className='grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3'>
      <LatestBanner />
      <TrailheadSnapshot />
      <Panel title='Banners you made' className='lg:col-span-2'>
        <div className='grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-[160px_minmax(0,1fr)]'>
          <dl className='grid grid-cols-[1fr_1fr_auto] gap-3 sm:grid-cols-1'>
            {[
              ['Total', '42'],
              ['This month', '9'],
              ['Last one', '2 days ago'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className='text-xs text-muted-foreground'>{k}</dt>
                <dd className='text-xl font-semibold whitespace-nowrap tabular-nums max-sm:text-lg'>{v}</dd>
              </div>
            ))}
          </dl>
          <Heatmap />
        </div>
      </Panel>
      <Panel
        title='Favorite backgrounds'
        action={
          <a
            href='/gallery'
            className='relative text-xs text-muted-foreground after:absolute after:-inset-3.5 hover:text-foreground'
          >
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
      <div className={`lg:col-span-3 ${soon === 'b' ? 'max-sm:hidden' : ''}`}>
        <ComingSoon phone={soon} />
      </div>
    </div>
  );
}

const PAGES = [
  ['overview', 'Overview', LayoutDashboard],
  ['banner', 'My banner', ImageIcon, 'Banner'],
  ['favorites', 'Favorites', Heart],
  ['trailhead', 'Trailhead profile', Mountain, 'Trailhead'],
  ['settings', 'Settings', Settings],
];
const SOON_NAV = [
  ['Banner link', Link2],
  ['Trailblazer card', IdCard],
  ['Team', Users],
];

// Below lg. a = every page visible as icon and label, b = a menu, c = a strip that scrolls
function PhoneNav({ variant, page, setPage }) {
  const strip = useRef(null);
  useEffect(() => {
    const el = strip.current?.querySelector('[aria-current]');
    if (el) strip.current.scrollLeft = el.offsetLeft - (strip.current.clientWidth - el.offsetWidth) / 2;
  }, [page, variant]);

  if (variant === 'a')
    return (
      <nav aria-label='Account' className='grid grid-cols-5 gap-1 rounded-xl bg-muted p-1 lg:hidden'>
        {PAGES.map(([id, label, Icon, short = label]) => (
          <button
            key={id}
            type='button'
            aria-current={page === id ? 'page' : undefined}
            onClick={() => setPage(id)}
            className={`flex h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs ${
              page === id ? 'bg-card font-medium shadow-sm' : 'text-muted-foreground'
            }`}
          >
            <Icon className={`size-[18px] ${page === id ? 'text-brand' : ''}`} /> {short}
          </button>
        ))}
      </nav>
    );

  if (variant === 'b') {
    const [, label, Current] = PAGES.find(([id]) => id === page);
    return (
      <DropdownMenu>
        <DropdownMenuTrigger className='flex h-12 w-full items-center gap-2.5 rounded-xl border bg-card px-4 text-sm font-medium lg:hidden'>
          <Current className='size-4 text-brand' /> {label}
          <ChevronDown className='ml-auto size-4 text-muted-foreground' />
        </DropdownMenuTrigger>
        <DropdownMenuContent align='start' className='w-(--anchor-width)'>
          {PAGES.map(([id, item, Icon]) => (
            <DropdownMenuItem key={id} onClick={() => setPage(id)} className='h-11 gap-2.5 px-3'>
              <Icon /> {item} {page === id && <Check className='ml-auto' />}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem className='h-11 gap-2.5 px-3'>
            <LogOut /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <nav
      ref={strip}
      aria-label='Account'
      className='relative -mx-4 flex gap-1 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-48px),transparent)] lg:hidden'
    >
      {PAGES.map(([id, label, Icon]) => (
        <button
          key={id}
          type='button'
          aria-current={page === id ? 'page' : undefined}
          onClick={() => setPage(id)}
          className={`flex h-11 items-center gap-2 rounded-lg px-3 text-sm whitespace-nowrap ${
            page === id ? 'bg-card font-medium ring-1 ring-border ring-inset' : 'text-muted-foreground'
          }`}
        >
          <Icon className={`size-4 ${page === id ? 'text-brand' : ''}`} /> {label}
        </button>
      ))}
    </nav>
  );
}

function PageBody({ page, open, setOpen, soon }) {
  if (page === 'overview') return <Overview soon={soon} />;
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
  const [phoneNav, setPhoneNav] = useState('a');
  const [soon, setSoon] = useState('a');
  const [cta, setCta] = useState('a');
  const current = PAGES.find(([id]) => id === page);

  const header = (
    <div className='flex flex-wrap items-center gap-4'>
      <div className='flex-1 max-sm:min-w-full'>
        <p className='text-sm text-muted-foreground max-sm:hidden'>Your space</p>
        <h1 className={`${brandFont} text-3xl text-balance`}>
          {page === 'overview' ? 'Welcome back, Nathan' : current[1]}
        </h1>
      </div>
      <Button
        size='lg'
        nativeButton={false}
        render={<a href='/home-draft' />}
        className={`h-11 px-5 font-semibold ${cta === 'c' ? '' : 'max-sm:hidden'}`}
      >
        <Plus /> New banner
      </Button>
      {cta === 'b' && page === 'overview' && (
        <Button
          variant='outline'
          size='lg'
          nativeButton={false}
          render={<a href='/home-draft' />}
          className='h-11 w-full px-5 font-semibold sm:hidden'
        >
          <Plus /> New banner
        </Button>
      )}
    </div>
  );

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      user={DEMO_USER}
      dots={false}
      panel={
        <DraftPanel
          rows={[
            ['2. Account menu', phoneNav, setPhoneNav, ['a', 'b', 'c']],
            ['3. Coming soon', soon, setSoon, ['a', 'b', 'c']],
            ['4. New banner', cta, setCta, ['a', 'b', 'c']],
            ['Nav', nav, setNav, ['sidebar', 'tabs']],
          ]}
        />
      }
    >
      {nav === 'sidebar' ? (
        <div className='mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-8 max-sm:gap-6 max-sm:pt-4 lg:grid-cols-[220px_minmax(0,1fr)]'>
          <aside className='min-w-0 lg:sticky lg:top-24 lg:self-start'>
            <PhoneNav variant={phoneNav} page={page} setPage={setPage} />
            <div className='flex items-center gap-3 rounded-xl border bg-card p-3 max-lg:hidden'>
              <Avatar user={DEMO_USER} size='size-10' />
              <div className='min-w-0'>
                <p className='truncate text-sm font-medium'>{DEMO_USER.name}</p>
                <p className='truncate text-xs text-muted-foreground'>@nabondance on Trailhead</p>
              </div>
            </div>
            <nav className='mt-4 hidden gap-1 lg:flex lg:flex-col'>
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
              <p className='mt-4 px-3 text-xs tracking-widest text-muted-foreground uppercase'>Soon</p>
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
            <PageBody page={page} open={open} setOpen={setOpen} soon={soon} />
            <button
              type='button'
              className='mx-auto flex h-11 items-center gap-2 px-4 text-sm text-muted-foreground hover:text-foreground lg:hidden'
            >
              <LogOut className='size-4' /> Sign out
            </button>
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
