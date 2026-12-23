import { getLastOwnBanner } from '@/utils/account/accountData';
import { daysAgo } from './daysAgo';
import LatestBanner, { LatestBannerUploaded } from './LatestBanner';
import Panel from './Panel';

/** The last banner made of the claimed profile. Nothing while there is none, or when it can't be read. */
export default async function LatestBannerPanel({ userId, profile }) {
  const banner = profile?.username ? await getLastOwnBanner(userId, profile.thUserId) : null;
  if (!banner) return null;
  // `hasCustomBackgroundImage` stands for the uploaded image in the saved options (see sanitizeThbOptions)
  return (
    <Panel
      title='Your latest banner'
      action={<span className='text-xs text-muted-foreground'>Made {daysAgo(banner.created_at, new Date())}</span>}
    >
      {banner.thb_options?.hasCustomBackgroundImage ? (
        <LatestBannerUploaded />
      ) : (
        <LatestBanner username={profile.username} />
      )}
    </Panel>
  );
}
