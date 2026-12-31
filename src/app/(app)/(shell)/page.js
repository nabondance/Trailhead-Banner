import { Suspense } from 'react';
import { after } from 'next/server';
import { warmBannerData } from '@/banner/api/warmBannerData';
import Announcements, { Bar } from '@/components/app/generator/Announcements';
import BannerGenerator from '@/components/app/generator/BannerGenerator';
import { FavoritesProvider, LateFavoritesProvider } from '@/components/app/generator/FavoritesContext';
import GeneratorPage from '@/components/app/generator/GeneratorPage';
import { KeptBackgroundsProvider } from '@/components/app/generator/KeptBackgroundsContext';
import Showcase from '@/components/app/generator/Showcase';
import SponsorsSection from '@/components/app/generator/SponsorsSection';
import { getHomeNotice } from '@/utils/account/outdatedBanner';
import { getBannerCount, getGenerationCount, formatBannerCount } from '@/utils/bannerCountUtils';
import { setupToRequest } from '@/utils/bannerSetup';
import { APP_ENV } from '@/utils/envUtils';
import { SIGNED_OUT_START, getGeneratorStart } from '@/utils/generatorStart';
import { SITE_URL, pageMetadata } from '@/utils/seoUtils';

const title = 'Trailhead Banner – LinkedIn Banner for Trailblazers';
const description =
  'Instantly generate a professional LinkedIn banner showcasing your Salesforce Trailhead badges, certifications, and rank.';

export async function generateMetadata() {
  const formattedCount = formatBannerCount(await getBannerCount());
  return pageMetadata({
    title,
    description: formattedCount ? `${description} ${formattedCount} banners generated.` : description,
    ogDescription: description,
    imageAlt: 'Trailhead Banner – LinkedIn Banner for Trailblazers',
  });
}

const PreviewBar = () => (
  <Bar alert>
    This version isn&apos;t released yet. The live site is{' '}
    <a href={SITE_URL} className='font-medium underline decoration-primary underline-offset-4'>
      thb.nabondance.me
    </a>
    .
  </Bar>
);

async function PersonalGenerator({ searchParams, count }) {
  const start = await getGeneratorStart(await searchParams);
  // Not awaited: the page is sent first
  const warmed = start.username ? warmBannerData(setupToRequest(start.setup, start.username)) : null;
  if (warmed) after(() => warmed);
  return (
    <FavoritesProvider favorites={start.favorites}>
      <KeptBackgroundsProvider kept={start.kept}>
        <BannerGenerator count={count} start={start} outdated={warmed && getHomeNotice(warmed)} />
      </KeptBackgroundsProvider>
    </FavoritesProvider>
  );
}

export default async function Home({ searchParams }) {
  const count = await getGenerationCount('banners');
  return (
    <GeneratorPage
      title='Generate your LinkedIn banner'
      subtitle='With your Trailhead data: rank, badges and certifications.'
      before={
        <>
          {APP_ENV !== 'production' && <PreviewBar />}
          <Announcements />
        </>
      }
      after={
        <>
          <Showcase />
          <SponsorsSection />
        </>
      }
    >
      <Suspense
        fallback={
          // Inert: what is typed here would be lost when the real form takes its place
          <div inert>
            <LateFavoritesProvider>
              <BannerGenerator count={count} start={SIGNED_OUT_START} />
            </LateFavoritesProvider>
          </div>
        }
      >
        <PersonalGenerator searchParams={searchParams} count={count} />
      </Suspense>
    </GeneratorPage>
  );
}
