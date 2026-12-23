import Image from 'next/image';
import Link from 'next/link';
import { getProfile } from '@/utils/account/profile';
import { displayUser, getCurrentUser } from '@/utils/auth/currentUser';
import GeneratorsMenu from './GeneratorsMenu';
import { DesktopActions, PhoneActions } from './HeaderActions';

const navLink = 'text-foreground decoration-brand decoration-2 underline-offset-8 hover:underline';

// Rendered on the server with the session, so the account slot is right on first paint
export default async function SiteHeader() {
  const account = await getCurrentUser();
  const user = account && {
    ...displayUser(account),
    // Not awaited: the page doesn't wait for a line of the closed menu
    username: getProfile(account.id).then(
      (profile) => profile?.username ?? null,
      () => null
    ),
  };
  return (
    <header className='sticky top-0 z-40 border-b bg-background/85 font-brand backdrop-blur'>
      <div className='mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 max-sm:gap-2'>
        <Link href='/' className='flex items-center gap-3'>
          <Image
            src='/assets/logos/trailhead-banner-logo.svg'
            alt=''
            width={44}
            height={44}
            priority
            className='size-9 drop-shadow-[0_0_8px_var(--logo)] md:size-11'
          />
          <span className='text-lg whitespace-nowrap md:text-xl'>Trailhead Banner</span>
        </Link>
        <nav className='hidden items-center gap-6 text-base md:flex'>
          <GeneratorsMenu className={navLink} />
          <a href='/how-to' className={navLink}>
            How-To
          </a>
          <a href='/gallery' className={navLink}>
            Gallery
          </a>
        </nav>
        <PhoneActions user={user} />
        <DesktopActions user={user} />
      </div>
    </header>
  );
}
