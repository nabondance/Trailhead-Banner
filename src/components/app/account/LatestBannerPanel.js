import { getLastOwnBanner } from '@/utils/account/accountData';
import { findLatestBanner } from '@/utils/account/latestBannerImage';
import { readSetup, setupToRequest } from '@/utils/bannerSetup';
import { daysAgo } from './daysAgo';
import LatestBanner from './LatestBanner';

/** The last banner made of the claimed profile. Nothing while there is none, or when it can't be read. */
export default async function LatestBannerPanel({ userId, profile }) {
  if (!profile?.username) return null;
  const [banner, image] = await Promise.all([
    getLastOwnBanner(userId, profile.thUserId),
    findLatestBanner(userId, profile.thUserId),
  ]);
  if (!banner) return null;
  // `hasCustomBackgroundImage` stands for the uploaded image in the saved options (see sanitizeThbOptions)
  const uploaded = Boolean(banner.thb_options?.hasCustomBackgroundImage);
  return (
    <LatestBanner
      username={profile.username}
      src={image && `/api/account/latest-banner?v=${image.uploadedAt.getTime()}`}
      made={daysAgo(image?.uploadedAt ?? banner.created_at, new Date())}
      request={uploaded ? null : setupToRequest(readSetup(banner.thb_options), profile.username)}
    />
  );
}
