'use client';

import { ChevronDown } from 'lucide-react';
import useLateModule from './useLateModule';

const loadDropdown = () => import('./GeneratorsDropdown');

export default function GeneratorsMenu({ className }) {
  const [dropdown, want] = useLateModule(loadDropdown);
  const Dropdown = dropdown?.default;
  const button = {
    className: `group flex items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${className}`,
    children: (
      <>
        Generators{' '}
        <ChevronDown className='size-3 transition-transform group-data-popup-open:rotate-180 motion-reduce:transition-none' />
      </>
    ),
  };
  return Dropdown ? (
    <Dropdown {...button} />
  ) : (
    <button type='button' aria-haspopup='menu' onPointerEnter={want} onFocus={want} {...button} />
  );
}
