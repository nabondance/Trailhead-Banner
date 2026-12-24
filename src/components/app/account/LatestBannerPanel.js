import { getLastOwnBanner } from '@/utils/account/accountData';
import { findLatestBanner } from '@/utils/account/latestBannerImage';
import { getKeptBackgrounds } from '@/utils/account/keptBackgrounds';
import { getAccountNotice } from '@/utils/account/outdatedBanner';
import { repeatRequest } from '@/utils/bannerSetup';
import { daysAgo } from './daysAgo';
import LatestBanner from './LatestBanner';

/** The last banner made of the claimed profile. Nothing while there is none, or when it can't be read. */
export default async function LatestBannerPanel({ userId, profile }) {
  if (!profile?.username) return null;
  const [banner, image, kept] = await Promise.all([
    getLastOwnBanner(userId, profile.thUserId),
    findLatestBanner(userId, profile.thUserId),
    getKeptBackgrounds(userId),
  ]);
  if (!banner) return null;
  return (
    <LatestBanner
      username={profile.username}
      src={image && `/api/account/latest-banner?v=${image.uploadedAt.getTime()}`}
      made={daysAgo(image?.uploadedAt ?? banner.created_at, new Date())}
      request={repeatRequest(banner, profile.username, kept?.images)}
      outdated={getAccountNotice(userId, profile)}
    />
  );
}
