'use client';

import { Suspense, use } from 'react';
import { usePathname } from 'next/navigation';
import { Moon, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { SignOutForm } from './AccountMenu';
import { GENERATORS } from './GeneratorsDropdown';
import useThemeToggle from './useThemeToggle';

const LEARN = [
  ['How-To', '/how-to'],
  ['Gallery', '/gallery'],
];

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

function AccountLinks({ account }) {
  const user = use(account);
  return (
    user && (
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
    )
  );
}

/** The phone's side panel, loaded late by HeaderActions.js. `button`: a ref to the button that opens it. */
export default function PhonePanel({ account, open, onOpenChange, button }) {
  const { dark, toggle } = useThemeToggle();
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        showCloseButton={false}
        finalFocus={button}
        className='w-80 gap-0 overflow-y-auto p-4 pt-14'
      >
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
        {account && (
          <Suspense>
            <AccountLinks account={account} />
          </Suspense>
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
  );
}
