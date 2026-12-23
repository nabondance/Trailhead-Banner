import AccountHeader from '@/components/app/account/AccountHeader';
import LatestBannerPanel from '@/components/app/account/LatestBannerPanel';
import SavedSetup from '@/components/app/account/SavedSetup';
import { ProfileUnavailable } from '@/components/app/account/TrailheadSnapshot';
import { requireUser } from '@/utils/auth/currentUser';
import { getProfile } from '@/utils/account/profile';

const title = 'My banner | Trailhead Banner';
const description = 'Your latest banner and the setup saved in your Trailhead Banner account.';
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

export default async function MyBannerPage() {
  const user = await requireUser('/account/banner');
  const profile = await getProfile(user.id);
  return (
    <>
      <AccountHeader title='My banner' />
      <div className='grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        <LatestBannerPanel userId={user.id} profile={profile} />
        {profile ? <SavedSetup initial={profile.setup} /> : <ProfileUnavailable />}
      </div>
    </>
  );
}
