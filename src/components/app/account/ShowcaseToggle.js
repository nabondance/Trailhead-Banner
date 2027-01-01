'use client';

import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

// The banner just made is added after it shows, and the page can be one kept from before
const CHECK_EVERY_MS = 3000;
const CHECKS = 8;

async function send(method, body) {
  try {
    const response = await fetch('/api/account/showcase', {
      method,
      ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    const { error, message, ...state } = await response.json();
    if (response.ok && typeof state.enabled === 'boolean') return { state };
    return { error: message ?? error };
  } catch {
    return {};
  }
}

/**
 * Shows the member's banner on the home page, or not. `empty`: on, with nothing to show yet. `locked`: profile not
 * verified.
 */
export default function ShowcaseToggle({ enabled, empty, locked }) {
  // null: could not be read
  const [state, setState] = useState({ enabled, empty });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const waiting = Boolean(state?.enabled && state.empty) && !locked && !saving;
  useEffect(() => {
    if (!waiting) return;
    let checks = 0;
    let stopped = false;
    const timer = setInterval(async () => {
      if (++checks === CHECKS) clearInterval(timer);
      const { state: now } = await send('GET');
      if (now && !stopped) setState(now);
    }, CHECK_EVERY_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [waiting]);

  const change = async (next) => {
    if (saving) return;
    setSaving(true);
    setError('');
    setState({ enabled: next, empty: false });
    const answer = await send('POST', { enabled: next });
    // It may be saved all the same: only the server knows
    const saved = answer.state ?? (await send('GET')).state;
    setState(saved ?? null);
    if (!saved) setError(answer.error ?? "We couldn't check if it is on. Reload the page.");
    else if (saved.enabled !== next) setError(answer.error ?? 'Could not save your choice. Please try again.');
    setSaving(false);
  };

  const on = Boolean(state?.enabled) && !locked;
  return (
    <section className='rounded-xl border bg-card p-5'>
      <label
        htmlFor='showcase'
        className='flex min-h-6 items-center justify-between gap-3 max-sm:-my-2.5 max-sm:min-h-11'
      >
        <h2 className='font-semibold'>Showcase your banner</h2>
        <span className='flex items-center gap-2'>
          {locked && <Lock aria-hidden='true' className='size-4 text-muted-foreground' />}
          <Switch
            id='showcase'
            aria-describedby='showcase-about'
            checked={on}
            disabled={locked || !state}
            aria-busy={saving || undefined}
            onCheckedChange={change}
          />
        </span>
      </label>
      <p id='showcase-about' className='mt-2 text-sm text-muted-foreground'>
        {locked && <span className='sr-only'>Verify your profile first. </span>}
        Your banner and username can appear on the home page. Banners with your own image are not shown.
      </p>
      <p role='status' className='mt-3 text-sm empty:hidden'>
        {on && saving && 'Adding your banner…'}
        {on && state.empty && 'Nothing to show yet: make a banner without your own image.'}
      </p>
      <p role='alert' className='mt-3 text-sm text-destructive empty:hidden'>
        {error}
      </p>
    </section>
  );
}
