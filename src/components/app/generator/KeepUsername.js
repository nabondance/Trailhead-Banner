import { useState } from 'react';
import { Check, UserRound } from 'lucide-react';
import { claimUsername } from '@/components/app/claimUsername';
import { LINK } from './controls';

/** One quiet line for an account without a Trailhead username: save the one the banner was made with. */
export default function KeepUsername({ username, saved, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');

  const save = async () => {
    setSaving(true);
    const { state, message } = await claimUsername(username);
    setSaving(false);
    setProblem(state === 'ok' ? '' : message);
    if (state === 'ok') onSaved();
  };

  if (saved) {
    return (
      <p role='status' className='flex items-center gap-1.5 text-sm text-muted-foreground'>
        <Check className='size-4 text-success' /> Username saved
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
        <UserRound className='size-4' /> <span className={LINK}>Save this username to my account</span>
      </button>
      <p role='alert' className='text-destructive empty:hidden'>
        {problem}
      </p>
    </div>
  );
}
