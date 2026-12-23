import { Fragment } from 'react';
import { ExternalLink } from 'lucide-react';
import { parseReleaseNotes } from '@/utils/releasesUtils';
import OlderReleases from './OlderReleases';

const SHOWN = 8;

const FOCUS = 'rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring';

const MARKDOWN_LINK = /\[([^\]]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/;

// Release notes may contain markdown links: [label](url). Anything but http(s) stays plain text
function Linked({ text }) {
  // Two capture groups: split() gives text, label, url, text, label, url, ...
  const parts = text.split(MARKDOWN_LINK);
  return parts.map((part, i) => {
    if (i % 3 === 2) return null;
    if (i % 3 === 0) return part;
    return (
      <a
        key={i}
        href={parts[i + 1]}
        target='_blank'
        rel='noopener noreferrer'
        className={`text-foreground underline decoration-primary underline-offset-4 ${FOCUS}`}
      >
        {part}
      </a>
    );
  });
}

const withoutLinks = (text) => text.replace(new RegExp(MARKDOWN_LINK, 'g'), '$1');

const formatDate = (iso, options) => new Date(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });
const longDate = (iso) => formatDate(iso, { year: 'numeric', month: 'long', day: 'numeric' });
const shortDate = (iso) => formatDate(iso, { month: 'short', day: 'numeric' });
const yearOf = (release) => new Date(release.publishedAt).getUTCFullYear();

// `className` centers the dot on the version's line
function Dot({ className }) {
  return (
    <span
      aria-hidden='true'
      className={`absolute -left-[7px] size-3.5 rounded-full border-2 border-background ${className}`}
    />
  );
}

function Groups({ groups }) {
  return (
    <div className='space-y-3'>
      {groups.map((group, i) => (
        <div key={i}>
          {group.title && <h3 className='text-sm font-medium'>{group.title}</h3>}
          <ul className='mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground marker:text-muted-foreground/60'>
            {group.items.map((item, j) => (
              <li key={j} className='wrap-anywhere'>
                <Linked text={item} />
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
    <li className='relative h-14'>
      <span className='absolute top-0 left-0 -translate-x-1/2 rounded-full border bg-background px-2.5 py-0.5 text-xs font-semibold text-muted-foreground max-sm:-left-2 max-sm:translate-x-0'>
        {year}
      </span>
    </li>
  );
}

function Release({ release, groups, latest }) {
  return (
    <li
      className={`relative grid gap-3 pl-8 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8 ${latest ? 'pb-12' : 'pb-10'}`}
    >
      <Dot className={latest ? 'top-[11px] bg-brand' : 'top-[5px] bg-muted-foreground/40'} />
      <div>
        {latest ? (
          <div className='flex flex-wrap items-center gap-x-2.5 gap-y-1'>
            <h2 className='font-brand text-3xl'>{release.version}</h2>
            <span className='rounded-full border border-brand/40 px-2 py-0.5 text-xs font-medium text-brand'>
              Latest
            </span>
          </div>
        ) : (
          <h2 className={`w-fit font-semibold ${FOCUS}`}>{release.version}</h2>
        )}
        <p className={`text-sm text-muted-foreground ${latest ? 'mt-1' : ''}`}>{longDate(release.publishedAt)}</p>
      </div>
      <div className={latest ? 'md:pt-2' : ''}>
        <Groups groups={groups} />
        <a
          href={release.url}
          target='_blank'
          rel='noopener noreferrer'
          className={`relative inline-flex items-center gap-1 text-xs text-muted-foreground after:absolute after:-inset-x-2 after:-inset-y-3.5 hover:text-foreground ${FOCUS} ${latest ? 'mt-5' : 'mt-3'}`}
        >
          Details on GitHub<span className='sr-only'>, {release.version}</span>
          <ExternalLink aria-hidden='true' className='size-3' />
        </a>
      </div>
    </li>
  );
}

// Fixes and dependency updates only: one line, so the releases with something new stand out
function CompactRelease({ release, groups }) {
  const items = groups.flatMap((group) => group.items).map(withoutLinks);
  return (
    <li className='relative grid gap-1 pb-8 pl-8 text-sm md:grid-cols-[180px_minmax(0,1fr)] md:gap-8'>
      <Dot className='top-[3px] bg-muted-foreground/40' />
      <div>
        <h2 className={`inline font-semibold ${FOCUS}`}>{release.version}</h2>{' '}
        <span className='text-muted-foreground'>· {shortDate(release.publishedAt)}</span>
      </div>
      <a
        href={release.url}
        target='_blank'
        rel='noopener noreferrer'
        className={`relative w-fit wrap-anywhere text-muted-foreground after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-foreground ${FOCUS}`}
      >
        {items.join(' · ') || 'Maintenance release'}
        <ExternalLink aria-hidden='true' className='ml-1 inline size-3 align-[-1px]' />
      </a>
    </li>
  );
}

export default function ReleaseTimeline({ releases }) {
  const rows = releases.map((release, i) => {
    const groups = parseReleaseNotes(release.body);
    const hasFeatures = groups.some((group) => /feature/i.test(group.title));
    const newYear = i === 0 || yearOf(release) !== yearOf(releases[i - 1]);
    return (
      <Fragment key={release.version}>
        {newYear && <YearMark year={yearOf(release)} />}
        {i === 0 || hasFeatures ? (
          <Release release={release} groups={groups} latest={i === 0} />
        ) : (
          <CompactRelease release={release} groups={groups} />
        )}
      </Fragment>
    );
  });

  return (
    <div className='mt-12 max-sm:mt-8'>
      <ol className='border-l'>{rows.slice(0, SHOWN)}</ol>
      {rows.length > SHOWN && <OlderReleases count={rows.length - SHOWN}>{rows.slice(SHOWN)}</OlderReleases>}
    </div>
  );
}
