import JsonLd from '@/components/JsonLd';
import { PageHeader } from '@/components/app/ContentPage';
import { SideDots } from '@/components/app/Dots';
import FreshVisit from '@/components/app/FreshVisit';
import Gallery from '@/components/app/Gallery';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import backgrounds from '@/data/banners.json';
import { examples } from '@/data/examples.json';
import previews from '@/data/galleryPreviews.json';
import { getCurrentProfile } from '@/utils/account/profile';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { breadcrumbJsonLd, pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'Banner Examples & Backgrounds – Trailhead Banner',
  description:
    'Example LinkedIn banners generated from real Trailhead profiles, and the library of Salesforce-themed backgrounds you can use for yours.',
  path: '/gallery',
  imageAlt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
});

async function getAccount() {
  const signedIn = Boolean(await getCurrentUser());
  return { signedIn, favorites: (await getCurrentProfile())?.favorites };
}

export default function GalleryPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd('Gallery', '/gallery')} />
      <SideDots content={1280} />
      <main className='mx-auto w-full max-w-7xl px-4 pt-8 sm:pt-16'>
        <PageHeader title='Find the look for your banner' />
        <FreshVisit>
          <Gallery
            examples={examples.map(({ id, description }) => ({ id, description }))}
            backgrounds={backgrounds}
            proceduralStyles={PROCEDURAL_STYLES}
            previews={previews}
            account={getAccount()}
          />
        </FreshVisit>
      </main>
    </>
  );
}
