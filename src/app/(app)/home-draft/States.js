'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  CircleAlert,
  ExternalLink,
  Info,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export const FIELD_STATES = {
  ok: {
    border: 'border-success focus-visible:border-success',
    icon: <Check className='size-4 text-success' />,
  },
  private: {
    border: 'border-warning focus-visible:border-warning',
    icon: <Lock className='size-4 text-warning' />,
    message: (
      <>
        This Trailhead profile is private, so its data can&apos;t be read.{' '}
        <a
          href='/howto-draft#make-profile-public'
          className='font-medium text-foreground underline decoration-primary underline-offset-4'
        >
          Make it public
        </a>
      </>
    ),
    tone: 'text-warning',
  },
  invalid: {
    border: 'border-destructive focus-visible:border-destructive',
    icon: <CircleAlert className='size-4 text-destructive' />,
    message: <>No Trailhead profile found for &quot;nabondanse&quot;. Check the spelling, or paste your profile URL.</>,
    tone: 'text-destructive',
  },
};

export function FieldMessage({ state }) {
  const s = FIELD_STATES[state];
  if (!s?.message) return null;
  return (
    <p role='alert' className={`mx-auto mt-2 flex max-w-xl items-start gap-1.5 text-left text-sm ${s.tone}`}>
      <span className='mt-0.5 shrink-0'>{s.icon}</span>
      <span className='text-foreground/80'>{s.message}</span>
    </p>
  );
}

const STEPS = ['Reading your Trailhead profile', 'Fetching badges and certifications', 'Drawing your banner'];

export function Loading({ fading }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1600);
    return () => clearInterval(t);
  }, []);
  return (
    <section className='mt-10' aria-live='polite'>
      <div className='relative overflow-hidden rounded-md border'>
        <Skeleton className='aspect-[4/1] w-full rounded-none' />
        <div className='absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/5' />
        <p
          className={`absolute inset-0 flex items-center justify-center gap-2 text-sm text-muted-foreground transition-opacity duration-500 ${
            fading ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className='size-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent' />
          <span key={step} className='animate-in duration-500 fade-in'>
            {STEPS[step]}…
          </span>
        </p>
      </div>
    </section>
  );
}

function Notice({ tone, icon, title, children, action }) {
  const tones = {
    error: 'border-destructive/40 bg-destructive/5 [&>svg]:text-destructive',
    warning: 'border-warning/40 bg-warning/5 [&>svg]:text-warning',
    info: 'border-primary/40 bg-primary/5 [&>svg]:text-primary',
  };
  return (
    <div role='status' className={`flex gap-3 rounded-lg border p-4 text-left text-sm ${tones[tone]}`}>
      {icon}
      <div className='min-w-0 flex-1 space-y-1'>
        <p className='font-medium'>{title}</p>
        <div className='text-muted-foreground'>{children}</div>
      </div>
      {action}
    </div>
  );
}

export function GenError() {
  return (
    <div className='mx-auto mt-8 max-w-xl'>
      <Notice
        tone='error'
        icon={<CircleAlert className='mt-0.5 size-5 shrink-0' />}
        title="We couldn't generate your banner"
      >
        <p>Trailhead services are currently unavailable. Please try again in a few minutes.</p>
        <p className='mt-2'>
          Still failing?{' '}
          <a href='#' className='font-medium text-foreground underline decoration-primary underline-offset-4'>
            Report an issue on GitHub
          </a>
        </p>
      </Notice>
    </div>
  );
}

export function Warnings() {
  const [open, setOpen] = useState(false);
  return (
    <div className='mt-6 rounded-lg border border-warning/40 bg-warning/5 text-left text-sm'>
      <button type='button' onClick={() => setOpen(!open)} className='flex w-full items-center gap-2 p-3'>
        <AlertTriangle className='size-4 shrink-0 text-warning' />
        <span className='flex-1 font-medium'>Generated with 2 warnings: some images could not be loaded</span>
        <ChevronDown className={`size-4 text-muted-foreground transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className='space-y-2 border-t border-warning/20 px-3 pt-2 pb-3 text-muted-foreground'>
          <ul className='list-disc space-y-1 pl-5'>
            <li>Could not load the background image, a black background was used instead.</li>
            <li>Error loading logo for Data Cloud Consultant: request timed out</li>
          </ul>
          <a
            href='#'
            className='inline-block font-medium text-foreground underline decoration-primary underline-offset-4'
          >
            Report an issue on GitHub
          </a>
        </div>
      )}
    </div>
  );
}

