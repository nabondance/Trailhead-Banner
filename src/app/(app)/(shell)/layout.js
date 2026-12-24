import { LinkedInPhotoProvider } from '@/components/app/generator/LinkedInPhotoContext';
import SiteFooter from '@/components/app/SiteFooter';
import SiteHeader from '@/components/app/SiteHeader';
import { displayUser, getCurrentUser } from '@/utils/auth/currentUser';

// Header and footer of the redesigned pages. Pages without them (QR code event mode) live outside (shell)
export default function ShellLayout({ children }) {
  // Not awaited: no page waits for a photo that is off by default
  const photo = getCurrentUser().then(
    (user) => displayUser(user)?.photo ?? null,
    () => null
  );
  return (
    <div className='relative isolate flex min-h-svh flex-col bg-background text-foreground'>
      <SiteHeader />
      {/* At least one screen high, so the footer always starts below the fold. Pages put their SideDots in here */}
      <div className='relative isolate min-h-[calc(100svh-4rem)] flex-1 pb-16'>
        <LinkedInPhotoProvider photo={photo}>{children}</LinkedInPhotoProvider>
      </div>
      <SiteFooter />
    </div>
  );
}
