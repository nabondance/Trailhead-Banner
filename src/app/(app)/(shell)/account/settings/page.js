import { Check, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountHeader from '@/components/app/account/AccountHeader';
import DeleteAccount from '@/components/app/account/DeleteAccount';
import Panel from '@/components/app/account/Panel';
import { Avatar, SignOutForm } from '@/components/app/AccountMenu';
import { GitHubMark, GoogleMark } from '@/components/app/BrandMarks';
import { displayUser, requireUser } from '@/utils/auth/currentUser';

const title = 'Account settings | Trailhead Banner';
const description = 'How you sign in to your Trailhead Banner account.';
const url = 'https://thb.nabondance.me/account/settings';

export const metadata = {
  title,
  description,
  alternates: { canonical: url },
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
  ['google', 'Google', GoogleMark],
  ['github', 'GitHub', GitHubMark],
];

const LINK_PROBLEMS = {
  taken:
    'This GitHub account already has its own Trailhead Banner account. To connect it here, sign in with it and delete that account first.',
  cancelled: 'GitHub was not connected.',
  failed: "GitHub couldn't be connected. Please try again.",
};

export default async function SettingsPage({ searchParams }) {
  const user = await requireUser('/account/settings');
  const shown = displayUser(user);
  const isConnected = (provider) => Boolean(user.app_metadata?.providers?.includes(provider));
  const problem = !isConnected('github') && LINK_PROBLEMS[(await searchParams).link];
  return (
    <>
      <AccountHeader title='Settings' />
      <div className='grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-4'>
        <section className='flex items-center gap-3 rounded-xl border bg-card p-5 lg:hidden'>
          <Avatar user={shown} className='size-10 text-sm' />
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-medium'>{shown.name}</p>
            {shown.email && <p className='truncate text-xs text-muted-foreground'>{shown.email}</p>}
          </div>
          <SignOutForm>
            <Button type='submit' variant='outline' className='h-11 px-4'>
              <LogOut className='max-[374px]:hidden' /> Sign out
            </Button>
          </SignOutForm>
        </section>
        <Panel title='Sign-in methods'>
          <ul className='divide-y border-y text-sm'>
            {PROVIDERS.filter(([provider]) => isConnected(provider) || provider === 'github').map(
              ([provider, label, Mark]) => {
                const identity = user.identities?.find((entry) => entry.provider === provider)?.identity_data;
                const account = provider === 'github' ? identity?.user_name : identity?.email;
                return (
                  <li key={provider} className='flex items-center gap-3 py-3'>
                    <Mark className='size-5 shrink-0' />
                    <span className='min-w-0 flex-1'>
                      <span className='block font-medium'>{label}</span>
                      {account && <span className='block text-xs break-words text-muted-foreground'>{account}</span>}
                    </span>
                    {isConnected(provider) ? (
                      <span className='flex items-center gap-1'>
                        <Check className='size-4 text-success' /> Connected
                      </span>
                    ) : (
                      <form action='/auth/link' method='post'>
                        <Button
                          type='submit'
                          variant='outline'
                          aria-label='Connect GitHub'
                          className='max-sm:h-11 max-sm:px-4'
                        >
                          Connect
                        </Button>
                      </form>
                    )}
                  </li>
                );
              }
            )}
          </ul>
          {problem && (
            <p role='alert' className='mt-3 text-sm text-destructive'>
              {problem}
            </p>
          )}
        </Panel>
        <Panel title='Delete account' className='border-destructive/30'>
          <DeleteAccount />
        </Panel>
      </div>
    </>
  );
}
