import Link from 'next/link';
import { after } from 'next/server';
import { Check, Gift, Heart, LogOut, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountHeader from '@/components/app/account/AccountHeader';
import FreshVisit from '@/components/app/FreshVisit';
import DeleteAccount from '@/components/app/account/DeleteAccount';
import GitHubCheck from '@/components/app/account/GitHubCheck';
import Panel from '@/components/app/account/Panel';
import { Avatar, SignOutForm } from '@/components/app/AccountMenu';
import { GitHubMark, GoogleMark } from '@/components/app/BrandMarks';
import { ConnectButton } from '@/components/app/ProviderButtons';
import { isCheckOutdated } from '@/utils/account/githubCheck';
import { checkSponsor } from '@/utils/account/githubSponsor';
import { checkStar } from '@/utils/account/githubStar';
import { BASE_LIMIT, STARRED_LIMIT } from '@/utils/account/keptBackgroundLimit';
import { getProfile } from '@/utils/account/profile';
import { REPO, REPO_URL, SPONSORS_URL } from '@/utils/account/repo';
import { watermarkPerk } from '@/utils/account/watermarkPerk';
import { displayUser, requireUser } from '@/utils/auth/currentUser';
import { pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'Account settings | Trailhead Banner',
  description: 'How you sign in to your Trailhead Banner account.',
  path: '/account/settings',
  noindex: true,
});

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
  if (hasStarred) return 'Starred. Thank you!';
  if (!githubUsername) return 'Connect GitHub and star the project.';
  return starCheckedAt ? 'Not starred.' : 'Not checked yet.';
}

function sponsorStatus({ githubUsername, sponsor, sponsorCheckedAt }) {
  if (sponsor) {
    const { monthly, oneTime } = sponsor;
    const amounts = [monthly && `$${monthly} a month`, oneTime && `$${oneTime} one time`].filter(Boolean);
    return `${amounts.join(', ') || 'You are a sponsor'}. Thank you!`;
  }
  if (!githubUsername) return 'Connect GitHub to show your sponsorship here.';
  return sponsorCheckedAt ? 'Not a sponsor.' : 'Not checked yet.';
}

// How to get to the perk of the sponsors, once sponsor
const PERK_STEPS = {
  verify: ['/account/trailhead', 'Verify your Trailhead profile to use it'],
  ready: ['/account/banner', 'Turn it on in My banner'],
};

function SponsorPerk({ perk }) {
  const [href, step] = PERK_STEPS[perk] ?? [];
  return (
    <>
      <PerkIcon earned={perk === 'ready'} />
      <p>
        Your own banner without the watermark
        {step && (
          <Link
            href={href}
            className='relative block w-fit text-xs underline decoration-primary underline-offset-4 max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-3.5'
          >
            {step}
          </Link>
        )}
      </p>
    </>
  );
}

function PerkIcon({ earned }) {
  return earned ? (
    <Check className='size-5 shrink-0 text-success' />
  ) : (
    <Gift className='size-5 shrink-0 text-muted-foreground' />
  );
}

function GitHubPanel({ title, icon, href, linkText, status, kind, found, githubLinked, children }) {
  return (
    <Panel title={title}>
      <div className='flex flex-wrap items-center gap-3 text-sm'>
        {icon}
        <p className='min-w-0 flex-1 max-sm:basis-[calc(100%-2rem)]'>
          <a
            href={href}
            target='_blank'
            rel='noopener noreferrer'
            className='relative inline-block font-medium break-words underline decoration-primary underline-offset-4 max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-3'
          >
            {linkText}
          </a>
          <span className='block text-xs text-muted-foreground'>{status}</span>
        </p>
        {githubLinked ? (
          <GitHubCheck kind={kind} found={found} />
        ) : (
          <ConnectButton provider='github' name='GitHub' label='Connect GitHub' />
        )}
      </div>
      <div className='mt-4 flex items-center gap-3 border-t pt-4 text-sm'>{children}</div>
    </Panel>
  );
}

export const instant = false;

export default async function SettingsPage({ searchParams }) {
  const user = await requireUser('/account/settings');
  const shown = displayUser(user);
  const isConnected = (provider) => Boolean(user.app_metadata?.providers?.includes(provider));
  const profile = await getProfile(user.id);
  // Shown as stored: the page doesn't wait for GitHub
  if (profile?.githubUsername) {
    if (isCheckOutdated(profile.starCheckedAt)) after(() => checkStar(user));
    if (isCheckOutdated(profile.sponsorCheckedAt)) after(() => checkSponsor(user));
  }
  const { link, provider: tried } = await searchParams;
  const missing = PROVIDERS.find(([provider]) => provider === tried && !isConnected(provider));
  const problem = missing && Object.hasOwn(LINK_PROBLEMS, link) && LINK_PROBLEMS[link](missing[1]);
  return (
    <FreshVisit>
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
          <>
            <GitHubPanel
              title='GitHub star'
              icon={<Star className={`size-5 shrink-0 ${profile.hasStarred ? 'fill-highlight text-highlight' : ''}`} />}
              href={REPO_URL}
              linkText={REPO}
              status={starStatus(profile)}
              kind='star'
              found={profile.hasStarred}
              githubLinked={Boolean(profile.githubUsername)}
            >
              <PerkIcon earned={profile.hasStarred} />
              <p>
                Keep {STARRED_LIMIT} background images instead of {BASE_LIMIT}
              </p>
            </GitHubPanel>
            <GitHubPanel
              title='GitHub Sponsors'
              icon={<Heart className={`size-5 shrink-0 ${profile.sponsor ? 'fill-highlight text-highlight' : ''}`} />}
              href={SPONSORS_URL}
              linkText='Sponsor Trailhead Banner'
              status={sponsorStatus(profile)}
              kind='sponsor'
              found={Boolean(profile.sponsor)}
              githubLinked={Boolean(profile.githubUsername)}
            >
              <SponsorPerk perk={watermarkPerk(profile)} />
            </GitHubPanel>
          </>
        )}
        <Panel title='Delete account' className='border-destructive/30'>
          <DeleteAccount />
        </Panel>
      </div>
    </FreshVisit>
  );
}
