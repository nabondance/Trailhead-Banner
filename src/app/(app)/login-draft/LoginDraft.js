'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Check, CircleAlert, Heart, Save, Sparkles, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Shell, { DEMO_USER, DraftPanel } from '../home-draft/Shell';
import { GitHubMark } from '../home-draft/HomeDraft';

const GoogleMark = (props) => (
  <svg viewBox='0 0 24 24' aria-hidden='true' {...props}>
    <path
      fill='#4285F4'
      d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z'
    />
    <path
      fill='#34A853'
      d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z'
    />
    <path
      fill='#FBBC05'
      d='M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z'
    />
    <path
      fill='#EA4335'
      d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z'
    />
  </svg>
);

const PERKS = [
  { icon: Save, text: 'Your banner setup saved, back in one click' },
  { icon: UserRound, text: 'Your Trailhead username filled in for you' },
  { icon: Heart, text: 'Your favorite backgrounds, one tap away' },
  { icon: Sparkles, text: 'More features on the way', more: true },
];

const TAGLINE = [
  'Your banner, remembered.',
  'A free account keeps your setup and your username, ready for the next certification.',
];

function SignInCard({ error }) {
  return (
    <div className='rounded-xl border bg-card p-6 text-center shadow-sm sm:p-8'>
      <Image
        src='/assets/logos/trailhead-banner-logo.svg'
        alt=''
        width={56}
        height={56}
        className='mx-auto drop-shadow-[0_0_8px_var(--brand)]'
      />
      <h2 className='mt-4 text-xl font-semibold'>Sign in to Trailhead Banner</h2>
      <p className='mt-1 text-sm text-muted-foreground'>New here? The same button creates your account.</p>
      {error && (
        <p
          role='alert'
          className='mt-5 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-left text-sm'
        >
          <CircleAlert className='mt-0.5 size-4 shrink-0 text-destructive' />
          Sign-in was cancelled or didn&apos;t go through. Try again, or use the other provider.
        </p>
      )}
      <div className='mt-6 space-y-3'>
        <Button variant='outline' size='lg' className='h-11 w-full gap-2.5 bg-card text-base'>
          <GoogleMark className='size-5' /> Continue with Google
        </Button>
        <Button variant='outline' size='lg' className='h-11 w-full gap-2.5 bg-card text-base'>
          <GitHubMark className='size-5' /> Continue with GitHub
        </Button>
      </div>
      <p className='mt-6 border-t pt-5 text-xs text-muted-foreground'>
        No password to remember. We only keep your name, email and avatar from the provider.
        <br />
        By continuing you agree to the{' '}
        <a href='/legal' className='text-foreground underline decoration-primary underline-offset-4'>
          Terms and privacy
        </a>
        .
      </p>
    </div>
  );
}

function Welcome() {
  const [skipped, setSkipped] = useState(false);
  return (
    <div className='mx-auto max-w-lg rounded-xl border bg-card p-6 shadow-sm sm:p-8'>
      <p className='text-sm text-muted-foreground'>Welcome, Nathan</p>
      <h1 className='mt-1 text-2xl font-semibold'>Which Trailhead profile is yours?</h1>
      <p className='mt-2 text-sm text-muted-foreground'>
        We fill it in for you on the banner page. Trailhead has no sign-in we can use, so we take your word for it. You
        can change it later in your account.
      </p>
      <div className='relative mt-6'>
        <Input defaultValue='nabondance' className='h-11 border-success bg-card pr-10 text-base' />
        <Check className='absolute top-1/2 right-3 size-4 -translate-y-1/2 text-success' />
      </div>
      <p className='mt-2 text-sm text-muted-foreground'>
        Public profile found. Filled in from the banner you just made.
      </p>
      <div className='mt-8 flex flex-wrap items-center gap-3'>
        <Button size='lg' className='h-11 px-6 text-base font-semibold'>
          Save and continue
        </Button>
        <button
          type='button'
          onClick={() => setSkipped(true)}
          className='text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline'
        >
          {skipped ? 'Skipped (draft)' : 'Skip for now'}
        </button>
      </div>
    </div>
  );
}

export default function LoginDraft({ brandFont, stars }) {
  const [step, setStep] = useState('signin');
  const [title, sub] = TAGLINE;

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      user={step === 'welcome' ? DEMO_USER : null}
      panel={<DraftPanel rows={[['Step', step, setStep, ['signin', 'error', 'welcome']]]} />}
    >
      <main className='mx-auto w-full max-w-5xl px-4 pt-16 sm:pt-24'>
        {step === 'welcome' ? (
          <Welcome />
        ) : (
          <div className='grid items-center gap-10 md:grid-cols-[1fr_400px] md:gap-16'>
            <div>
              <h1 className={`${brandFont} text-3xl sm:text-4xl`}>{title}</h1>
              <p className='mt-3 text-lg text-muted-foreground'>{sub}</p>
              <ul className='mt-8 space-y-4'>
                {PERKS.map(({ icon: Icon, text, more }) => (
                  <li key={text} className={`flex items-center gap-3 ${more ? 'text-muted-foreground' : ''}`}>
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                        more ? 'border border-dashed' : 'bg-highlight/15 text-foreground'
                      }`}
                    >
                      <Icon className='size-4' />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
              <Image
                src='/assets/examples/default.webp'
                alt=''
                width={1584}
                height={396}
                className='mt-10 hidden w-full rounded-md border shadow-sm md:block'
              />
            </div>
            <SignInCard error={step === 'error'} />
          </div>
        )}
      </main>
    </Shell>
  );
}
