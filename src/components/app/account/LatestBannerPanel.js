import { getLastOwnBanner } from '@/utils/account/accountData';
import { findLatestBanner, previewOf } from '@/utils/account/latestBannerImage';
import { getKeptBackgrounds } from '@/utils/account/keptBackgrounds';
import { getAccountNotice } from '@/utils/account/outdatedBanner';
import { repeatRequest } from '@/utils/bannerSetup';
import { daysAgo } from './daysAgo';
import LatestBanner from './LatestBanner';
import SideColumn from './SideColumn';

/** The last banner made of the claimed profile, next to `children`. Only them while there is none, or when it can't be read. */
export default async function LatestBannerPanel({ userId, profile, children }) {
  if (!profile?.username) return <SideColumn>{children}</SideColumn>;
  const [banner, image, kept] = await Promise.all([
    getLastOwnBanner(userId, profile.thUserId),
    findLatestBanner(userId, profile.thUserId),
    getKeptBackgrounds(userId),
  ]);
  if (!banner) return <SideColumn>{children}</SideColumn>;
  return (
    <LatestBanner
      username={profile.username}
      src={image && `/api/account/latest-banner?v=${image.uploadedAt.getTime()}`}
      preview={image && previewOf(image)}
      made={daysAgo(image?.uploadedAt ?? banner.created_at, new Date())}
      request={repeatRequest(banner, profile.username, kept?.images)}
      outdated={getAccountNotice(userId, profile)}
    >
      {children}
    </LatestBanner>
  );
}
