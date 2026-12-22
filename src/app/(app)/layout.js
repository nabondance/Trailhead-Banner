import { SpeedInsights } from '@vercel/speed-insights/next';
import { Inter } from 'next/font/google';
import localFont from 'next/font/local';
import Script from 'next/script';

import '@/styles/app.css';

import SiteJsonLd from '@/components/SiteJsonLd';
import ThemeProvider from '@/components/ThemeProvider';
import { SITE_URL, siteCredits } from '@/utils/seoUtils';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const anta = localFont({ src: '../../../public/assets/fonts/Anta.woff2', variable: '--font-anta', display: 'swap' });

export const metadata = {
  metadataBase: new URL(SITE_URL),
  ...siteCredits,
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
  manifest: '/site.webmanifest',
};

// Separate root layout from (site): Tailwind's preflight must not reach the pages still styled by globals.css
export default function AppLayout({ children }) {
  return (
    <html lang='en' className={`${inter.variable} ${anta.variable}`} suppressHydrationWarning>
      <head>
        <SiteJsonLd />
        <Script
          src='https://cloud.umami.is/script.js'
          data-website-id='b540d5cc-247f-426e-87ec-0c1258767c22'
          strategy='afterInteractive'
        />
        {process.env.VERCEL_ENV && <SpeedInsights />}
      </head>
      <body className='min-h-svh antialiased'>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
