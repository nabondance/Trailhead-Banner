'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

async function checkStar() {
  try {
    const response = await fetch('/api/account/star', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const { starred, checked, message, error } = await response.json();
    if (!response.ok) return message ?? error;
    if (!checked) return "We couldn't check with GitHub. Please try again later.";
    return starred ? '' : 'No star found for your GitHub account.';
  } catch {
    return 'Could not check. Check your connection and try again.';
  }
}

/** Asks GitHub again whether the account starred the repository. The page then shows the answer. */
export default function StarCheck() {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState('');

  const check = async () => {
    if (checking) return;
    setChecking(true);
    setStatus('');
    setStatus(await checkStar());
    setChecking(false);
    router.refresh();
  };

  return (
    <>
      <Button
        variant='outline'
        onClick={check}
        aria-disabled={checking || undefined}
        className='aria-disabled:cursor-default aria-disabled:opacity-60 max-sm:h-11 max-sm:px-4'
      >
        {checking && <Spinner aria-hidden='true' role={undefined} aria-label={undefined} />} Check again
      </Button>
      <p role='status' className='w-full text-sm text-muted-foreground empty:hidden'>
        {status}
      </p>
    </>
  );
}
