import { SERVER_ENV } from '../utils/envUtils';
import { SITE_URL } from '../utils/seoUtils';

export default function robots() {
  if (SERVER_ENV !== 'production') {
    return {
      rules: [
        {
          userAgent: '*',
          disallow: '/',
        },
      ],
    };
  }

  return {
    // A single group: some crawlers only read the first `User-Agent: *` group.
    // Never disallow /_next/ — crawlers need its JS/CSS to render pages.
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/auth/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
