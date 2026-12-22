'use client';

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
    hint: 'Your LinkedIn banner from your Trailhead profile',
    href: '/',
  },
  { icon: Building2, label: 'Company banner', hint: 'One banner for your whole team', href: '/company' },
  {
    icon: Snowflake,
    label: 'Trailhead Rewind',
    hint: 'Your year on Trailhead, in a snow globe',
    href: '/rewind',
    badge: String(REWIND_YEAR),
  },
];

export default function GeneratorsMenu({ className }) {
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
      <DropdownMenuContent align='start' sideOffset={10} className='w-80 p-1.5 font-sans'>
        {GENERATORS.map(({ icon: Icon, label, hint, href, badge }) => (
          <DropdownMenuItem key={href} render={<a href={href} />} className='items-start gap-3 rounded-md p-2.5'>
            <span className='flex size-9 shrink-0 items-center justify-center rounded-md bg-highlight/15 text-foreground'>
              <Icon className='size-4' />
            </span>
            <span className='min-w-0'>
              <span className='flex items-center gap-2 text-sm font-medium'>
                {label}
                {badge && (
                  <span className='rounded-full bg-primary/15 px-1.5 text-[11px] font-semibold text-foreground'>
                    {badge}
                  </span>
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
