'use client';

import { Fragment, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Shell, { DraftPanel } from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';
import { GitHubMark } from '../home-draft/HomeDraft';

// Release notes may contain markdown links: [label](url)
function Linked({ text }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((p, i) => {
    const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return m ? (
      <a
        key={i}
        href={m[2]}
        target='_blank'
        rel='noopener noreferrer'
        className='text-foreground underline decoration-primary underline-offset-4'
      >
        {m[1]}
      </a>
    ) : (
      p
    );
  });
}

const date = (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

// Fixes and dependency updates only: one line, so feature releases stand out
const isSmall = (r) => !r.groups.some((g) => /feature/i.test(g.title));

function Dot({ latest }) {
  return (
    <span
      className={`absolute -left-[7px] size-3.5 rounded-full border-2 border-background ${
        latest ? 'top-7 bg-brand ring-4 ring-brand/20' : 'top-1.5 bg-muted-foreground/40'
      }`}
    />
  );
}

function GitHubLink({ url }) {
  return (
    <a
      href={url}
      target='_blank'
      rel='noopener noreferrer'
      className='inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground'
    >
      Details on GitHub <ExternalLink className='size-3' />
    </a>
  );
}

function Groups({ groups, wide }) {
  if (!groups.length) return <p className='text-sm text-muted-foreground'>Maintenance release.</p>;
  return (
    <div className={wide && groups.length > 1 ? 'grid gap-5 sm:grid-cols-2' : 'space-y-3'}>
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.title && <p className='text-sm font-medium'>{g.title}</p>}
          <ul className='mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground marker:text-brand'>
            {g.items.map((it) => (
              <li key={it}>
                <Linked text={it} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function YearMark({ year }) {
  return (
    <li className='relative pb-8'>
      <span className='absolute top-0 left-0 -translate-x-1/2 rounded-full border bg-background px-2.5 py-0.5 text-xs font-semibold text-muted-foreground'>
        {year}
      </span>
      <span className='block h-6' />
    </li>
  );
}

function LatestHead({ r, brandFont, light }) {
  return (
    <div className='relative flex flex-wrap items-end justify-between gap-x-6 gap-y-2'>
      <div>
        <p className={`text-xs font-semibold tracking-wider uppercase ${light ? 'text-white/80' : 'text-brand'}`}>
          Latest release
        </p>
        <p className={`${brandFont} mt-1 text-4xl`}>{r.version}</p>
      </div>
      <p className={`text-sm ${light ? 'text-white/80' : 'text-muted-foreground'}`}>{date(r.publishedAt)}</p>
    </div>
  );
}

const DOT_GRID = 'bg-[radial-gradient(circle,currentColor_1.2px,transparent_1.6px)] bg-[length:16px_16px]';

function LatestRelease({ r, brandFont, card }) {
  const body = (
    <>
      <Groups groups={r.groups} wide />
      <div className='mt-5'>
        <GitHubLink url={r.url} />
      </div>
    </>
  );
  let inner;
  if (card === 'ticket')
    inner = (
      <div className='overflow-hidden rounded-2xl border bg-card shadow-lg shadow-brand/10'>
        <div className='relative overflow-hidden bg-gradient-to-r from-brand to-primary px-6 py-6 text-white sm:px-8'>
          <div
            aria-hidden='true'
            className={`absolute inset-y-0 right-0 w-1/2 text-white/30 [mask-image:linear-gradient(to_right,transparent,black)] ${DOT_GRID}`}
          />
          <LatestHead r={r} brandFont={brandFont} light />
        </div>
        <div className='p-6 sm:px-8'>{body}</div>
      </div>
    );
  else if (card === 'spotlight')
    inner = (
      <div className='rounded-2xl bg-gradient-to-br from-brand via-brand/20 to-primary p-px shadow-xl shadow-brand/10'>
        <div className='relative overflow-hidden rounded-[15px] bg-card p-6 sm:p-8'>
          <div
            aria-hidden='true'
            className={`absolute inset-y-0 right-0 w-2/5 text-brand/25 [mask-image:radial-gradient(circle_at_top_right,black,transparent_70%)] ${DOT_GRID}`}
          />
          <div className='relative flex flex-wrap items-end justify-between gap-x-6 gap-y-2'>
            <div>
              <p className='text-xs font-semibold tracking-wider text-brand uppercase'>Latest release</p>
              <p
                className={`${brandFont} mt-1 bg-gradient-to-r from-brand to-primary bg-clip-text text-5xl text-transparent`}
              >
                {r.version}
              </p>
            </div>
            <p className='text-sm text-muted-foreground'>{date(r.publishedAt)}</p>
          </div>
          <div className='relative mt-6'>{body}</div>
        </div>
      </div>
    );
  else if (card === 'open')
    inner = (
      <div className='border-l-2 border-brand pl-6'>
        <p className='inline-flex rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand'>New</p>
        <p className={`${brandFont} mt-2 text-5xl`}>{r.version}</p>
        <p className='mt-1 text-sm text-muted-foreground'>{date(r.publishedAt)}</p>
        <div className='mt-6 text-base [&_ul]:text-base [&_ul]:text-foreground'>{body}</div>
      </div>
    );
  else
    inner = (
      <div className='relative overflow-hidden rounded-2xl border border-brand/25 bg-card p-6 shadow-lg shadow-brand/5 sm:p-8'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-brand/15 blur-3xl'
        />
        <LatestHead r={r} brandFont={brandFont} />
        <div className='relative mt-6 border-t pt-5'>{body}</div>
      </div>
    );
  return (
    <li className='relative pb-10 pl-8'>
      <Dot latest />
      {inner}
    </li>
  );
}

function Release({ r }) {
  return (
    <li className='relative grid gap-3 pb-10 pl-8 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8'>
      <Dot />
      <div>
        <p className='font-semibold'>{r.version}</p>
        <p className='text-sm text-muted-foreground'>{date(r.publishedAt)}</p>
      </div>
      <div>
        <Groups groups={r.groups} />
        <div className='mt-3'>
          <GitHubLink url={r.url} />
        </div>
      </div>
    </li>
  );
}

function SmallRelease({ r }) {
  const items = r.groups.flatMap((g) => g.items);
  return (
    <li className='relative grid gap-1 pb-8 pl-8 text-sm md:grid-cols-[180px_minmax(0,1fr)] md:gap-8'>
      <Dot />
      <p>
        <span className='font-semibold'>{r.version}</span>{' '}
        <span className='text-muted-foreground'>
          · {new Date(r.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </span>
      </p>
      <a href={r.url} target='_blank' rel='noopener noreferrer' className='text-muted-foreground hover:text-foreground'>
        {items.length ? items.join(' · ') : 'Maintenance release'}
      </a>
    </li>
  );
}

export default function ReleasesDraft({ brandFont, stars, releases }) {
  const [all, setAll] = useState(false);
  const [card, setCard] = useState('ticket');
  const [latest, setLatest] = useState('real');
  // Preview only: put a feature release first to see the card with more content
  const list =
    latest === 'features'
      ? [releases.find((r) => !isSmall(r)), ...releases.filter((r) => r !== releases.find((x) => !isSmall(x)))].filter(
          Boolean
        )
      : releases;
  const shown = all ? list : list.slice(0, 8);
  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={1024}
      panel={
        <DraftPanel
          rows={[
            ['Card', card, setCard, ['glow', 'ticket', 'spotlight', 'open']],
            ['Latest', latest, setLatest, ['real', 'features']],
          ]}
        />
      }
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader brandFont={brandFont} eyebrow='Releases' title="What's new">
          <Button
            variant='outline'
            className='mt-6'
            nativeButton={false}
            render={
              <a
                href='https://github.com/nabondance/Trailhead-Banner/releases'
                target='_blank'
                rel='noopener noreferrer'
              />
            }
          >
            <GitHubMark className='size-4' /> All releases on GitHub
          </Button>
        </PageHeader>

        <ol className='mt-12 border-l'>
          {shown.map((r, i) => {
            const year = new Date(r.publishedAt).getFullYear();
            const newYear = i > 0 && year !== new Date(shown[i - 1].publishedAt).getFullYear();
            return (
              <Fragment key={r.version}>
                {(i === 0 || newYear) && <YearMark year={year} />}
                {i === 0 ? (
                  <LatestRelease r={r} brandFont={brandFont} card={card} />
                ) : isSmall(r) ? (
                  <SmallRelease r={r} />
                ) : (
                  <Release r={r} />
                )}
              </Fragment>
            );
          })}
        </ol>
        {!all && list.length > shown.length && (
          <Button variant='outline' onClick={() => setAll(true)} className='ml-8'>
            Show {list.length - shown.length} older releases
          </Button>
        )}
      </main>
    </Shell>
  );
}
