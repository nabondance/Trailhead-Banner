import { after } from 'next/server';
import { Check, LogOut, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountHeader from '@/components/app/account/AccountHeader';
import DeleteAccount from '@/components/app/account/DeleteAccount';
import Panel from '@/components/app/account/Panel';
import StarCheck from '@/components/app/account/StarCheck';
import { Avatar, SignOutForm } from '@/components/app/AccountMenu';
import { GitHubMark, GoogleMark } from '@/components/app/BrandMarks';
import { ConnectButton } from '@/components/app/ProviderButtons';
import { checkStar, isStarOutdated } from '@/utils/account/githubStar';
import { BASE_LIMIT, STARRED_LIMIT } from '@/utils/account/keptBackgroundLimit';
import { getProfile } from '@/utils/account/profile';
import { REPO, REPO_URL } from '@/utils/account/repo';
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
  taken: (name) =>
    `This ${name} account already has its own Trailhead Banner account. To connect it here, sign in with it and delete that account first.`,
  cancelled: (name) => `${name} was not connected.`,
  failed: (name) => `${name} couldn't be connected. Please try again.`,
};

function starStatus({ githubUsername, hasStarred, starCheckedAt }) {
  if (hasStarred) return `Starred. You can keep ${STARRED_LIMIT} background images.`;
  const perk = `to keep ${STARRED_LIMIT} background images instead of ${BASE_LIMIT}.`;
  if (!githubUsername) return `Connect GitHub and star the project ${perk}`;
  return `${starCheckedAt ? 'Not starred. ' : ''}Star the project ${perk}`;
}

export default async function SettingsPage({ searchParams }) {
  const user = await requireUser('/account/settings');
  const shown = displayUser(user);
  const isConnected = (provider) => Boolean(user.app_metadata?.providers?.includes(provider));
  const profile = await getProfile(user.id);
  // Shown as stored: the page doesn't wait for GitHub
  if (profile?.githubUsername && isStarOutdated(profile.starCheckedAt)) after(() => checkStar(user));
  const { link, provider: tried } = await searchParams;
  const missing = PROVIDERS.find(([provider]) => provider === tried && !isConnected(provider));
  const problem = missing && Object.hasOwn(LINK_PROBLEMS, link) && LINK_PROBLEMS[link](missing[1]);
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
            {PROVIDERS.map(([provider, label, Mark]) => {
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
                    <ConnectButton provider={provider} name={label} />
                  )}
                </li>
              );
            })}
          </ul>
          {problem && (
            <p role='alert' className='mt-3 text-sm text-destructive'>
              {problem}
            </p>
          )}
        </Panel>
        {profile && (
          <Panel title='GitHub star'>
            <div className='flex flex-wrap items-center gap-3 text-sm'>
              <Star className={`size-5 shrink-0 ${profile.hasStarred ? 'fill-highlight text-highlight' : ''}`} />
              <p className='min-w-0 flex-1 max-sm:basis-[calc(100%-2rem)]'>
                <a
                  href={REPO_URL}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='relative inline-block font-medium break-words underline decoration-primary underline-offset-4 max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-3'
                >
                  {REPO}
                </a>
                <span className='block text-xs text-muted-foreground'>{starStatus(profile)}</span>
              </p>
              {profile.githubUsername ? (
                <StarCheck />
              ) : (
                <ConnectButton provider='github' name='GitHub' label='Connect GitHub' />
              )}
            </div>
          </Panel>
        )}
        <Panel title='Delete account' className='border-destructive/30'>
          <DeleteAccount />
        </Panel>
      </div>
    </>
  );
}
