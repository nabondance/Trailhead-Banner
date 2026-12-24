'use client';

import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountMenu from './AccountMenu';
import useLateModule from './useLateModule';
import useThemeToggle from './useThemeToggle';

const loadPhonePanel = () => import('./PhonePanel');

const signInHref = (path) => (path === '/login' ? '/login' : `/login?next=${encodeURIComponent(path)}`);

export function DesktopActions({ user }) {
  const path = usePathname();
  const { mounted, dark, toggle } = useThemeToggle();
  return (
    <div className='ml-auto hidden items-center gap-2 font-sans md:flex'>
      <Button variant='ghost' size='icon' aria-label='Toggle theme' onClick={toggle}>
        {mounted && (dark ? <Sun /> : <Moon />)}
      </Button>
      {user ? (
        <AccountMenu user={user} />
      ) : (
        <Button variant='outline' size='sm' nativeButton={false} render={<a href={signInHref(path)} />}>
          Sign in
        </Button>
      )}
    </div>
  );
}

export function PhoneActions({ user }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const [panel, want] = useLateModule(loadPhonePanel);
  return (
    <div className='-mr-3 ml-auto flex items-center gap-1 md:hidden'>
      {user ? (
        <AccountMenu user={user} className='size-11 justify-center' />
      ) : (
        <Button
          variant='outline'
          nativeButton={false}
          render={<a href={signInHref(path)} />}
          className='relative px-3 font-sans after:absolute after:-inset-y-[7px] after:inset-x-0'
        >
          Sign in
        </Button>
      )}
      <Button
        ref={button}
        variant='ghost'
        size='icon'
        aria-label='Open menu'
        aria-haspopup='dialog'
        aria-expanded={open}
        onClick={() => {
          want();
          setOpen(true);
        }}
        className='size-11'
      >
        <Menu className='size-5' />
      </Button>
      {panel && <panel.default user={user} open={open} onOpenChange={setOpen} button={button} />}
    </div>
  );
}
