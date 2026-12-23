import { ChevronDown, SlidersHorizontal } from 'lucide-react';

/** "Customize your banner": opens and folds the options. */
export default function CustomizeToggle({ open, onOpenChange, panelId }) {
  return (
    <button
      type='button'
      aria-expanded={open}
      aria-controls={open ? panelId : undefined}
      onClick={() => onOpenChange(!open)}
      className='mt-3 inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:mt-1 max-sm:min-h-11'
    >
      <SlidersHorizontal className='size-4' /> Customize your banner
      <ChevronDown className={`size-4 transition motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
    </button>
  );
}
