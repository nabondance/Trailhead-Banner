'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Menu, Moon, Sun } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useMockAuth } from '../mock-auth';

const LINKS = [
  { label: 'Banner', href: '/mockup-v2' },
  { label: 'Rewind', href: '/mockup-v2#' },
  { label: 'Company banner', href: '/mockup-v2#' },
  { label: 'Backgrounds', href: '/mockup-v2#' },
  { label: 'How-to', href: '/mockup-v2#' },
];

const navItem =
  'border-b-2 border-transparent py-4 text-[0.9375rem] outline-none hover:border-foreground/40 focus-visible:ring-3 focus-visible:ring-ring/50';

export default function SiteHeaderV2() {
  const { user, ready, signOut } = useMockAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <header className='border-b bg-secondary'>
      <div className='mx-auto flex h-14 max-w-6xl items-center gap-6 px-6'>
        <Link href='/mockup-v2' className='flex items-center gap-2'>
          <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={30} height={30} priority />
          <span className='font-heading text-[1.3125rem] font-semibold tracking-wide'>Trailhead Banner</span>
        </Link>

        <nav className='hidden items-center gap-5 md:flex'>
          {LINKS.map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(navItem, index === 0 && pathname === '/mockup-v2' && 'border-signal font-medium')}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className='ml-auto flex items-center gap-2'>
          <a href='/mockup' className='hidden text-sm text-muted-foreground underline underline-offset-4 sm:inline'>
            Compare with V1
          </a>
          <Button
            variant='ghost'
            size='icon'
            aria-label='Switch between light and dark theme'
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          >
            <Sun className='dark:hidden' />
            <Moon className='hidden dark:block' />
          </Button>

          {ready && !user && (
            <Link href='/mockup-v2/login' className={buttonVariants({ variant: 'outline' })}>
              Sign in
            </Link>
          )}

          {ready && user && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label='Account menu'
                className='flex items-center gap-2 rounded-md py-1 pr-2 pl-1 text-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50'
              >
                <Avatar size='sm'>
                  <AvatarImage src={user.avatar} alt='' />
                  <AvatarFallback>{user.initials}</AvatarFallback>
                </Avatar>
                <span className='hidden sm:inline'>{user.trailheadUsername}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-52'>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/mockup-v2/account')}>Account</DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    signOut();
                    router.push('/mockup-v2');
                  }}
                >
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label='Open menu'
              className='rounded-md p-2 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 md:hidden'
            >
              <Menu className='size-4' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
              {LINKS.map((item) => (
                <DropdownMenuItem key={item.label} onClick={() => router.push(item.href)}>
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
