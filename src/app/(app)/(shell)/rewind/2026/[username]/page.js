import { notFound, permanentRedirect } from 'next/navigation';
import SnowGlobePage from '@/components/app/rewind/SnowGlobePage';
import SupabaseUtils from '@/utils/supabaseUtils';
import { REWIND_YEAR, isRewindOpen } from '@/utils/rewindPeriod';
import { pageMetadata } from '@/utils/seoUtils';
import { REWIND_LINK_USERNAME } from '@/utils/usernameValidation';

async function linkUsername(params) {
  const { username } = await params;
  try {
    return decodeURIComponent(username);
  } catch {
    return username;
  }
}

export async function generateMetadata({ params }) {
  const username = (await linkUsername(params)).toLowerCase();
  return pageMetadata({
    title: `${username}'s ${REWIND_YEAR} Trailhead Rewind`,
    description: `${username}'s ${REWIND_YEAR} Trailhead achievements in a 3D snow globe. Shake it, then make your own.`,
    path: `/rewind/${REWIND_YEAR}/${encodeURIComponent(username)}`,
    // personal pages stay out of search results
    noindex: true,
    imageAlt: 'Trailhead Rewind – your Trailhead year in review',
  });
}

export default async function PersonalRewind({ params }) {
  const raw = await linkUsername(params);
  const username = raw.toLowerCase();
  if (!REWIND_LINK_USERNAME.test(username)) notFound();
  if (username !== raw) permanentRedirect(`/rewind/${REWIND_YEAR}/${username}`);

  const { globe, failed } = await SupabaseUtils.getSavedSnowglobe(username, REWIND_YEAR);
  return <SnowGlobePage linkUsername={username} savedGlobe={globe} loadFailed={failed} open={isRewindOpen()} />;
}
