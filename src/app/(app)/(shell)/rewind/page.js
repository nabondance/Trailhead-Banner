import { cacheLife } from 'next/cache';
import FreshVisit from '@/components/app/FreshVisit';
import RewindClosed from '@/components/app/rewind/RewindClosed';
import SnowGlobePage from '@/components/app/rewind/SnowGlobePage';
import JsonLd from '@/components/JsonLd';
import { getLateProfile } from '@/utils/account/profile';
import { getGenerationCount } from '@/utils/bannerCountUtils';
import { REWIND_YEAR, isRewindOpen } from '@/utils/rewindPeriod';
import { breadcrumbJsonLd, pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: `Trailhead Rewind ${REWIND_YEAR} – Your Year in a Snow Globe`,
  description: `Shake a 3D snow globe filled with your ${REWIND_YEAR} Trailhead achievements, then share it as an image or video.`,
  path: '/rewind',
  imageAlt: 'Trailhead Rewind – your Trailhead year in review',
});

// The page opens and closes with the Rewind period, one hour late at most
async function getPeriod() {
  'use cache';
  cacheLife('minutes');
  return { open: isRewindOpen(), thisYear: new Date().getUTCFullYear() };
}

export default async function Rewind() {
  const { open, thisYear } = await getPeriod();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('Trailhead Rewind', '/rewind')} />
      {open ? (
        <FreshVisit>
          <SnowGlobePage
            count={await getGenerationCount('rewinds', REWIND_YEAR)}
            accountUsername={getLateProfile((profile) => profile.username)}
          />
        </FreshVisit>
      ) : (
        // closed from February to November: the next edition is this year's
        <RewindClosed nextYear={thisYear} />
      )}
    </>
  );
}
