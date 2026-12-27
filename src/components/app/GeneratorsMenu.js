'use client';

import { ChevronDown } from 'lucide-react';
import LateMenu from './LateMenu';

const loadDropdown = () => import('./GeneratorsDropdown');

export default function GeneratorsMenu({ className }) {
  const button = {
    className: `group flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${className}`,
    children: (
      <>
        Generators{' '}
        <ChevronDown className='size-3 transition-transform group-data-popup-open:rotate-180 motion-reduce:transition-none' />
      </>
    ),
  };
  return <LateMenu load={loadDropdown} button={button} />;
}
