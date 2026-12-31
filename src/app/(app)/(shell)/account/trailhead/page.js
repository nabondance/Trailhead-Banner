import { Fragment, Suspense } from 'react';
import { BadgeCheck } from 'lucide-react';
import AccountHeader from '@/components/app/account/AccountHeader';
import FreshVisit from '@/components/app/FreshVisit';
import Panel from '@/components/app/account/Panel';
import ShowcaseToggle from '@/components/app/account/ShowcaseToggle';
import TrailheadSnapshot, { ProfileUnavailable, SnapshotSkeleton } from '@/components/app/account/TrailheadSnapshot';
import UsernameForm from '@/components/app/account/UsernameForm';
import VerifyProfile from '@/components/app/account/VerifyProfile';
import { requireUser } from '@/utils/auth/currentUser';
import { createSupabaseServerClient } from '@/utils/auth/serverClient';
import { getProfile } from '@/utils/account/profile';
import { readCode } from '@/utils/account/verification';
import { within } from '@/utils/account/within';
import { pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'Trailhead profile | Trailhead Banner',
  description: 'The Trailhead username linked to your Trailhead Banner account.',
  path: '/account/trailhead',
  noindex: true,
});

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

// Read apart from the profile: without this table, the page still works
async function readShowcase(userId) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('showcased_banners')
    .select('enabled, image_updated_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) console.error('[Account] Showcase read failed:', error.message);
  return { enabled: Boolean(data?.enabled), shown: Boolean(data?.image_updated_at) };
}

export const instant = false;

export default async function TrailheadProfilePage() {
  const user = await requireUser('/account/trailhead');
  const profile = await getProfile(user.id);
  const pendingCode = profile?.thUserId && !profile.verified ? await readPendingCode(user.id, profile.thUserId) : null;
  const showcase = profile?.verified && (await readShowcase(user.id));
  return (
    <FreshVisit>
      <AccountHeader title='Trailhead profile' />
      <div className='grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        {profile ? (
          <div className='grid grid-cols-[minmax(0,1fr)] gap-4'>
            <Panel title='Trailhead username' action={profile.verified && <Verified />}>
              <UsernameForm username={profile.username} />
            </Panel>
            {profile.thUserId && (
              <Fragment key={profile.thUserId}>
                <VerifyProfile pendingCode={pendingCode} verified={profile.verified} />
                <ShowcaseToggle {...showcase} locked={!profile.verified} />
              </Fragment>
            )}
          </div>
        ) : (
          <ProfileUnavailable />
        )}
        {profile?.username && (
          <Suspense key={profile.username} fallback={<SnapshotSkeleton />}>
            <TrailheadSnapshot profile={profile} />
          </Suspense>
        )}
      </div>
    </FreshVisit>
  );
}
