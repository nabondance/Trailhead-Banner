import { Suspense } from 'react';
import AccountHeader from '@/components/app/account/AccountHeader';
import Panel from '@/components/app/account/Panel';
import TrailheadSnapshot, { ProfileUnavailable, SnapshotSkeleton } from '@/components/app/account/TrailheadSnapshot';
import UsernameForm from '@/components/app/account/UsernameForm';
import { requireUser } from '@/utils/auth/currentUser';
import { getProfile } from '@/utils/account/accountData';

const title = 'Trailhead profile | Trailhead Banner';
const description = 'The Trailhead username linked to your Trailhead Banner account.';
const url = 'https://thb.nabondance.me/account/trailhead';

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

export default async function TrailheadProfilePage() {
  const user = await requireUser('/account/trailhead');
  const profile = await getProfile(user.id);
  return (
    <>
      <AccountHeader title='Trailhead profile' />
      <div className='grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        {profile ? (
          <Panel title='Trailhead username'>
            <UsernameForm username={profile.username} />
          </Panel>
        ) : (
          <ProfileUnavailable />
        )}
        {profile?.username && (
          <Suspense key={profile.username} fallback={<SnapshotSkeleton />}>
            <TrailheadSnapshot userId={user.id} profile={profile} />
          </Suspense>
        )}
      </div>
    </>
  );
}
