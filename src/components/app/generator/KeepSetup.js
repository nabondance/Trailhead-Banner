'use client';

import { useState } from 'react';
import { Bookmark, Check } from 'lucide-react';
import { saveSetup, stashSetup } from '@/components/app/savedSetup';
import { sameSetup } from '@/utils/bannerSetup';
import { LINK } from './controls';

/**
 * One quiet line: sign in to keep the setup, or save it to the account. `saved` is the account's setup, `current` the
 * form's; nothing shows when they already match on arrival.
 */
export default function KeepSetup({ signedIn, saved, justSaved, current, username, uploaded, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');

  if (!signedIn) {
    return (
      <p className='text-left text-sm text-muted-foreground'>
        <a href='/login?next=/' onClick={() => stashSetup(username, current)} className={`max-sm:py-3 ${LINK}`}>
          Sign in
        </a>{' '}
        to keep this setup
      </p>
    );
  }

  const save = async () => {
    setSaving(true);
    const failed = await saveSetup(current);
    setProblem(failed);
    setSaving(false);
    if (!failed) onSaved(current);
  };

  if (saved && sameSetup(saved, current)) {
    return (
      <p role='status' className='flex items-center gap-1.5 text-left text-sm text-muted-foreground empty:hidden'>
        {justSaved && (
          <>
            <Check className='size-4 text-success' /> Setup saved{uploaded && ', without your uploaded image'}
          </>
        )}
      </p>
    );
  }
  return (
    <div className='flex flex-wrap items-center gap-x-3 text-left text-sm'>
      <button
        type='button'
        disabled={saving}
        onClick={save}
        className='flex items-center gap-1.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 max-sm:min-h-11'
      >
        <Bookmark className='size-4' /> <span className={LINK}>Save this setup</span>
      </button>
      <p role='alert' className='text-destructive empty:hidden'>
        {problem}
      </p>
    </div>
  );
}
