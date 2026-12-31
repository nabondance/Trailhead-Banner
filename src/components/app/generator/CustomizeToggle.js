import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** "Customize your banner": opens and folds the options. */
export default function CustomizeToggle({ open, onOpenChange, panelId }) {
  return (
    <Button
      variant='outline'
      aria-expanded={open}
      aria-controls={open ? panelId : undefined}
      onClick={() => onOpenChange(!open)}
      className='h-11 w-full bg-card'
    >
      <SlidersHorizontal /> Customize your banner
      <ChevronDown className={`transition motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
    </Button>
  );
}
