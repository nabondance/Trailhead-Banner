import { LogOut } from 'lucide-react';
import { Avatar, SignOutForm } from '@/components/app/AccountMenu';
import { PhoneNav, SidebarNav } from '@/components/app/account/AccountNav';
import { displayUser, getCurrentUser } from '@/utils/auth/currentUser';
import { getProfile } from '@/utils/account/accountData';

export default async function AccountLayout({ children }) {
  const user = await getCurrentUser();
  // The page sends signed-out visitors to /login: only the page knows its own URL to come back to
  if (!user) return children;
  const shown = displayUser(user);
  const username = (await getProfile(user.id))?.username;
  return (
    <div className='mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-4 sm:pt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8'>
      <PhoneNav />
      <aside className='sticky top-24 self-start max-lg:hidden'>
        <div className='flex items-center gap-3 rounded-xl border bg-card p-3'>
          <Avatar user={shown} className='size-10 text-sm' />
          <div className='min-w-0'>
            <p className='truncate text-sm font-medium'>{shown.name}</p>
            {username && <p className='truncate text-xs text-muted-foreground'>@{username}</p>}
          </div>
        </div>
        <div className='mt-4'>
          <SidebarNav />
        </div>
        <SignOutForm>
          <button
            type='submit'
            className='mt-4 flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground'
          >
            <LogOut className='size-4' /> Sign out
          </button>
        </SignOutForm>
      </aside>
      <main className='min-w-0 space-y-6'>{children}</main>
    </div>
  );
}
