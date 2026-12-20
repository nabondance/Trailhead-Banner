'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Heart, Save, Star } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useMockAuth } from '@/components/mockup/mock-auth';

const PERKS = [
  { icon: Save, text: 'Save your banner config and reapply it in one click' },
  { icon: Heart, text: 'Keep a list of favorite backgrounds' },
  { icon: Bell, text: 'Get notified when a new certification can refresh your banner' },
  { icon: Star, text: 'Unlock perks by starring the GitHub repo' },
];

const GoogleIcon = () => (
  <svg viewBox='0 0 24 24' aria-hidden='true'>
    <path
      fill='#4285F4'
      d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
    />
    <path
      fill='#34A853'
      d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
    />
    <path
      fill='#FBBC05'
      d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
    />
    <path
      fill='#EA4335'
      d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
    />
  </svg>
);

const GitHubIcon = () => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
    <path d='M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12' />
  </svg>
);

export default function LoginPage() {
  const { signIn } = useMockAuth();
  const router = useRouter();

  const continueWith = () => {
    signIn();
    sessionStorage.setItem('thb-mock-onboarding', '1');
    router.push('/mockup/account');
  };

  return (
    <div className='mx-auto grid max-w-5xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20'>
      <div className='hidden md:block'>
        <h1 className='text-3xl font-bold tracking-tight text-balance'>
          An account is optional. It just remembers things for you.
        </h1>
        <ul className='mt-6 flex flex-col gap-4'>
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className='flex items-start gap-3 text-sm'>
              <span className='rounded-md bg-primary/10 p-2 text-primary'>
                <Icon className='size-4' />
              </span>
              <span className='pt-1.5'>{text}</span>
            </li>
          ))}
        </ul>
        <Image
          src='/assets/examples/example1.png'
          alt='Example banner'
          width={1584}
          height={396}
          className='mt-8 h-auto w-full rounded-lg border shadow-lg'
        />
      </div>

      <Card className='mx-auto w-full max-w-sm'>
        <CardHeader className='text-center'>
          <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={56} height={56} className='mx-auto mb-2' />
          <CardTitle className='text-xl'>Sign in to Trailhead Banner</CardTitle>
          <CardDescription>New here? The same button creates your account.</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col gap-3'>
          <Button variant='outline' size='lg' className='h-11' onClick={continueWith}>
            <GoogleIcon /> Continue with Google
          </Button>
          <Button variant='outline' size='lg' className='h-11' onClick={continueWith}>
            <GitHubIcon /> Continue with GitHub
          </Button>
        </CardContent>
        <CardFooter className='flex-col gap-2 text-center text-xs text-muted-foreground'>
          <p>No password to remember. We only store your name, email and avatar.</p>
          <p>
            By continuing you agree to the{' '}
            <Link href='/mockup' className='underline underline-offset-2'>
              Terms & Privacy
            </Link>
            .
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
