'use client';

import { useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import AccountMenu, { SignOutForm } from './AccountMenu';
import { GENERATORS } from './GeneratorsMenu';

const LEARN = [
  ['How-To', '/how-to'],
  ['Gallery', '/gallery'],
];

function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is only known in the browser: render no icon on the server, so hydration matches
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const dark = mounted && resolvedTheme === 'dark';
  return { mounted, dark, toggle: () => setTheme(dark ? 'light' : 'dark') };
}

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

function MenuLink({ href, className = 'text-lg', children }) {
  const current = usePathname() === href;
  return (
    <a
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`flex h-12 items-center rounded-md px-3 text-muted-foreground hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground ${className}`}
    >
      {children}
    </a>
  );
}

const SectionLabel = ({ className = '', children }) => (
  <span className={`px-1 pb-1 font-sans text-xs tracking-widest text-muted-foreground uppercase ${className}`}>
    {children}
  </span>
);

export function PhoneActions({ user }) {
  const path = usePathname();
  const { dark, toggle } = useThemeToggle();
  const [open, setOpen] = useState(false);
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
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant='ghost' size='icon' aria-label='Open menu' className='size-11' />}>
          <Menu className='size-5' />
        </SheetTrigger>
        <SheetContent side='right' showCloseButton={false} className='w-80 gap-0 overflow-y-auto p-4 pt-14'>
          <SheetTitle className='sr-only'>Menu</SheetTitle>
          <SheetClose
            render={<Button variant='ghost' aria-label='Close menu' className='absolute top-2.5 right-1 size-11' />}
          >
            <X className='size-5' />
          </SheetClose>
          <nav className='flex flex-col font-brand'>
            <SectionLabel className='pt-2'>Generators</SectionLabel>
            {GENERATORS.map(({ label, href }) => (
              <MenuLink key={href} href={href}>
                {label}
              </MenuLink>
            ))}
            <SectionLabel className='pt-4'>Learn</SectionLabel>
            {LEARN.map(([label, href]) => (
              <MenuLink key={href} href={href}>
                {label}
              </MenuLink>
            ))}
          </nav>
          {user && (
            <div className='mt-4 border-t pt-2'>
              <SectionLabel className='block truncate pt-2'>{user.name}</SectionLabel>
              <MenuLink href='/account' className='text-base'>
                Your account
              </MenuLink>
              <SignOutForm>
                <button
                  type='submit'
                  className='flex h-12 w-full items-center rounded-md px-3 text-base text-muted-foreground hover:text-foreground'
                >
                  Sign out
                </button>
              </SignOutForm>
            </div>
          )}
          <div className='mt-auto border-t pt-2'>
            <button
              type='button'
              onClick={toggle}
              className='flex h-12 w-full items-center justify-between rounded-md px-3 text-sm hover:bg-muted'
            >
              Theme
              <span className='flex items-center gap-2 text-muted-foreground'>
                {dark ? <Moon className='size-4' /> : <Sun className='size-4' />} {dark ? 'Dark' : 'Light'}
              </span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
