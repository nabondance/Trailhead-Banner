'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import useLateModule from './useLateModule';

const loadDropdown = () => import('./AccountDropdown');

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

export default function AccountMenu({ user, className = '' }) {
  const [dropdown, want] = useLateModule(loadDropdown);
  const Dropdown = dropdown?.default;
  const button = {
    className: `flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`,
    'aria-label': 'Account menu',
    children: (
      <>
        <Avatar user={user} />
        <ChevronDown className='size-3.5 text-muted-foreground max-md:hidden' />
      </>
    ),
  };
  return Dropdown ? (
    <Dropdown user={user} button={button} />
  ) : (
    <button type='button' aria-haspopup='menu' onPointerEnter={want} onFocus={want} {...button} />
  );
}
