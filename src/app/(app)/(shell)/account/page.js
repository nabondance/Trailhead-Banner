import { Suspense } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountHeader from '@/components/app/account/AccountHeader';
import BannersMade from '@/components/app/account/BannersMade';
import LatestBannerPanel from '@/components/app/account/LatestBannerPanel';
import Panel from '@/components/app/account/Panel';
import Progress from '@/components/app/account/Progress';
import TrailheadSnapshot, { ProfileUnavailable, SnapshotSkeleton } from '@/components/app/account/TrailheadSnapshot';
import UsernameForm from '@/components/app/account/UsernameForm';
import { displayUser, requireUser } from '@/utils/auth/currentUser';
import { getProfile } from '@/utils/account/profile';

const title = 'Your account | Trailhead Banner';
const description = 'Your Trailhead profile at a glance and the banners you made with Trailhead Banner.';
const url = 'https://thb.nabondance.me/account';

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

export default async function AccountPage() {
  const user = await requireUser('/account');
  const { name, email } = displayUser(user);
  const profile = await getProfile(user.id);
  return (
    <>
      <AccountHeader title={name === email ? 'Welcome back' : `Welcome back, ${name.split(' ')[0]}`}>
        <Button
          nativeButton={false}
          render={<Link href='/' />}
          className='h-11 px-5 text-base font-semibold max-sm:hidden'
        >
          <Plus /> New banner
        </Button>
      </AccountHeader>
      <div className='grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'>
        <LatestBannerPanel userId={user.id} profile={profile} />
        <div className='xl:row-span-3'>
          {!profile ? (
            <ProfileUnavailable />
          ) : profile.username ? (
            <Suspense fallback={<SnapshotSkeleton />}>
              <TrailheadSnapshot profile={profile} />
            </Suspense>
          ) : (
            <Panel title='Add your Trailhead username'>
              <UsernameForm />
            </Panel>
          )}
        </div>
        <Progress
          userId={user.id}
          thUserId={profile?.thUserId}
          verified={profile?.verified}
          className='xl:col-start-1'
        />
        <BannersMade userId={user.id} className='xl:col-start-1' />
      </div>
    </>
  );
}
