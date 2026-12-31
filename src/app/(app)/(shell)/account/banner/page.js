import AccountHeader from '@/components/app/account/AccountHeader';
import FreshVisit from '@/components/app/FreshVisit';
import Panel from '@/components/app/account/Panel';
import SetupEditor from '@/components/app/account/SetupEditor';
import { ProfileUnavailable } from '@/components/app/account/TrailheadSnapshot';
import UsernameForm from '@/components/app/account/UsernameForm';
import { FavoritesProvider } from '@/components/app/generator/FavoritesContext';
import { KeptBackgroundsProvider } from '@/components/app/generator/KeptBackgroundsContext';
import { getLastOwnBanner } from '@/utils/account/accountData';
import { getKeptBackgrounds } from '@/utils/account/keptBackgrounds';
import { getProfile } from '@/utils/account/profile';
import { watermarkPerk } from '@/utils/account/watermarkPerk';
import { requireUser } from '@/utils/auth/currentUser';
import { DEFAULT_SETUP, readSetup, withKeptBackground } from '@/utils/bannerSetup';
import { pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'My banner | Trailhead Banner',
  description: 'Set up your banner with a live preview and save it in your Trailhead Banner account.',
  path: '/account/banner',
  noindex: true,
});

export const instant = false;

export default async function MyBannerPage({ searchParams }) {
  const user = await requireUser('/account/banner');
  const { edit } = await searchParams;
  const [profile, keptAll] = await Promise.all([getProfile(user.id), getKeptBackgrounds(user.id)]);
  const kept = profile && keptAll;
  // "Edit" on the latest banner opens its options instead of the saved setup
  const latest = edit === 'latest' && profile ? await getLastOwnBanner(user.id, profile.thUserId) : null;
  const setup = latest ? readSetup(latest.thb_options) : (profile?.setup ?? DEFAULT_SETUP);
  return (
    <FreshVisit>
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
              watermark={watermarkPerk(profile)}
            />
          </KeptBackgroundsProvider>
        </FavoritesProvider>
      ) : (
        <Panel title='Add your Trailhead username'>
          <UsernameForm />
        </Panel>
      )}
    </FreshVisit>
  );
}
