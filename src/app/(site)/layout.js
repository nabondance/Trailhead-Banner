import { SpeedInsights } from '@vercel/speed-insights/next';
import Script from 'next/script';

import '../../styles/globals.css';

import TrailheadBannerHeader from '../../components/TrailheadBannerHeader';
import TrailheadBannerFooter from '../../components/TrailheadBannerFooter';
import SiteJsonLd from '../../components/SiteJsonLd';
import { SITE_DESCRIPTION, SITE_URL, siteCredits } from '../../utils/seoUtils';

import ThemeProvider from '../../components/ThemeProvider';

import { Inter } from 'next/font/google';
import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';
config.autoAddCss = false;

// Footer font. Not preloaded: the footer is below the fold, so it shouldn't compete with the LCP image
const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

const ogImage = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Trailhead Banner',
  description: SITE_DESCRIPTION,
  ...siteCredits,
  openGraph: {
    title: 'Trailhead Banner',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: 'Trailhead Banner',
    type: 'website',
    locale: 'en_US',
    images: [ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Trailhead Banner',
    description: SITE_DESCRIPTION,
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <SiteJsonLd />
        <link rel='icon' href='/favicon.ico' sizes='32x32' />
        <link rel='icon' href='/favicon-16x16.png' sizes='16x16' type='image/png' />
        <link rel='icon' href='/favicon-32x32.png' sizes='32x32' type='image/png' />
        <link rel='icon' href='/favicon-192x192.png' sizes='192x192' type='image/png' />
        <link rel='icon' href='/apple-touch-icon.png' sizes='180x180' type='image/png' />
        <link rel='icon' href='/favicon.svg' type='image/svg+xml' />
        <link rel='apple-touch-icon' href='/apple-touch-icon.png' />
        <link rel='manifest' href='/site.webmanifest' />
        <Script
          src='https://cloud.umami.is/script.js'
          data-website-id='b540d5cc-247f-426e-87ec-0c1258767c22'
          strategy='afterInteractive'
        />
        {/* Its script is served by Vercel only: elsewhere (local builds, Lighthouse CI) it 404s */}
        {process.env.VERCEL_ENV && <SpeedInsights />}
        <link rel='preload' as='image' href='/assets/logos/trailhead-banner-logo.svg'></link>
      </head>
      <body className={`${inter.variable} antialiased`}>
        <ThemeProvider>
          <header className='header'>
            <TrailheadBannerHeader />
          </header>
          <main>{children}</main>
          <TrailheadBannerFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
