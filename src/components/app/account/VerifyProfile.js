'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import Panel from './Panel';

async function send(method) {
  try {
    const response = await fetch('/api/account/verification', {
      method,
      headers: { 'Content-Type': 'application/json' },
    });
    const { error, message, ...body } = await response.json();
    return response.ok ? body : { error: message ?? error, expired: response.status === 410 };
  } catch {
    return { error: 'Could not reach the site. Check your connection and try again.' };
  }
}

function CopyCode({ code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the code is shown as text anyway */
    }
  };
  return (
    <span className='my-2 flex items-center gap-2'>
      <code className='rounded-md bg-muted px-3 py-2 text-base font-semibold tracking-wide text-foreground'>
        {code}
      </code>
      <Button variant='outline' onClick={copy} className='max-sm:h-11 max-sm:px-4'>
        {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
      </Button>
    </span>
  );
}

/** Proves the claimed Trailhead profile is the visitor's: they add a code to its company name, the server looks for it. */
export default function VerifyProfile({ pendingCode, verified }) {
  const router = useRouter();
  const [code, setCode] = useState(pendingCode);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const message = useRef(null);

  // The button that had the focus is gone
  useEffect(() => {
    if (done) message.current?.focus({ preventScroll: true });
  }, [done]);

  const run = async (method) => {
    if (busy) return;
    setBusy(true);
    setError('');
    const answer = await send(method);
    setBusy(false);
    if (answer.error) setError(answer.error);
    if (answer.expired) setCode(null);
    if (answer.code) setCode(answer.code);
    if (answer.verified) {
      setDone(true);
      router.refresh();
    }
  };

  if (verified && !done) return null;
  return (
    <Panel title='Verify your profile'>
      {!done && (
        <div className='text-sm text-muted-foreground'>
          {code ? (
            <ol className='list-decimal space-y-2 pl-5'>
              <li>
                Open{' '}
                <a
                  href='https://www.salesforce.com/trailblazer/profile'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='font-medium text-foreground underline decoration-primary underline-offset-4'
                >
                  your Trailhead profile
                  <span className='sr-only'> (opens in a new tab)</span>
                </a>{' '}
                and edit it.
              </li>
              <li>
                Add this code to your <strong className='text-foreground'>company name</strong>, then save. It works for
                15 minutes.
                <CopyCode code={code} />
              </li>
              <li>Come back here and check.</li>
            </ol>
          ) : (
            <>
              <p>Show that this Trailhead profile is yours, and you get:</p>
              <ul className='mt-2 list-disc space-y-1 pl-5'>
                <li>
                  <strong className='font-medium text-foreground'>Your past progress</strong>, from the banners already
                  made for it
                </li>
                <li>
                  <strong className='font-medium text-foreground'>Showcase your banner</strong> on the home page
                </li>
              </ul>
            </>
          )}
          <Button
            onClick={() => run(code ? 'PUT' : 'POST')}
            aria-disabled={busy || undefined}
            className='mt-4 h-11 px-5 text-base font-semibold aria-disabled:cursor-default aria-disabled:opacity-60'
          >
            {busy && <Spinner aria-hidden='true' role={undefined} aria-label={undefined} />}{' '}
            {code ? 'Check' : 'Get a code'}
          </Button>
        </div>
      )}
      <p
        ref={message}
        tabIndex={done ? -1 : undefined}
        role='status'
        className={`text-sm outline-none empty:hidden ${done ? '' : 'mt-3'}`}
      >
        {done ? 'Your profile is verified. You can remove the code from your company name.' : error}
      </p>
    </Panel>
  );
}
