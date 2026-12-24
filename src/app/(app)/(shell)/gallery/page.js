import JsonLd from '@/components/JsonLd';
import { PageHeader } from '@/components/app/ContentPage';
import { SideDots } from '@/components/app/Dots';
import Gallery from '@/components/app/Gallery';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import backgrounds from '@/data/banners.json';
import previews from '@/data/examplePreviews.json';
import { examples } from '@/data/examples.json';
import { getCurrentProfile } from '@/utils/account/profile';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { breadcrumbJsonLd } from '@/utils/seoUtils';

const title = 'Banner Examples & Backgrounds – Trailhead Banner';
const description =
  'Example LinkedIn banners generated from real Trailhead profiles, and the library of Salesforce-themed backgrounds you can use for yours.';

export const metadata = {
  title,
  description,
  alternates: { canonical: 'https://thb.nabondance.me/gallery' },
  openGraph: {
    title,
    description,
    url: 'https://thb.nabondance.me/gallery',
    siteName: 'Trailhead Banner',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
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

export default async function GalleryPage() {
  const signedIn = Boolean(await getCurrentUser());
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('Gallery', '/gallery')} />
      <SideDots content={1280} />
      <main className='mx-auto w-full max-w-7xl px-4 pt-8 sm:pt-16'>
        <PageHeader title='Find the look for your banner' />
        <Gallery
          examples={examples.map(({ id, description }) => ({ id, description, preview: previews[id] }))}
          backgrounds={backgrounds}
          proceduralStyles={PROCEDURAL_STYLES}
          signedIn={signedIn}
          savedFavorites={(await getCurrentProfile())?.favorites}
        />
      </main>
    </>
  );
}
