'use client';

import { Suspense, use, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, CircleUser, LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Avatar({ user, className = 'size-8 text-xs' }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-semibold text-primary-foreground ${className}`}
    >
      {user.photo && !failed ? (
        <Image
          src={user.photo}
          alt=''
          fill
          unoptimized
          referrerPolicy='no-referrer'
          className='bg-muted'
          onError={() => setFailed(true)}
        />
      ) : (
        user.initials
      )}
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

function Username({ promise }) {
  const username = use(promise);
  return username && <p className='truncate text-xs text-muted-foreground'>@{username}</p>;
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
          <Suspense>
            <Username promise={user.username} />
          </Suspense>
          {user.email && <p className='truncate text-xs text-muted-foreground'>{user.email}</p>}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className='max-md:h-11' render={<a href='/account' />}>
          <CircleUser /> Your account
        </DropdownMenuItem>
        <SignOutForm>
          <DropdownMenuItem nativeButton render={<button type='submit' className='w-full max-md:h-11' />}>
            <LogOut /> Sign out
          </DropdownMenuItem>
        </SignOutForm>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
