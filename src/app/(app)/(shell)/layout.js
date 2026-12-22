import SiteFooter from '@/components/app/SiteFooter';
import SiteHeader from '@/components/app/SiteHeader';

// Header and footer of the redesigned pages. Pages without them (QR code event mode) live outside (shell)
export default function ShellLayout({ children }) {
  return (
    <div className='relative isolate flex min-h-svh flex-col bg-background text-foreground'>
      <SiteHeader />
      {/* At least one screen high, so the footer always starts below the fold. Pages put their SideDots in here */}
      <div className='relative isolate min-h-[calc(100svh-4rem)] flex-1 pb-16'>{children}</div>
      <SiteFooter />
    </div>
  );
}
