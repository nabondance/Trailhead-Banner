'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { ChevronDown, LogOut, Moon, Sun, UserRound } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { FooterDots, SideDots, StarButton, TINTS } from './HomeDraft';
import { Avatar, MobileHeaderActions } from './MobileNav';
import GeneratorsMenu from './GeneratorsMenu';

export function DraftPanel({ rows }) {
  return (
    <div className='fixed right-3 bottom-3 z-50 max-w-[calc(100vw-1.5rem)] space-y-1 rounded-lg border bg-card p-2 text-xs shadow-lg'>
      {rows.map(([label, value, set, options]) => (
        <div key={label} className='flex flex-wrap items-center gap-1'>
          {label}
          {options.map((o) => (
            <button
              key={o}
              type='button'
              className={`rounded px-2 py-0.5 ${value === o ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
              onClick={() => set(o)}
            >
              {o}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

export const DEMO_USER = {
  name: 'Nathan Abondance',
  email: 'nathan@example.com',
  initials: 'NA',
  provider: 'GitHub',
};

const navLink = 'text-foreground decoration-brand decoration-2 underline-offset-8 hover:underline';

const FOOTER_COLUMNS = [
  [
    'Generators',
    [
      ['Banner generator', '/home-draft'],
      ['Company banner', '/company'],
      ['Trailhead Rewind', '/rewind'],
    ],
  ],
  [
    'Resources',
    [
      ['How-To', '/how-to'],
      ['Gallery', '/gallery'],
      ['Releases', '/releases'],
      ['Trailhead Stats', 'https://github.com/nabondance/Trailhead-Stats'],
    ],
  ],
  [
    'About',
    [
      ['Sponsors', '/sponsors'],
      ['Terms and privacy', '/legal'],
      ['Source code', 'https://github.com/nabondance/trailhead-banner'],
      ['Follow @nabondance', 'https://github.com/nabondance'],
    ],
  ],
];

function AccountMenu({ user }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className='flex items-center gap-1.5 rounded-full outline-none' aria-label='Account menu'>
        <Avatar user={user} />
        <ChevronDown className='size-3.5 text-muted-foreground' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-60'>
        <div className='px-2 py-1.5'>
          <p className='text-sm font-medium'>{user.name}</p>
          <p className='truncate text-xs text-muted-foreground'>{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<a href='/account-draft' />}>
          <UserRound /> Account
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<a href='/home-draft' />}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Shell({
  brandFont,
  stars,
  user,
  children,
  dots = true,
  sideDots = dots,
  footerDots = dots,
  backdrop,
  panel,
  content = 1024,
}) {
  // Same header width on every page, so it never shifts between pages; the footer stays narrower
  const width = 'max-w-7xl';
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const toggleTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  const themeIcon = mounted && (resolvedTheme === 'dark' ? <Sun /> : <Moon />);

  return (
    <div
      className='relative isolate flex min-h-svh flex-col bg-background text-foreground'
      style={{ '--tint': TINTS.purple }}
    >
      {backdrop}
      <header className={`${brandFont} sticky top-0 z-40 border-b bg-background/85 backdrop-blur`}>
        <div className={`mx-auto flex h-16 ${width} items-center gap-8 px-4 max-sm:gap-2`}>
          <a href='/home-draft' className='flex items-center gap-3'>
            <Image
              src='/assets/logos/trailhead-banner-logo.svg'
              alt=''
              width={44}
              height={44}
              className='size-9 drop-shadow-[0_0_8px_var(--brand)] md:size-11'
            />
            <span className='text-lg whitespace-nowrap md:text-xl'>Trailhead Banner</span>
          </a>
          <nav className='hidden items-center gap-6 text-base md:flex'>
            <GeneratorsMenu className={navLink} />
            <a href='/how-to' className={navLink}>
              How-To
            </a>
            <a href='/gallery' className={navLink}>
              Gallery
            </a>
          </nav>
          <MobileHeaderActions
            variant='a'
            brandFont={brandFont}
            dark={resolvedTheme === 'dark'}
            toggleTheme={toggleTheme}
            themeIcon={themeIcon}
            user={user}
          />
          <div className='ml-auto hidden items-center gap-2 font-sans md:flex'>
            <Button variant='ghost' size='icon' aria-label='Toggle theme' onClick={toggleTheme}>
              {themeIcon}
            </Button>
            {user ? (
              <AccountMenu user={user} />
            ) : (
              <Button variant='outline' size='sm' nativeButton={false} render={<a href='/login-draft' />}>
                Sign in
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className='relative isolate min-h-[calc(100svh-4rem)] flex-1 pb-16'>
        {sideDots && <SideDots color={TINTS.purple} mode='sprinkle' content={content} />}
        {children}
      </div>

      <footer className='relative isolate border-t'>
        {footerDots && <FooterDots color={TINTS.purple} />}
        <div
          data-dots-avoid
          className='mx-auto grid max-w-5xl gap-8 px-4 pt-10 pb-8 text-sm grid-cols-2 sm:pt-14 md:grid-cols-4'
        >
          <div className='space-y-3 max-sm:col-span-2'>
            <div className='flex items-center gap-2'>
              <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={28} height={28} />
              <span className={brandFont}>Trailhead Banner</span>
            </div>
            <p className='text-balance text-muted-foreground'>
              Free and open-source LinkedIn banner generator for Trailblazers.
            </p>
            <StarButton stars={stars} />
          </div>
          {FOOTER_COLUMNS.map(([title, links]) => (
            <div key={title} className='space-y-2'>
              <div className='font-medium'>{title}</div>
              <ul className='text-muted-foreground sm:space-y-1.5'>
                {links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} className='hover:text-foreground max-sm:block max-sm:py-2'>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div
          data-dots-avoid
          className={`mx-auto max-w-5xl px-4 pb-8 text-xs text-muted-foreground ${dots ? 'sm:pb-20' : ''}`}
        >
          © 2025-2026 Trailhead Banner by{' '}
          <a href='https://nabondance.me' className='hover:text-foreground'>
            nabondance.me
          </a>
          , powered by{' '}
          <a href='https://think2.ai' target='_blank' rel='noopener noreferrer' className='hover:text-foreground'>
            Think2
          </a>
        </div>
      </footer>
      {panel}
    </div>
  );
}