export function Maintenance() {
  return (
    <div className='mt-6'>
      <Notice
        tone='info'
        icon={<Bell className='mt-0.5 size-5 shrink-0' />}
        title='2 certifications need maintenance soon'
        action={
          <a
            href='https://trailhead.salesforce.com/credentials/administrator'
            target='_blank'
            rel='noopener noreferrer'
            className='flex shrink-0 items-center gap-1 self-start text-sm font-medium underline decoration-primary underline-offset-4'
          >
            Trailhead <ExternalLink className='size-3.5' />
          </a>
        }
      >
        <ul className='space-y-0.5'>
          <li>
            <span className='text-foreground'>Platform App Builder</span> by January 31, 2027
          </li>
          <li>
            <span className='text-foreground'>Data Cloud Consultant</span> by February 14, 2027
          </li>
        </ul>
      </Notice>
    </div>
  );
}

export const ANNOUNCEMENTS = {
  rewind: {
    tone: 'info',
    label: 'New',
    text: 'Trailhead Rewind 2026 is here: your year on Trailhead, in a snow globe.',
    short: 'Rewind 2026 is here',
    link: ['See your Rewind', '/rewind'],
  },
  outage: {
    tone: 'warning',
    label: 'Heads up',
    text: 'Trailhead is having issues right now. Some banners may fail to generate.',
    short: 'Trailhead is having issues',
  },
};

export function AnnouncementBar({ a, onClose }) {
  const tone = a.tone === 'warning' ? 'bg-warning/15 border-warning/30' : 'bg-primary/10 border-primary/25';
  const Icon = a.tone === 'warning' ? AlertTriangle : Sparkles;
  return (
    <div className={`border-b text-sm ${tone}`}>
      <div className='mx-auto flex max-w-5xl items-center gap-3 px-4 py-2'>
        <Icon className={`size-4 shrink-0 ${a.tone === 'warning' ? 'text-warning' : 'text-primary'}`} />
        <p className='flex-1 text-left'>
          {a.text}{' '}
          {a.link && (
            <a
              href={a.link[1]}
              className='font-medium whitespace-nowrap underline decoration-primary underline-offset-4'
            >
              {a.link[0]}
            </a>
          )}
        </p>
        <button
          type='button'
          aria-label='Dismiss'
          onClick={onClose}
          className='relative text-muted-foreground after:absolute after:-inset-3.5 hover:text-foreground'
        >
          <X className='size-4' />
        </button>
      </div>
    </div>
  );
}

export function AnnouncementChip({ a }) {
  const Icon = a.tone === 'warning' ? AlertTriangle : Info;
  const Wrapper = a.link ? 'a' : 'div';
  return (
    <Wrapper
      href={a.link?.[1]}
      className='relative mx-auto mb-6 inline-flex max-w-full items-center gap-2 rounded-full border bg-card py-1 pr-3 pl-1 text-left text-sm shadow-xs after:absolute after:-inset-y-2 after:inset-x-0 hover:border-primary'
    >
      <span
        className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
          a.tone === 'warning' ? 'bg-warning/15 text-warning' : 'bg-highlight/15 text-foreground'
        }`}
      >
        {a.tone === 'warning' && <Icon className='size-3' />}
        {a.label}
      </span>
      <span className='truncate max-sm:hidden'>{a.text}</span>
      <span className='sm:hidden'>{a.short}</span>
      {a.link && <ArrowRight className='size-4 shrink-0 text-muted-foreground' />}
    </Wrapper>
  );
}

export function AnnouncementCard({ a, onClose }) {
  return (
    <div className='mx-auto mb-8 max-w-xl'>
      <Notice
        tone={a.tone}
        icon={
          a.tone === 'warning' ? (
            <AlertTriangle className='mt-0.5 size-5 shrink-0' />
          ) : (
            <Sparkles className='mt-0.5 size-5 shrink-0' />
          )
        }
        title={a.label === 'New' ? 'Trailhead Rewind 2026' : 'Trailhead issues'}
        action={
          <button
            type='button'
            aria-label='Dismiss'
            onClick={onClose}
            className='relative self-start text-muted-foreground after:absolute after:-inset-3.5 hover:text-foreground'
          >
            <X className='size-4' />
          </button>
        }
      >
        {a.text}{' '}
        {a.link && (
          <a href={a.link[1]} className='font-medium text-foreground underline decoration-primary underline-offset-4'>
            {a.link[0]}
          </a>
        )}
      </Notice>
    </div>
  );
}
