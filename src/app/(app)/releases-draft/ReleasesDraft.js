'use client';

import { Fragment, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Shell from '../home-draft/Shell';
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
      className='relative inline-flex items-center gap-1 text-xs text-muted-foreground after:absolute after:-inset-x-2 after:-inset-y-3.5 hover:text-foreground'
    >
      Details on GitHub <ExternalLink className='size-3' />
    </a>
  );
}

function Groups({ groups }) {
  if (!groups.length) return <p className='text-sm text-muted-foreground'>Maintenance release.</p>;
  return (
    <div className='space-y-3'>
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.title && <p className='text-sm font-medium'>{g.title}</p>}
          <ul className='mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground marker:text-muted-foreground/60'>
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
      <span className='absolute top-0 left-0 -translate-x-1/2 max-sm:-left-2 max-sm:translate-x-0 rounded-full border bg-background px-2.5 py-0.5 text-xs font-semibold text-muted-foreground'>
        {year}
      </span>
      <span className='block h-6' />
    </li>
  );
}

function LatestRelease({ r, brandFont }) {
  return (
    <li className='relative grid gap-3 pb-12 pl-8 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8'>
      <Dot latest />
      <div>
        <p className='flex flex-wrap items-center gap-x-2.5 gap-y-1'>
          <span className={`${brandFont} text-3xl`}>{r.version}</span>
          <span className='rounded-full border border-brand/40 px-2 py-0.5 text-xs font-medium text-brand'>Latest</span>
        </p>
        <p className='mt-1 text-sm text-muted-foreground'>{date(r.publishedAt)}</p>
      </div>
      <div className='md:pt-2'>
        <Groups groups={r.groups} />
        <div className='mt-5'>
          <GitHubLink url={r.url} />
        </div>
      </div>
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
  const shown = all ? releases : releases.slice(0, 8);
  return (
    <Shell brandFont={brandFont} stars={stars} content={1024}>
      <main className='mx-auto w-full max-w-5xl px-4 pt-14 max-sm:pt-8'>
        <PageHeader brandFont={brandFont} title="What's new">
          <Button
            variant='outline'
            className='mt-6 max-sm:mt-4 max-sm:h-11'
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

        <ol className='mt-12 border-l max-sm:mt-8'>
          {shown.map((r, i) => {
            const year = new Date(r.publishedAt).getFullYear();
            const newYear = i > 0 && year !== new Date(shown[i - 1].publishedAt).getFullYear();
            return (
              <Fragment key={r.version}>
                {(i === 0 || newYear) && <YearMark year={year} />}
                {i === 0 ? (
                  <LatestRelease r={r} brandFont={brandFont} />
                ) : isSmall(r) ? (
                  <SmallRelease r={r} />
                ) : (
                  <Release r={r} />
                )}
              </Fragment>
            );
          })}
        </ol>
        {!all && releases.length > shown.length && (
          <Button variant='outline' onClick={() => setAll(true)} className='ml-8 max-sm:h-11'>
            Show {releases.length - shown.length} older releases
          </Button>
        )}
      </main>
    </Shell>
  );
}
