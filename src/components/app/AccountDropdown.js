'use client';

import { Suspense, use } from 'react';
import { CircleUser, LogOut } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SignOutForm } from './AccountMenu';

function Username({ promise }) {
  const username = use(promise);
  return username && <p className='truncate text-xs text-muted-foreground'>@{username}</p>;
}

/** The account menu, loaded late by AccountMenu.js. `button`: the props of its button. */
export default function AccountDropdown({ user, button, defaultOpen }) {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger {...button} />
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
