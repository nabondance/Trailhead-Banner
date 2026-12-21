'use client';

import { useState } from 'react';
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

export default function ReleasesDraft({ brandFont, stars, releases }) {
  const [all, setAll] = useState(false);
  const shown = all ? releases : releases.slice(0, 8);
  return (
    <Shell brandFont={brandFont} stars={stars} content={1024}>
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='Releases'
          title="What's new"
          intro='Every Trailhead Banner release, newest first. The full technical notes live on GitHub.'
        >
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
          {shown.map((r, i) => (
            <li key={r.version} className='relative grid gap-3 pb-10 pl-8 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8'>
              <span
                className={`absolute top-1.5 -left-[7px] size-3.5 rounded-full border-2 border-background ${
                  i === 0 ? 'bg-brand ring-4 ring-brand/20' : 'bg-muted-foreground/40'
                }`}
              />
              <div>
                <p className='flex items-center gap-2 font-semibold'>
                  {r.version}
                  {i === 0 && (
                    <span className='rounded-full bg-brand/15 px-2 py-0.5 text-xs font-semibold text-foreground'>
                      Latest
                    </span>
                  )}
                </p>
                <p className='text-sm text-muted-foreground'>{date(r.publishedAt)}</p>
              </div>
              <div className={i === 0 ? 'rounded-xl border bg-card p-5' : ''}>
                {r.groups.length ? (
                  r.groups.map((g, gi) => (
                    <div key={gi} className={gi ? 'mt-3' : ''}>
                      {g.title && <p className='text-sm font-medium'>{g.title}</p>}
                      <ul className='mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground marker:text-brand'>
                        {g.items.map((it) => (
                          <li key={it}>
                            <Linked text={it} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p className='text-sm text-muted-foreground'>Maintenance release.</p>
                )}
                <a
                  href={r.url}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground'
                >
                  Details on GitHub <ExternalLink className='size-3' />
                </a>
              </div>
            </li>
          ))}
        </ol>
        {!all && releases.length > shown.length && (
          <Button variant='outline' onClick={() => setAll(true)} className='ml-8'>
            Show {releases.length - shown.length} older releases
          </Button>
        )}
      </main>
    </Shell>
  );
}
