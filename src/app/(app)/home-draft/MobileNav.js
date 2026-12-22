'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

export function Avatar({ user, size = 'size-8' }) {
  return (
    <span
      className={`${size} flex items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-2 ring-background`}
    >
      {user.initials}
    </span>
  );
}

const GENERATORS = [
  ['Banner generator', '/'],
  ['Company banner', '/company'],
  ['Trailhead Rewind', '/rewind'],
];
const PAGES = [
  ['How-To', '/how-to'],
  ['Gallery', '/gallery'],
];
const FLAT = [
  ['Banner', '/', true],
  ['Company', '/company'],
  ['Rewind', '/rewind'],
  ['How-To', '/how-to'],
  ['Gallery', '/gallery'],
];

// The menu links to the real routes; the drafts live at /<page>-draft
const DRAFT_ROUTES = { '/home-draft': '/', '/howto-draft': '/how-to' };

function MenuLink({ href, className = 'text-lg', children }) {
  const path = usePathname();
  const current = path === href || (DRAFT_ROUTES[path] ?? path.replace(/-draft$/, '')) === href;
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

function MenuLinks({ brandFont }) {
  return (
    <nav className={`${brandFont} flex flex-col`}>
      <span className='px-1 pt-2 pb-1 font-sans text-xs tracking-widest text-muted-foreground uppercase'>
        Generators
      </span>
      {GENERATORS.map(([label, href]) => (
        <MenuLink key={href} href={href}>
          {label}
        </MenuLink>
      ))}
      <span className='px-1 pt-4 pb-1 font-sans text-xs tracking-widest text-muted-foreground uppercase'>Learn</span>
      {PAGES.map(([label, href]) => (
        <MenuLink key={href} href={href}>
          {label}
        </MenuLink>
      ))}
    </nav>
  );
}

function ThemeRow({ dark, toggle }) {
  return (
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
  );
}

export function MobileHeaderActions({ variant, brandFont, dark, toggleTheme, themeIcon, user }) {
  const [open, setOpen] = useState(false);

  if (variant === 'b')
    return (
      <div className='ml-auto flex items-center gap-1 md:hidden'>
        <Button variant='ghost' size='icon' aria-label='Toggle theme' onClick={toggleTheme}>
          {themeIcon}
        </Button>
        <Button variant='outline' size='sm'>
          Sign in
        </Button>
      </div>
    );

  if (variant === 'a')
    return (
      <div className='-mr-3 ml-auto flex items-center gap-1 md:hidden'>
        {user ? (
          <a href='/account-draft' aria-label='Account' className='flex size-11 items-center justify-center'>
            <Avatar user={user} />
          </a>
        ) : (
          <Button
            variant='outline'
            nativeButton={false}
            render={<a href='/login-draft' />}
            className='relative px-3 after:absolute after:-inset-y-[7px] after:inset-x-0'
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
            <MenuLinks brandFont={brandFont} />
            {user && (
              <div className='mt-4 border-t pt-2'>
                <span className='block px-1 pt-2 pb-1 text-xs tracking-widest text-muted-foreground uppercase'>
                  {user.name}
                </span>
                <MenuLink href='/account-draft' className='text-base'>
                  Account
                </MenuLink>
                <a
                  href='/home-draft'
                  className='flex h-12 items-center rounded-md px-3 text-base text-muted-foreground hover:text-foreground'
                >
                  Sign out
                </a>
              </div>
            )}
            <div className='mt-auto border-t pt-2'>
              <ThemeRow dark={dark} toggle={toggleTheme} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    );

  return (
    <div className='ml-auto flex items-center gap-1 md:hidden'>
      <Button variant='outline' size='sm'>
        Sign in
      </Button>
      <Button variant='ghost' size='icon' aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        {open ? <X className='size-5' /> : <Menu className='size-5' />}
      </Button>
      {open && (
        <div className='absolute inset-x-0 top-16 z-30 h-[calc(100svh-4rem)] overflow-y-auto bg-background px-4 pt-2 pb-6 md:hidden'>
          <MenuLinks brandFont={brandFont} />
          <div className='mt-4 border-t pt-2'>
            <ThemeRow dark={dark} toggle={toggleTheme} />
          </div>
        </div>
      )}
    </div>
  );
}

export function MobileSubnav({ variant, brandFont }) {
  if (variant !== 'b') return null;
  return (
    <nav
      className={`${brandFont} flex h-11 items-center gap-5 overflow-x-auto border-t px-4 text-sm whitespace-nowrap md:hidden`}
    >
      {FLAT.map(([label, href, active]) => (
        <a
          key={href}
          href={href}
          className={`flex h-full items-center border-b-2 ${active ? 'border-brand' : 'border-transparent text-muted-foreground'}`}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
