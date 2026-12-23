import AccountHeader from '@/components/app/account/AccountHeader';
import Panel from '@/components/app/account/Panel';
import SetupEditor from '@/components/app/account/SetupEditor';
import { ProfileUnavailable } from '@/components/app/account/TrailheadSnapshot';
import UsernameForm from '@/components/app/account/UsernameForm';
import { FavoritesProvider } from '@/components/app/generator/FavoritesContext';
import { KeptBackgroundsProvider } from '@/components/app/generator/KeptBackgroundsContext';
import { getLastOwnBanner } from '@/utils/account/accountData';
import { getKeptBackgrounds } from '@/utils/account/keptBackgrounds';
import { getProfile } from '@/utils/account/profile';
import { requireUser } from '@/utils/auth/currentUser';
import { DEFAULT_SETUP, readSetup, withKeptBackground } from '@/utils/bannerSetup';

const title = 'My banner | Trailhead Banner';
const description = 'Set up your banner with a live preview and save it in your Trailhead Banner account.';
const url = 'https://thb.nabondance.me/account/banner';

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

export default async function MyBannerPage({ searchParams }) {
  const user = await requireUser('/account/banner');
  const { edit } = await searchParams;
  const profile = await getProfile(user.id);
  // "Edit" on the latest banner opens its options instead of the saved setup
  const latest = edit === 'latest' && profile ? await getLastOwnBanner(user.id, profile.thUserId) : null;
  const kept = profile && (await getKeptBackgrounds(user.id));
  const setup = latest ? readSetup(latest.thb_options) : (profile?.setup ?? DEFAULT_SETUP);
  return (
    <>
      <AccountHeader title='My banner' />
      {!profile ? (
        <ProfileUnavailable />
      ) : profile.username ? (
        <FavoritesProvider favorites={profile.favorites}>
          <KeptBackgroundsProvider kept={kept}>
            <SetupEditor
              key={`${profile.username} ${edit}`}
              username={profile.username}
              saved={profile.setup}
              setup={withKeptBackground(setup, kept?.images)}
            />
          </KeptBackgroundsProvider>
        </FavoritesProvider>
      ) : (
        <Panel title='Add your Trailhead username'>
          <UsernameForm />
        </Panel>
      )}
    </>
  );
}
