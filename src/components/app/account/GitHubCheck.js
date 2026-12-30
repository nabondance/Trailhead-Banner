'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const CHECKS = {
  star: { isFound: ({ starred }) => starred, found: 'Star found', none: 'No star found for your GitHub account.' },
  sponsor: {
    isFound: ({ sponsor }) => Boolean(sponsor),
    found: 'Sponsorship found',
    none: 'No sponsorship found for your GitHub account.',
  },
};

async function checkNow(kind) {
  try {
    const response = await fetch(`/api/account/${kind}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const answer = await response.json();
    if (!response.ok) return answer.message ?? answer.error;
    if (!answer.checked) return "We couldn't check with GitHub. Please try again later.";
    return CHECKS[kind].isFound(answer) ? '' : CHECKS[kind].none;
  } catch {
    return 'Could not check. Check your connection and try again.';
  }
}

/** Asks GitHub again about the account's `kind`, 'star' or 'sponsor'. The page then shows the answer. Nothing to ask once `found`. */
export default function GitHubCheck({ kind, found = false }) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState('');
  const [asked, setAsked] = useState(false);
  const foundText = useRef(null);

  // The button that had the focus is gone
  useEffect(() => {
    if (found && asked) foundText.current?.focus({ preventScroll: true });
  }, [found, asked]);

  const check = async () => {
    if (checking) return;
    setChecking(true);
    setAsked(true);
    setStatus('');
    setStatus(await checkNow(kind));
    setChecking(false);
    router.refresh();
  };

  if (found) {
    return (
      asked && (
        <p ref={foundText} tabIndex={-1} className='sr-only'>
          {CHECKS[kind].found}
        </p>
      )
    );
  }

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
