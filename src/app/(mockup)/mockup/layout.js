import { Geist, Geist_Mono } from 'next/font/google';
import { ThemeProvider } from 'next-themes';

import '@/styles/shadcn.css';

import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { MockAuthProvider } from '@/components/mockup/mock-auth';
import SiteHeader from '@/components/mockup/site-header';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'], display: 'swap' });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'], display: 'swap' });

export const metadata = {
  title: 'Trailhead Banner – shadcn/ui mockup',
  description: 'Design mockup of the Trailhead Banner redesign built with shadcn/ui.',
  robots: { index: false, follow: false },
};

export default function MockupLayout({ children }) {
  return (
    <html lang='en' className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className='min-h-svh antialiased'>
        <ThemeProvider attribute='class' defaultTheme='system' enableSystem disableTransitionOnChange>
          <TooltipProvider>
            <MockAuthProvider>
              <div className='flex min-h-svh flex-col'>
                <SiteHeader />
                <main className='flex-1'>{children}</main>
                <footer className='border-t py-6 text-center text-sm text-muted-foreground'>
                  Made by nabondance · Open source · Not affiliated with Salesforce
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
