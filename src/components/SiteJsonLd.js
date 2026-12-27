import JsonLd from './JsonLd';
import bannerBackgrounds from '../data/banners.json';
import { REPO_URL } from '../utils/account/repo';
import { getBannerCount } from '../utils/bannerCountUtils';
import { SITE_DESCRIPTION, SITE_URL } from '../utils/seoUtils';

const author = {
  '@type': 'Person',
  '@id': 'https://nabondance.me/#person',
  name: 'nabondance',
  url: 'https://nabondance.me',
  sameAs: ['https://github.com/nabondance'],
};

const buildJsonLd = (bannerCount) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Trailhead Banner',
      alternateName: 'THB',
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
      publisher: { '@id': author['@id'] },
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#app`,
      name: 'Trailhead Banner',
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      image: `${SITE_URL}/og-image.png`,
      screenshot: `${SITE_URL}/og-image.png`,
      featureList: [
        'Generate a 1584×396 LinkedIn banner from a Trailhead username',
        'Trailblazer rank, badge, superbadge and certification counters',
        'Salesforce and Accredited Professional certification logos',
        'Superbadges, Agentblazer rank and Salesforce MVP ribbon',
        `${bannerBackgrounds.length} built-in backgrounds, custom image URL or upload`,
        "Trailhead Rewind: a 3D snow globe of the year's Trailhead achievements, to share as an image or video",
      ],
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@id': author['@id'] },
      sameAs: [REPO_URL],
      ...(bannerCount > 0 && {
        interactionStatistic: {
          '@type': 'InteractionCounter',
          interactionType: 'https://schema.org/CreateAction',
          userInteractionCount: bannerCount,
          description: 'LinkedIn banners generated',
        },
      }),
    },
    author,
  ],
});

/** Structured data of the whole site (website, app, author), rendered by the root layout. */
export default async function SiteJsonLd() {
  return <JsonLd data={buildJsonLd(await getBannerCount())} />;
}
