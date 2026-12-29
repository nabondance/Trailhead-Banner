import { cacheLife, unstable_cache } from 'next/cache';
import JsonLd from '@/components/JsonLd';
import { GitHubMark } from '@/components/app/BrandMarks';
import ContentPage, { PageHeader } from '@/components/app/ContentPage';
import ReleaseTimeline from '@/components/app/ReleaseTimeline';
import { Button } from '@/components/ui/button';
import { REPO, REPO_URL } from '@/utils/account/repo';
import { filterReleases } from '@/utils/releasesUtils';
import { breadcrumbJsonLd, pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'Releases – Trailhead Banner',
  description: 'See what is new in Trailhead Banner: changelog, feature updates, and release history.',
  path: '/releases',
  imageAlt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
});

// A failed refresh throws: unstable_cache then keeps the last good answer, fetch's own cache wouldn't
const fetchReleases = unstable_cache(
  async () => {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, {
      headers: {
        ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
        Accept: 'application/vnd.github.v3+json',
      },
      signal: AbortSignal.timeout(5000),
    });

    const releasesData = await res.json();
    if (!Array.isArray(releasesData)) {
      throw new Error('API response is not an array');
    }
    return releasesData;
  },
  ['github-releases'],
  { revalidate: 3600 }
);

// With no answer yet, the failure is cached, briefly: Next can't prerender a page whose data isn't cached, and the build would fail
async function getReleases() {
  'use cache';
  try {
    const releases = filterReleases(await fetchReleases());
    cacheLife({ revalidate: 3600 });
    return releases;
  } catch (error) {
    console.error('Error fetching releases:', error);
    cacheLife({ revalidate: 60 });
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
          render={<a href={`${REPO_URL}/releases`} target='_blank' rel='noopener noreferrer' />}
        >
          <GitHubMark className='size-4' /> All releases on GitHub
        </Button>
      </PageHeader>
      {releases?.length > 0 && <ReleaseTimeline releases={releases} />}
    </ContentPage>
  );
}
