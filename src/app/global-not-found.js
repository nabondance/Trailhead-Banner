import NotFoundContent from '@/components/app/NotFoundContent';
import { PageDots } from '@/components/app/NotFoundDots';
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
        <NotFoundContent />
        <SiteFooter dots={false} />
      </div>
    </AppLayout>
  );
}
