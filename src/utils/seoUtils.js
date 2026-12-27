export const SITE_URL = 'https://thb.nabondance.me';
export const SITE_DESCRIPTION =
  'Free, open-source LinkedIn banner generator for Salesforce Trailblazers: turn your Trailhead badges, certifications and rank into a 1584×396 banner.';

/** Metadata every page inherits from its root layout. */
export const siteCredits = {
  keywords: 'Trailhead, LinkedIn, Banner, Header, Generator, Salesforce, Trailblazer, open-source',
  authors: [{ name: 'nabondance', url: 'https://nabondance.me' }],
  publisher: 'nabondance',
};

/**
 * The metadata block every page exports: canonical, Open Graph and Twitter card.
 * @param {Object} page
 * @param {string} page.title - Unique, under 60 characters
 * @param {string} page.description
 * @param {string} [page.path=''] - Page path, e.g. '/gallery' ('' for the home page)
 * @param {boolean} [page.noindex=false] - Private pages: kept out of search results
 * @param {string} [page.image='/og-image.png'] - 1200x630 sharing image
 * @param {string} [page.imageAlt='Trailhead Banner']
 * @param {string} [page.ogDescription=description] - When the shared text differs from the search one
 */
export const pageMetadata = ({
  title,
  description,
  path = '',
  noindex = false,
  image = '/og-image.png',
  imageAlt = 'Trailhead Banner',
  ogDescription = description,
}) => {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    ...(noindex && { robots: { index: false, follow: true } }),
    openGraph: {
      title,
      description: ogDescription,
      url,
      siteName: 'Trailhead Banner',
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: { card: 'summary_large_image', title, description: ogDescription, images: [image] },
  };
};

/**
 * Builds a schema.org BreadcrumbList for a first-level page (Home › page).
 * @param {string} name - Page name shown in search results
 * @param {string} path - Page path, e.g. '/how-to'
 */
export const breadcrumbJsonLd = (name, path) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Trailhead Banner', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${path}` },
  ],
});

/**
 * Builds a schema.org FAQPage from question/answer pairs. Answers must match the visible page text.
 * @param {Array<{question: string, answer: string}>} faq
 */
export const faqJsonLd = (faq = []) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
});
