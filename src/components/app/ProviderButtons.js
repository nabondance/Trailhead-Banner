'use client';

import { useEffect, useState } from 'react';
import { GitHubMark, GoogleMark } from '@/components/app/BrandMarks';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

const PROVIDERS = [
  ['google', 'Google', GoogleMark],
  ['github', 'GitHub', GitHubMark],
];

const GIVE_UP_MS = 15000;

/** The provider whose page is opening. Cleared when that page never comes, or when Back brings this one back as it was left. */
function useOpening() {
  const [opening, setOpening] = useState(null);
  useEffect(() => {
    if (!opening) return;
    const clear = () => setOpening(null);
    const timer = setTimeout(clear, GIVE_UP_MS);
    window.addEventListener('pageshow', clear);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pageshow', clear);
    };
  }, [opening]);
  return [opening, setOpening];
}

export function SignInButtons({ next }) {
  const [opening, setOpening] = useOpening();
  const open = (event, provider) => {
    // A second start would replace the PKCE cookie of the first and break its sign-in
    if (opening) event.preventDefault();
    else if (!event.metaKey && !event.ctrlKey && !event.shiftKey) setOpening(provider);
  };
  return (
    <>
      <div className='mt-6 space-y-3'>
        {PROVIDERS.map(([provider, name, Mark]) => (
          <Button
            key={provider}
            variant='outline'
            size='lg'
            nativeButton={false}
            render={<a href={`/auth/login?provider=${provider}&next=${encodeURIComponent(next)}`} />}
            onClick={(event) => open(event, provider)}
            aria-disabled={opening ? true : undefined}
            className='h-11 w-full gap-2.5 bg-card text-base aria-disabled:cursor-default aria-disabled:opacity-60'
          >
            {opening === provider ? (
              <>
                <Spinner aria-hidden='true' role={undefined} aria-label={undefined} className='size-5' /> Opening {name}
                …
              </>
            ) : (
              <>
                <Mark className='size-5' /> Continue with {name}
              </>
            )}
          </Button>
        ))}
      </div>
      <p role='status' className='sr-only'>
        {opening && 'Opening the sign-in page'}
      </p>
    </>
  );
}

/** Adds this provider as a sign-in method of the signed-in account. */
export function ConnectButton({ provider, name, label = 'Connect' }) {
  const [opening, setOpening] = useOpening();
  const submit = (event) => {
    if (opening) event.preventDefault();
    else setOpening(provider);
  };
  return (
    <form action='/auth/link' method='post' onSubmit={submit}>
      <input type='hidden' name='provider' value={provider} />
      <Button
        type='submit'
        variant='outline'
        aria-label={opening ? `Opening ${name}` : `Connect ${name}`}
        aria-disabled={opening ? true : undefined}
        className='aria-disabled:cursor-default aria-disabled:opacity-60 max-sm:h-11 max-sm:px-4'
      >
        {opening ? (
          <>
            <Spinner aria-hidden='true' role={undefined} aria-label={undefined} /> Opening {name}…
          </>
        ) : (
          label
        )}
      </Button>
    </form>
  );
}
