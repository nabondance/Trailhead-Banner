'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

async function save(enabled) {
  try {
    const response = await fetch('/api/account/showcase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled }),
    });
    const { error, message, ...saved } = await response.json();
    return response.ok ? saved : { error: message ?? error };
  } catch {
    return { error: 'Could not save. Check your connection and try again.' };
  }
}

/** Shows the member's banner on the home page, or not. `shown`: an image of it is there. `locked`: profile not verified. */
export default function ShowcaseToggle({ enabled, shown, locked }) {
  const [state, setState] = useState({ enabled, shown });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const change = async (next) => {
    if (saving) return;
    setSaving(true);
    setError('');
    setState({ enabled: next, shown: false });
    const answer = await save(next);
    setSaving(false);
    if (answer.error) {
      setError(answer.error);
      setState(state);
    } else {
      setState(answer);
    }
  };

  const on = Boolean(state.enabled) && !locked;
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
            disabled={locked}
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
        {on && !saving && !state.shown && 'Nothing to show yet: make a banner without your own image.'}
      </p>
      <p role='alert' className='mt-3 text-sm text-destructive empty:hidden'>
        {error}
      </p>
    </section>
  );
}
