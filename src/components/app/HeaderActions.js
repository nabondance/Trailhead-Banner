'use client';

import { Suspense, use, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AccountMenu from './AccountMenu';
import useAccount from './useAccount';
import useLateModule from './useLateModule';
import useThemeToggle from './useThemeToggle';

const loadPhonePanel = () => import('./PhonePanel');

// From the 404, the only page that doesn't know the account
const HOME = '/';

const signInHref = (path) => (path === '/login' ? '/login' : `/login?next=${encodeURIComponent(path)}`);

/** The avatar menu, or `children` (given the sign-in address) when signed out. `back`: where to go once signed in. */
function AccountSlot({ account, back, className, children }) {
  const path = usePathname();
  const user = use(account);
  return user ? <AccountMenu user={user} className={className} /> : children(signInHref(back ?? path));
}

export function DesktopActions({ account: known }) {
  const account = useAccount(known);
  const back = known ? undefined : HOME;
  const { mounted, dark, toggle } = useThemeToggle();
  return (
    <div className='ml-auto hidden items-center gap-2 font-sans md:flex'>
      <Button variant='ghost' size='icon' aria-label='Toggle theme' onClick={toggle}>
        {mounted && (dark ? <Sun /> : <Moon />)}
      </Button>
      <div className='flex h-8 min-w-16 items-center justify-end'>
        {account && (
          <Suspense>
            <AccountSlot account={account} back={back}>
              {(href) => (
                <Button variant='outline' size='sm' nativeButton={false} render={<a href={href} />}>
                  Sign in
                </Button>
              )}
            </AccountSlot>
          </Suspense>
        )}
      </div>
    </div>
  );
}

export function PhoneActions({ account: known }) {
  const account = useAccount(known);
  const back = known ? undefined : HOME;
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const [panel, want] = useLateModule(loadPhonePanel);
  return (
    <div className='-mr-3 ml-auto flex items-center gap-1 md:hidden'>
      <div className='flex min-w-18 justify-end'>
        {account && (
          <Suspense>
            <AccountSlot account={account} back={back} className='size-11 justify-center'>
              {(href) => (
                <Button
                  variant='outline'
                  nativeButton={false}
                  render={<a href={href} />}
                  className='relative px-3 font-sans after:absolute after:-inset-y-[7px] after:inset-x-0'
                >
                  Sign in
                </Button>
              )}
            </AccountSlot>
          </Suspense>
        )}
      </div>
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
      {panel && <panel.default account={account} open={open} onOpenChange={setOpen} button={button} />}
    </div>
  );
}
