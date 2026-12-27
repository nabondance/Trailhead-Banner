import { LogOut } from 'lucide-react';
import { SignOutForm } from '@/components/app/AccountMenu';
import { PhoneNav, SidebarNav } from '@/components/app/account/AccountNav';
import { getCurrentUser } from '@/utils/auth/currentUser';

// Nothing to show before the session is read: signed-out visitors are redirected. Each page repeats it: Next checks them one by one
export const instant = false;

export default async function AccountLayout({ children }) {
  // The page sends signed-out visitors to /login: only the page knows its own URL to come back to
  if (!(await getCurrentUser())) return children;
  return (
    <div className='mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-4 sm:pt-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8'>
      <PhoneNav />
      <aside className='sticky top-24 self-start max-lg:hidden'>
        <SidebarNav />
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
