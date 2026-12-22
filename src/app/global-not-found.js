import '../styles/globals.css';

import Script from 'next/script';
import { Inter } from 'next/font/google';
import { config } from '@fortawesome/fontawesome-svg-core';
import '@fortawesome/fontawesome-svg-core/styles.css';

import TrailheadBannerHeader from '../components/TrailheadBannerHeader';
import TrailheadBannerFooter from '../components/TrailheadBannerFooter';
import ThemeProvider from '../components/ThemeProvider';
// The 404 Next renders inside a layout: keeps the page as it looked with a single root layout
import NotFound from 'next/dist/client/components/builtin/not-found';

config.autoAddCss = false;

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
  preload: false,
});

export const metadata = {
  title: '404: This page could not be found.',
  robots: { index: false },
};

// Each route group has its own root layout, so unmatched URLs render this page instead of a layout
export default function GlobalNotFound() {
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        {/* Same analytics as the other pages, so visits to broken links still show up */}
        <Script
          src='https://cloud.umami.is/script.js'
          data-website-id='b540d5cc-247f-426e-87ec-0c1258767c22'
          strategy='afterInteractive'
        />
      </head>
      <body className={`${inter.variable} antialiased`}>
        <ThemeProvider>
          <header className='header'>
            <TrailheadBannerHeader />
          </header>
          <main>
            <NotFound />
          </main>
          <TrailheadBannerFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
