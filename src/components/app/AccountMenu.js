'use client';

import { ChevronDown, LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Avatar({ user }) {
  return (
    <span className='flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-2 ring-background'>
      {user.initials}
    </span>
  );
}

// A form, so signing out stays a POST (the route refuses GET: a link or a prefetch must not sign anyone out)
export function SignOutForm({ children }) {
  return (
    <form action='/auth/signout' method='post'>
      {children}
    </form>
  );
}

export default function AccountMenu({ user, className = '' }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={`flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
        aria-label='Account menu'
      >
        <Avatar user={user} />
        <ChevronDown className='size-3.5 text-muted-foreground max-md:hidden' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-60 font-sans'>
        <div className='px-2 py-1.5'>
          <p className='truncate text-sm font-medium'>{user.name}</p>
          {user.email && <p className='truncate text-xs text-muted-foreground'>{user.email}</p>}
        </div>
        <DropdownMenuSeparator />
        <SignOutForm>
          <DropdownMenuItem nativeButton render={<button type='submit' className='w-full max-md:h-11' />}>
            <LogOut /> Sign out
          </DropdownMenuItem>
        </SignOutForm>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
