import Image from 'next/image';
import { redirect } from 'next/navigation';
import { CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GitHubMark, GoogleMark } from '@/components/app/BrandMarks';
import { SideDots } from '@/components/app/Dots';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { safeNextPath } from '@/utils/auth/safeNextPath';

const title = 'Sign in | Trailhead Banner';
const description =
  'Sign in to Trailhead Banner with Google or GitHub to keep your Trailhead username and banner setup for next time.';
const url = 'https://thb.nabondance.me/login';

export const metadata = {
  title,
  description,
  alternates: { canonical: url },
  // Nothing to find here from a search engine: the page stays out of the index and the sitemap
  robots: { index: false, follow: true },
  openGraph: {
    title,
    description,
    url,
    siteName: 'Trailhead Banner',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Trailhead Banner' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

const PROVIDERS = [
  ['google', 'Continue with Google', GoogleMark],
  ['github', 'Continue with GitHub', GitHubMark],
];

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  if (await getCurrentUser()) redirect(next);

  return (
    <>
      <SideDots content={1024} />
      <main className='mx-auto w-full max-w-5xl px-4 pt-8 sm:pt-24'>
        <div className='mx-auto max-w-sm rounded-xl border bg-card p-6 text-center shadow-sm sm:p-8'>
          <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={56} height={56} className='mx-auto' />
          <h1 className='mt-4 text-xl font-semibold'>Sign in to Trailhead Banner</h1>
          <p className='mt-2 text-sm text-pretty text-muted-foreground'>
            Your username and banner setup, filled in next time. New here? The same button creates your account.
          </p>
          {params.error && (
            <p
              role='alert'
              className='mt-5 flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-left text-sm'
            >
              <CircleAlert className='mt-0.5 size-4 shrink-0 text-destructive' />
              Sign-in was cancelled or didn&apos;t go through. Try again, or use the other provider.
            </p>
          )}
          <div className='mt-6 space-y-3'>
            {PROVIDERS.map(([provider, label, Mark]) => (
              <Button
                key={provider}
                variant='outline'
                size='lg'
                nativeButton={false}
                render={<a href={`/auth/login?provider=${provider}&next=${encodeURIComponent(next)}`} />}
                className='h-11 w-full gap-2.5 bg-card text-base'
              >
                <Mark className='size-5' /> {label}
              </Button>
            ))}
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
      </main>
    </>
  );
}
