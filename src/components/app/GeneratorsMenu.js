'use client';

import { usePathname } from 'next/navigation';
import { Building2, ChevronDown, Image as ImageIcon, Snowflake } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { REWIND_YEAR } from '@/utils/rewindPeriod';

export const GENERATORS = [
  {
    icon: ImageIcon,
    label: 'Banner generator',
    hint: 'From your Trailhead profile',
    href: '/',
  },
  { icon: Building2, label: 'Company banner', hint: 'One banner for your whole team', href: '/company' },
  {
    icon: Snowflake,
    label: 'Trailhead Rewind',
    hint: 'Your year in a snow globe',
    href: '/rewind',
    badge: String(REWIND_YEAR),
    color: 'stroke-rewind',
  },
];

export default function GeneratorsMenu({ className }) {
  const path = usePathname();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        openOnHover
        delay={50}
        closeDelay={150}
        className={`group flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${className}`}
      >
        Generators{' '}
        <ChevronDown className='size-3 transition-transform group-data-popup-open:rotate-180 motion-reduce:transition-none' />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='start'
        alignOffset={-12}
        sideOffset={12}
        className='flex w-72 flex-col gap-0.5 rounded-xl p-1.5 font-sans shadow-xl'
      >
        {GENERATORS.map(({ icon: Icon, label, hint, href, badge, color = 'stroke-brand' }) => (
          <DropdownMenuItem
            key={href}
            render={<a href={href} aria-current={path === href ? 'page' : undefined} />}
            className='cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 aria-[current=page]:bg-muted'
          >
            <Icon className={`mt-1 ${color}`} />
            <span>
              <span className='flex items-center gap-2 font-brand text-base'>
                {label}
                {badge && (
                  <span className='rounded-full bg-rewind/15 px-1.5 font-sans text-[11px] font-semibold'>{badge}</span>
                )}
              </span>
              <span className='block text-xs text-muted-foreground'>{hint}</span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
