'use client';

import { use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, X } from 'lucide-react';

// The server keeps the new image and counts the banner just after it answers
export const KEPT_AFTER_MS = 3000;

const list = new Intl.ListFormat('en-US');
const ACTION =
  'rounded-sm font-medium underline decoration-primary underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-11';

function sentence({ certifications, superbadges, badges, rank }) {
  const counted = (count, one) => count > 0 && `${count.toLocaleString('en-US')} new ${one}${count > 1 ? 's' : ''}`;
  const changes = [
    rank && 'a new rank',
    counted(certifications, 'certification'),
    counted(superbadges, 'superbadge'),
    counted(badges, 'badge'),
  ].filter(Boolean);
  const text = list.format(changes);
  return `${text[0].toUpperCase()}${text.slice(1)} since your last banner`;
}

async function saveDismissal({ banner, news }) {
  const response = await fetch('/api/account/notice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ banner, seen: news }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
}

/**
 * One line saying what changed on Trailhead since the last banner. `outdated` is a promise (see getAccountNotice and
 * getHomeNotice): put it in a Suspense. `onRegenerate` gets the notice, `canRegenerate` tells whether that banner can be
 * made again, `done` hides the line once it was.
 */
export default function OutdatedNotice({ outdated, canRegenerate, busy, done, onRegenerate, className = '' }) {
  const notice = use(outdated);
  const router = useRouter();
  const [dismissed, setDismissed] = useState(null);
  const gone = useRef(null);
  const key = notice && JSON.stringify([notice.banner, notice.news]);
  // Still there once the page is refreshed without the notice: it holds the focus
  const hidden = done || (dismissed && (!notice || dismissed === key));

  // The button that had the focus is gone
  useEffect(() => {
    if (hidden && document.activeElement === document.body) gone.current?.focus({ preventScroll: true });
  }, [hidden]);

  if (hidden) {
    return (
      <p ref={gone} tabIndex={-1} className='sr-only'>
        {done ? 'Banner regenerated' : 'Notice dismissed'}
      </p>
    );
  }

  if (!notice) return null;

  const dismiss = async () => {
    setDismissed(key);
    try {
      await saveDismissal(notice);
      // The pages already loaded in this tab still hold it
      router.refresh();
    } catch (error) {
      console.error('Notice not dismissed:', error);
    }
  };

  return (
    <section
      aria-label='Your banner is out of date'
      className={`flex items-start gap-3 rounded-lg border border-primary/40 bg-primary/5 px-4 py-3 text-left text-sm max-sm:pb-0 ${className}`}
    >
      <Sparkles aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-primary' />
      <div className='flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1.5 max-sm:gap-y-0'>
        <p className='flex-1 basis-56 text-pretty'>{sentence(notice.news)}</p>
        {canRegenerate(notice) ? (
          <button type='button' aria-disabled={busy} onClick={() => !busy && onRegenerate(notice)} className={ACTION}>
            {busy ? 'Regenerating…' : 'Regenerate banner'}
          </button>
        ) : (
          <Link href='/account/banner?edit=latest' className={`inline-flex items-center ${ACTION}`}>
            Make a new banner
          </Link>
        )}
      </div>
      <button
        type='button'
        aria-label='Dismiss'
        onClick={dismiss}
        className='relative mt-0.5 shrink-0 rounded-sm text-muted-foreground outline-none after:absolute after:-inset-3.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
      >
        <X className='size-4' />
      </button>
    </section>
  );
}
