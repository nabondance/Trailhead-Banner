import { Suspense } from 'react';
import { BadgeCheck } from 'lucide-react';
import AccountHeader from '@/components/app/account/AccountHeader';
import Panel from '@/components/app/account/Panel';
import TrailheadSnapshot, { ProfileUnavailable, SnapshotSkeleton } from '@/components/app/account/TrailheadSnapshot';
import UsernameForm from '@/components/app/account/UsernameForm';
import VerifyProfile from '@/components/app/account/VerifyProfile';
import { requireUser } from '@/utils/auth/currentUser';
import { getProfile } from '@/utils/account/profile';
import { readCode } from '@/utils/account/verification';
import { within } from '@/utils/account/within';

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

function Verified() {
  return (
    <span className='flex items-center gap-1 text-sm font-medium'>
      <BadgeCheck className='size-4 text-success' /> Verified
    </span>
  );
}

const CODE_MS = 1500;

const readPendingCode = (userId, thUserId) =>
  within(CODE_MS, () => readCode(userId, thUserId)).catch((error) => {
    console.error('[Account] Verification code read failed:', error.message);
    return null;
  });

export default async function TrailheadProfilePage() {
  const user = await requireUser('/account/trailhead');
  const profile = await getProfile(user.id);
  const pendingCode = profile?.thUserId && !profile.verified ? await readPendingCode(user.id, profile.thUserId) : null;
  return (
    <>
      <AccountHeader title='Trailhead profile' />
      <div className='grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        {profile ? (
          <div className='grid grid-cols-[minmax(0,1fr)] gap-4'>
            <Panel title='Trailhead username' action={profile.verified && <Verified />}>
              <UsernameForm username={profile.username} />
            </Panel>
            {profile.thUserId && (
              <VerifyProfile key={profile.thUserId} pendingCode={pendingCode} verified={profile.verified} />
            )}
          </div>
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
