'use client';

import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { useMockAuth } from '@/components/mockup/mock-auth';

export default function LoginPageV2() {
  const { signIn } = useMockAuth();
  const router = useRouter();

  const continueWith = () => {
    signIn();
    router.push('/mockup-v2/account');
  };

  return (
    <div className='mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-6 py-12 md:grid-cols-12 lg:py-16'>
      <div className='md:col-span-5'>
        <h1 className='font-heading text-[2.375rem] leading-[1.05] font-bold'>Sign in</h1>
        <p className='mt-3 text-muted-foreground'>
          Use your Google or GitHub account. If you have never signed in before, this creates your account.
        </p>
        <div className='mt-8 flex max-w-sm flex-col gap-3'>
          <Button variant='outline' className='h-12 justify-start bg-card px-4 text-base' onClick={continueWith}>
            Continue with Google
          </Button>
          <Button variant='outline' className='h-12 justify-start bg-card px-4 text-base' onClick={continueWith}>
            Continue with GitHub
          </Button>
        </div>
        <p className='mt-6 max-w-sm text-sm text-muted-foreground'>
          We store your name, email address and avatar. There is no password. You can delete your account at any time
          from the account page. See the{' '}
          <a href='#' className='underline underline-offset-4'>
            privacy policy
          </a>
          .
        </p>
      </div>

      <div className='md:col-span-7 md:border-l md:pl-16'>
        <h2 className='font-heading text-[1.75rem] font-semibold'>You don't need an account to make a banner</h2>
        <p className='mt-3 max-w-[58ch] text-muted-foreground'>
          Making and downloading banners works without signing in, and will stay that way. An account only keeps a few
          things between visits:
        </p>
        <dl className='mt-6 max-w-[58ch] divide-y border-y'>
          {[
            ['Your setup', 'Layout, background, counters and certification options, reapplied when you come back.'],
            ['Favourite backgrounds', 'A shortlist from the library of 33.'],
            ['Your Trailhead username', 'Filled in for you on the banner page.'],
            ['GitHub star perks', 'If you starred the repository: no watermark, and data newer than 15 minutes.'],
          ].map(([term, detail]) => (
            <div key={term} className='grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-6'>
              <dt className='font-medium'>{term}</dt>
              <dd className='text-muted-foreground'>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
