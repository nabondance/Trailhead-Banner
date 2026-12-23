import JsonLd from '@/components/JsonLd';
import { GitHubMark } from '@/components/app/BrandMarks';
import ContentPage, { PageHeader } from '@/components/app/ContentPage';
import ReleaseTimeline from '@/components/app/ReleaseTimeline';
import { Button } from '@/components/ui/button';
import { filterReleases } from '@/utils/releasesUtils';
import { breadcrumbJsonLd } from '@/utils/seoUtils';

export const metadata = {
  title: 'Releases – Trailhead Banner',
  description: 'See what is new in Trailhead Banner: changelog, feature updates, and release history.',
  alternates: { canonical: 'https://thb.nabondance.me/releases' },
  openGraph: {
    title: 'Releases – Trailhead Banner',
    description: 'See what is new in Trailhead Banner: changelog, feature updates, and release history.',
    url: 'https://thb.nabondance.me/releases',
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
    title: 'Releases – Trailhead Banner',
    description: 'See what is new in Trailhead Banner: changelog, feature updates, and release history.',
    images: ['/og-image.png'],
  },
};

async function getReleases() {
  try {
    const res = await fetch('https://api.github.com/repos/nabondance/trailhead-banner/releases', {
      headers: {
        ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
        Accept: 'application/vnd.github.v3+json',
      },
      next: { revalidate: 3600 }, // Cache API response for 1 hour
      signal: AbortSignal.timeout(5000),
    });

    const releasesData = await res.json();
    if (!Array.isArray(releasesData)) {
      throw new Error('API response is not an array');
    }

    return filterReleases(releasesData);
  } catch (error) {
    console.error('Error fetching releases:', error);
    return null;
  }
}

export default async function ReleasesPage() {
  const releases = await getReleases();

  return (
    <ContentPage>
      <JsonLd data={breadcrumbJsonLd('Releases', '/releases')} />
      <PageHeader title='Releases'>
        {!releases?.length && (
          <p className='mt-6 text-muted-foreground max-sm:mt-4'>
            {releases
              ? 'No releases found.'
              : "The releases couldn't be loaded. Try again later, or read them on GitHub."}
          </p>
        )}
        <Button
          variant='outline'
          className='mt-6 max-sm:mt-4 max-sm:h-11'
          nativeButton={false}
          render={
            <a
              href='https://github.com/nabondance/trailhead-banner/releases'
              target='_blank'
              rel='noopener noreferrer'
            />
          }
        >
          <GitHubMark className='size-4' /> All releases on GitHub
        </Button>
      </PageHeader>
      {releases?.length > 0 && <ReleaseTimeline releases={releases} />}
    </ContentPage>
  );
}
