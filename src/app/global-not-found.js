import { DotButton, DotNumber, PageDots } from '@/components/app/NotFoundDots';
import SiteFooter from '@/components/app/SiteFooter';
import SiteHeader from '@/components/app/SiteHeader';
import AppLayout, { metadata as appMetadata } from './(app)/layout';

export const metadata = {
  ...appMetadata,
  title: 'Page not found | Trailhead Banner',
  robots: { index: false },
};

// Each route group has its own root layout, so unmatched URLs render this page instead of a layout: it
// brings the (app) one itself. Not the (shell) one, whose footer has its own dots
export default function GlobalNotFound() {
  return (
    <AppLayout>
      <div className='relative isolate flex min-h-svh flex-col bg-background text-foreground'>
        <PageDots />
        <SiteHeader />
        <main className='flex min-h-[calc(100svh-4rem)] flex-1 flex-col items-center justify-center overflow-x-clip px-4 py-12'>
          <div data-dots-calm className='flex flex-col items-center'>
            <DotNumber />
            <h1 data-dots-avoid className='mt-4 font-brand text-3xl sm:text-4xl'>
              Page not found
            </h1>
            <div className='mt-10'>
              <DotButton href='/'>Make a banner</DotButton>
            </div>
          </div>
        </main>
        <SiteFooter dots={false} />
      </div>
    </AppLayout>
  );
}
