'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, Bell, ChevronDown, CircleAlert } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { generateIssueBody, generateIssueTitle } from '@/utils/issueUtils';
import packageJson from '../../../../package.json';
import { LINK } from './controls';

const HEADER_HEIGHT = 64;

const TONES = {
  error: ['border-destructive/40 bg-destructive/5', <CircleAlert key='e' className='text-destructive' />],
  warning: ['border-warning/40 bg-warning/5', <AlertTriangle key='w' className='text-warning' />],
  info: ['border-primary/40 bg-primary/5', <Bell key='i' className='text-primary' />],
};

export function Notice({ tone, title, children }) {
  const [box, icon] = TONES[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={`flex gap-3 rounded-lg border p-4 text-left text-sm [&>svg]:mt-0.5 [&>svg]:size-5 [&>svg]:shrink-0 ${box}`}
    >
      {icon}
      <div className='min-w-0 flex-1 space-y-1'>
        <p className='font-medium'>{title}</p>
        <div className='space-y-2 text-muted-foreground'>{children}</div>
      </div>
    </div>
  );
}

/** One summary line, its details on click. */
export function Disclosure({ tone, title, children }) {
  const [box, icon] = TONES[tone];
  return (
    <details className={`group rounded-lg border text-left text-sm ${box}`}>
      <summary className='flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden [&>svg]:size-4 [&>svg]:shrink-0'>
        {icon}
        <span className='flex-1 font-medium'>{title}</span>
        <ChevronDown className='text-muted-foreground transition group-open:rotate-180 motion-reduce:transition-none' />
      </summary>
      <div className='space-y-2 px-3 pb-3 text-muted-foreground'>{children}</div>
    </details>
  );
}

const publicUrl = (value) => {
  try {
    const { origin, pathname } = new URL(value);
    return origin + pathname;
  } catch {
    return '(invalid URL)';
  }
};

// Issues are public and links are short: no uploaded image (megabytes of data URL), no password, signature or token
// in an image address
const forIssue = (options) =>
  Object.fromEntries(
    Object.entries(options).map(([key, value]) => {
      if (typeof value !== 'string') return [key, value];
      if (value.startsWith('data:')) return [key, '(uploaded image)'];
      return [key, /^\s*https?:/i.test(value) ? publicUrl(value) : value];
    })
  );

export function IssueLink({ error = null, warnings = [], options = {} }) {
  const title = error ? generateIssueTitle(error) : 'Warning: Banner generated with warnings';
  const body = generateIssueBody(error, warnings, forIssue(options), packageJson.version);
  return (
    <a
      href={`https://github.com/nabondance/Trailhead-Banner/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`}
      target='_blank'
      rel='noopener noreferrer'
      className={LINK}
    >
      Report an issue on GitHub
    </a>
  );
}

/** A generation that failed. `options` (what was asked) adds the link that reports it; leave it out for user errors. */
export function GenerationError({ error, options, children }) {
  return (
    <div className='mx-auto mt-8 max-w-xl'>
      <Notice tone='error' title="We couldn't generate your banner">
        <p>{error.message}</p>
        {children}
        {options && (
          <p>
            Still failing? <IssueLink error={error} options={options} />
          </p>
        )}
      </Notice>
    </div>
  );
}

/** Holds the banner's place while it is made. `progress` (0 to 1) adds a bar along the bottom edge. */
export function BannerPlaceholder({ size, line, progress }) {
  return (
    <div
      className='relative mt-10 overflow-hidden rounded-md border'
      style={{ aspectRatio: `${size.width} / ${size.height}` }}
    >
      <Skeleton className='size-full rounded-none motion-reduce:animate-none' />
      <p className='absolute inset-0 flex items-center justify-center gap-2 px-4 text-sm font-medium'>
        <Spinner aria-hidden='true' role={undefined} aria-label={undefined} className='text-primary' />
        {line}
      </p>
      {progress != null && (
        <div className='absolute inset-x-0 bottom-0 h-1 bg-border'>
          <div
            className='h-full bg-primary transition-[width] duration-500 motion-reduce:transition-none'
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Brings the progress, then the banner, to the top of a phone's screen when `active` turns on. On a larger screen, only
 * when it is above the visible part: Generate closes Customize, and the page gets shorter.
 */
export function useScrollOnPhone(ref, active) {
  useEffect(() => {
    if (!active) return;
    const phone = window.matchMedia('(max-width: 639px)').matches;
    if (!phone && ref.current?.getBoundingClientRect().top >= HEADER_HEIGHT) return;
    document.activeElement?.blur();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  }, [ref, active]);
}

/** The words of a button stay in place under its busy state, so its width never changes. */
export function BusyLabel({ busy, children }) {
  return (
    <span className='grid *:col-start-1 *:row-start-1'>
      <span className={busy ? 'invisible' : ''}>{children}</span>
      <span className={`inline-flex items-center justify-center gap-2 ${busy ? '' : 'invisible'}`}>
        <Spinner aria-hidden='true' role={undefined} aria-label={undefined} /> Generating…
      </span>
    </span>
  );
}

/** Lines shown one after the other while there is no real progress to report; the last one stays. */
export function TimedLines({ lines, everyMs = 2000 }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => Math.min(i + 1, lines.length - 1)), everyMs);
    return () => clearInterval(timer);
  }, [lines, everyMs]);
  return lines[index];
}
