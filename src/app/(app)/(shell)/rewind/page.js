import RewindClosed from '@/components/app/rewind/RewindClosed';
import SnowGlobePage from '@/components/app/rewind/SnowGlobePage';
import JsonLd from '@/components/JsonLd';
import { getCurrentProfile } from '@/utils/account/profile';
import { getGenerationCount } from '@/utils/bannerCountUtils';
import { REWIND_YEAR, isRewindOpen } from '@/utils/rewindPeriod';
import { breadcrumbJsonLd, pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: `Trailhead Rewind ${REWIND_YEAR} – Your Year in a Snow Globe`,
  description: `Shake a 3D snow globe filled with your ${REWIND_YEAR} Trailhead achievements, then share it as an image or video.`,
  path: '/rewind',
  imageAlt: 'Trailhead Rewind – your Trailhead year in review',
});

// Rendered on every request (the header reads the session), so the page opens and closes with the Rewind period
export default async function Rewind() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('Trailhead Rewind', '/rewind')} />
      {isRewindOpen() ? (
        <SnowGlobePage
          count={await getGenerationCount('rewinds', REWIND_YEAR)}
          username={(await getCurrentProfile())?.username ?? ''}
        />
      ) : (
        // closed from February to November: the next edition is this year's
        <RewindClosed nextYear={new Date().getUTCFullYear()} />
      )}
    </>
  );
}
