import { after } from 'next/server';
import { warmBannerData } from '@/banner/api/warmBannerData';
import Announcements, { Bar } from '@/components/app/generator/Announcements';
import BannerGenerator from '@/components/app/generator/BannerGenerator';
import GeneratorPage from '@/components/app/generator/GeneratorPage';
import { KeptBackgroundsProvider } from '@/components/app/generator/KeptBackgroundsContext';
import SponsorsSection from '@/components/app/generator/SponsorsSection';
import { getHomeNotice } from '@/utils/account/outdatedBanner';
import { getBannerCount, getGenerationCount, formatBannerCount } from '@/utils/bannerCountUtils';
import { setupToRequest } from '@/utils/bannerSetup';
import { APP_ENV } from '@/utils/envUtils';
import { getGeneratorStart } from '@/utils/generatorStart';
import { SITE_URL } from '@/utils/seoUtils';

const title = 'Trailhead Banner – LinkedIn Banner for Trailblazers';
const description =
  'Instantly generate a professional LinkedIn banner showcasing your Salesforce Trailhead badges, certifications, and rank.';

export async function generateMetadata() {
  const formattedCount = formatBannerCount(await getBannerCount());
  return {
    title,
    description: formattedCount ? `${description} ${formattedCount} banners generated.` : description,
    alternates: { canonical: SITE_URL },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: 'Trailhead Banner',
      type: 'website',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: 'Trailhead Banner – LinkedIn Banner for Trailblazers',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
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

export default async function Home({ searchParams }) {
  const start = await getGeneratorStart(await searchParams);
  // Not awaited: the page is sent first
  const warmed = start.username ? warmBannerData(setupToRequest(start.setup, start.username)) : null;
  if (warmed) after(() => warmed);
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
      after={<SponsorsSection />}
    >
      <KeptBackgroundsProvider kept={start.kept}>
        <BannerGenerator
          count={await getGenerationCount('banners')}
          start={start}
          outdated={warmed && getHomeNotice(warmed)}
        />
      </KeptBackgroundsProvider>
    </GeneratorPage>
  );
}
