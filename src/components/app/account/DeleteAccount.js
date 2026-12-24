'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

async function requestDeletion() {
  try {
    const response = await fetch('/api/account/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'delete' }),
    });
    if (response.ok) return null;
    const { message, error } = await response.json();
    return message ?? error;
  } catch {
    return "We couldn't confirm the deletion. Reload the page to check whether you still have an account.";
  }
}

export default function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setDeleting(true);
    setError('');
    const problem = await requestDeletion();
    if (!problem) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load, so nothing of the account stays in memory
      window.location.assign('/');
      return;
    }
    setError(problem);
    setDeleting(false);
  };

  const close = () => {
    setOpen(false);
    setTyped('');
    setError('');
  };

  if (!open) {
    return (
      <div className='flex flex-wrap items-center justify-between gap-3 text-sm'>
        <p className='text-muted-foreground'>
          Removes your account and what is saved in it: Trailhead username, setup, favorites, background images,
          progress and latest banner. Banner statistics stay, no longer linked to your account.
        </p>
        <Button variant='destructive' onClick={() => setOpen(true)} className='max-sm:h-11 max-sm:px-4'>
          <Trash2 /> Delete my account
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className='space-y-3 text-sm'>
      <label htmlFor='confirm-deletion' className='block'>
        This signs you out and can&apos;t be undone. Type <strong className='font-mono'>delete</strong> to confirm.
      </label>
      <Input
        id='confirm-deletion'
        autoFocus
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        autoCapitalize='none'
        autoComplete='off'
        autoCorrect='off'
        spellCheck={false}
        className='h-10 max-w-xs bg-card max-sm:h-11'
      />
      <p role='alert' className='text-destructive empty:hidden'>
        {error}
      </p>
      <div className='flex gap-3'>
        <Button
          type='submit'
          variant='destructive'
          disabled={deleting || typed.trim().toLowerCase() !== 'delete'}
          className='max-sm:h-11 max-sm:px-4'
        >
          {deleting ? 'Deleting…' : 'Delete my account'}
        </Button>
        <Button variant='ghost' disabled={deleting} onClick={close} className='max-sm:h-11 max-sm:px-4'>
          Cancel
        </Button>
      </div>
    </form>
  );
}
