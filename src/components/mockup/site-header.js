'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { ChevronDown, Heart, LogOut, Menu, Moon, Star, Sun, User } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useMockAuth } from './mock-auth';

const GENERATORS = [
  { href: '/mockup', label: 'LinkedIn Banner' },
  { href: '/mockup', label: 'Trailhead Rewind' },
  { href: '/mockup', label: 'Company Banner', isNew: true },
];

const LINKS = [
  { href: '/mockup', label: 'How-To' },
  { href: '/mockup', label: 'Examples' },
  { href: '/mockup/backgrounds', label: 'Backgrounds' },
];

const ABOUT = ['Releases', 'Sponsors', 'Terms & Privacy'];

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant='ghost'
      size='icon'
      aria-label='Toggle theme'
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className='dark:hidden' />
      <Moon className='hidden dark:block' />
    </Button>
  );
}

function UserMenu() {
  const { user, ready, signOut } = useMockAuth();
  const router = useRouter();

  if (!ready) return <div className='size-8' />;

  if (!user) {
    return (
      <Link href='/mockup/login' className={buttonVariants({ size: 'sm' })}>
        Sign in
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label='Account menu'
        className='rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
      >
        <Avatar>
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback>{user.initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-56'>
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className='text-sm font-medium text-foreground'>{user.name}</div>
            <div className='text-xs font-normal text-muted-foreground'>@{user.trailheadUsername}</div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push('/mockup/account')}>
          <User /> Account
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/mockup/backgrounds')}>
          <Heart /> Favorites
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            signOut();
            router.push('/mockup');
          }}
        >
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant='ghost' size='icon' className='md:hidden' aria-label='Open menu' />}>
        <Menu />
      </SheetTrigger>
      <SheetContent side='right' className='w-72'>
        <SheetHeader>
          <SheetTitle>Trailhead Banner</SheetTitle>
        </SheetHeader>
        <nav className='flex flex-col gap-1 px-4 pb-6 text-sm'>
          <p className='px-2 pt-2 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase'>Generators</p>
          {GENERATORS.map((item) => (
            <Link key={item.label} href={item.href} className='rounded-md px-2 py-2 hover:bg-accent'>
              {item.label}
              {item.isNew && <Badge className='ml-2'>New</Badge>}
            </Link>
          ))}
          <p className='px-2 pt-4 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase'>Explore</p>
          {LINKS.map((item) => (
            <Link key={item.label} href={item.href} className='rounded-md px-2 py-2 hover:bg-accent'>
              {item.label}
            </Link>
          ))}
          <p className='px-2 pt-4 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase'>About</p>
          {ABOUT.map((label) => (
            <Link key={label} href='/mockup' className='rounded-md px-2 py-2 hover:bg-accent'>
              {label}
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

const navItem =
  'inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50';

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <header className='sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md'>
      <div className='mx-auto flex h-14 max-w-6xl items-center gap-2 px-4'>
        <Link href='/mockup' className='mr-2 flex items-center gap-2 font-semibold'>
          <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={32} height={32} priority />
          <span className='hidden sm:inline'>Trailhead Banner</span>
        </Link>

        <nav className='hidden items-center md:flex'>
          <DropdownMenu>
            <DropdownMenuTrigger className={navItem}>
              Generators <ChevronDown className='size-3.5' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='w-52'>
              {GENERATORS.map((item) => (
                <DropdownMenuItem key={item.label} onClick={() => router.push(item.href)}>
                  {item.label}
                  {item.isNew && <Badge className='ml-auto'>New</Badge>}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={cn(navItem, item.href !== '/mockup' && pathname === item.href && 'text-foreground')}
            >
              {item.label}
            </Link>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className={navItem}>
              About <ChevronDown className='size-3.5' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start' className='w-48'>
              {ABOUT.map((label) => (
                <DropdownMenuItem key={label}>{label}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        <div className='ml-auto flex items-center gap-1'>
          <a
            href='https://github.com/nabondance/Trailhead-Banner'
            target='_blank'
            rel='noopener noreferrer'
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'hidden sm:inline-flex')}
          >
            <Star /> Star
          </a>
          <ThemeToggle />
          <UserMenu />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
