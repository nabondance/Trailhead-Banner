'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, Image as ImageIcon, LayoutDashboard, Link2, Mountain, Settings, Users } from 'lucide-react';

const PAGES = [
  { href: '/account', label: 'Overview', Icon: LayoutDashboard },
  { href: '/account/banner', label: 'My banner', short: 'Banner', Icon: ImageIcon },
  { href: '/account/favorites', label: 'Favorites', Icon: Heart },
  { href: '/account/trailhead', label: 'Trailhead profile', short: 'Trailhead', Icon: Mountain },
  { href: '/account/settings', label: 'Settings', Icon: Settings },
];

const SOON = [
  { label: 'Banner link', Icon: Link2 },
  { label: 'Team', Icon: Users },
];

export function PhoneNav() {
  const path = usePathname();
  return (
    <nav aria-label='Account' className='grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-muted p-1 lg:hidden'>
      {PAGES.map(({ href, label, short = label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? 'page' : undefined}
          className='group flex h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs text-muted-foreground aria-[current=page]:bg-card aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-sm'
        >
          <Icon className='size-[18px] group-aria-[current=page]:text-brand' /> {short}
        </Link>
      ))}
    </nav>
  );
}

export function SidebarNav() {
  const path = usePathname();
  return (
    <nav aria-label='Account' className='flex flex-col gap-1 text-sm'>
      {PAGES.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? 'page' : undefined}
          className='flex items-center gap-2.5 rounded-md px-3 py-2 text-muted-foreground hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground'
        >
          <Icon className='size-4' /> {label}
        </Link>
      ))}
      <p className='mt-4 px-3 text-xs tracking-widest text-muted-foreground uppercase'>Soon</p>
      <ul className='flex flex-col gap-1'>
        {SOON.map(({ label, Icon }) => (
          <li key={label} className='flex items-center gap-2.5 px-3 py-2 text-muted-foreground'>
            <Icon className='size-4 opacity-60' /> {label}
          </li>
        ))}
      </ul>
    </nav>
  );
}
