import { Barlow_Condensed, IBM_Plex_Sans } from 'next/font/google';
import { ThemeProvider } from 'next-themes';

import '@/styles/shadcn-v2.css';
import '@/styles/mockup-sponsors.css';

import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { MockAuthProvider } from '@/components/mockup/mock-auth';
import SiteHeaderV2 from '@/components/mockup/v2/site-header';

const barlow = Barlow_Condensed({
  variable: '--font-barlow',
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
});
const plex = IBM_Plex_Sans({
  variable: '--font-plex',
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  display: 'swap',
});

export const metadata = {
  title: 'Trailhead Banner – shadcn/ui mockup V2',
  description: 'Second design direction for the Trailhead Banner redesign, built with shadcn/ui.',
  robots: { index: false, follow: false },
};

export default function MockupV2Layout({ children }) {
  return (
    <html lang='en' className={`${barlow.variable} ${plex.variable}`} suppressHydrationWarning>
      <body className='min-h-svh antialiased'>
        <ThemeProvider attribute='class' defaultTheme='system' enableSystem disableTransitionOnChange>
          <TooltipProvider>
            <MockAuthProvider>
              <div className='flex min-h-svh flex-col'>
                <SiteHeaderV2 />
                <main className='flex-1'>{children}</main>
                <footer className='mt-16 border-t'>
                  <div className='mx-auto flex max-w-6xl flex-wrap gap-x-8 gap-y-2 px-6 py-6 text-sm text-muted-foreground'>
                    <span>Built by nabondance. Not affiliated with Salesforce.</span>
                    <a href='#' className='underline underline-offset-4'>
                      Source on GitHub
                    </a>
                    <a href='#' className='underline underline-offset-4'>
                      Releases
                    </a>
                    <a href='#' className='underline underline-offset-4'>
                      Terms and privacy
                    </a>
                  </div>
                </footer>
              </div>
              <Toaster position='bottom-right' />
            </MockAuthProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
