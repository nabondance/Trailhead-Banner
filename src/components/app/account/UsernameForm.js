'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, CircleAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { extractUsernameFromUrl } from '@/utils/usernameValidation';

const FIELD = {
  ok: ['border-success', <Check key='ok' className='text-success' />],
  private: ['border-warning focus-visible:border-warning', <Lock key='private' className='text-warning' />],
  invalid: ['border-destructive', <CircleAlert key='invalid' className='text-destructive' />],
};

// `error`: no verdict on the username (Trailhead down, too many tries, signed out, no network)
async function claim(username) {
  try {
    const response = await fetch('/api/account/trailhead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    const body = await response.json();
    if (response.ok) return { state: 'ok', username: body.profile.trailhead_username };
    if (response.status === 401) return { state: 'error', message: 'Your session has ended. Sign in again.' };
    if (response.status === 429) return { state: 'error', message: body.message };
    if (response.status >= 500) {
      // The API answers "Internal server error" when Trailhead times out
      const timedOut = body.error === 'Internal server error';
      return {
        state: 'error',
        message: timedOut ? "Trailhead isn't answering right now. Please try again in a few minutes." : body.error,
      };
    }
    return { state: body.state === 'private' ? 'private' : 'invalid', message: body.error };
  } catch {
    return { state: 'error', message: 'Could not save the username. Check your connection and try again.' };
  }
}

/** Claims a Trailhead username for the account. The server looks the profile up before saving it. */
export default function UsernameForm({ username }) {
  const router = useRouter();
  const [value, setValue] = useState(username ?? '');
  const [result, setResult] = useState(null);
  const [saving, startSaving] = useTransition();
  const typed = extractUsernameFromUrl(value).toLowerCase();
  const [border, icon] = FIELD[result?.state ?? (username && typed === username ? 'ok' : '')] ?? [];

  const save = (event) => {
    event.preventDefault();
    startSaving(async () => {
      const claimed = await claim(typed);
      setResult(claimed);
      if (claimed.state !== 'ok') return;
      setValue(claimed.username);
      router.refresh();
    });
  };

  return (
    <form onSubmit={save}>
      <label htmlFor='trailhead-username' className='text-sm text-muted-foreground'>
        Username or profile URL
      </label>
      <div className='mt-2 flex gap-2'>
        <div className='relative min-w-0 flex-1'>
          <Input
            id='trailhead-username'
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setResult(null);
            }}
            autoCapitalize='none'
            autoComplete='off'
            autoCorrect='off'
            spellCheck={false}
            enterKeyHint='go'
            aria-invalid={result?.state === 'invalid' || undefined}
            aria-describedby='trailhead-username-status'
            className={`h-11 bg-card pr-9 ${border ?? ''}`}
          />
          <span aria-hidden className='absolute top-1/2 right-3 -translate-y-1/2 [&_svg]:size-4'>
            {icon}
          </span>
        </div>
        <Button
          type='submit'
          disabled={saving || !typed || typed === username}
          className='h-11 px-5 text-base font-semibold'
        >
          {saving ? 'Checking…' : 'Save'}
        </Button>
      </div>
      <p id='trailhead-username-status' role='status' className='mt-2 min-h-5 text-sm text-muted-foreground'>
        {result?.state === 'ok' && 'Saved.'}
        {(result?.state === 'invalid' || result?.state === 'error') && result.message}
        {result?.state === 'private' && (
          <>
            This Trailhead profile is private, so its data can&apos;t be read.{' '}
            <a
              href='/how-to#make-profile-public'
              className='font-medium text-foreground underline decoration-primary underline-offset-4'
            >
              Make it public
            </a>
          </>
        )}
      </p>
    </form>
  );
}
