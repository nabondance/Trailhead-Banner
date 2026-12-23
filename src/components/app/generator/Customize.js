'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Switching tabs or options must never change the panel height: a shorter page makes the browser pull the scroll
// back and the whole block jumps. All panels stay mounted in one grid cell (height = tallest panel), and the height
// only grows while the panel is open. Phones are the exception: the panel follows the open tab, whose empty space
// would otherwise fill a screen.
export function StablePanels({ children }) {
  const ref = useRef(null);
  const [minHeight, setMinHeight] = useState(0);
  useEffect(() => {
    const panels = [...ref.current.children];
    const observer = new ResizeObserver(() => {
      const tallest = Math.max(...panels.map((panel) => panel.offsetHeight));
      setMinHeight((height) => Math.max(height, tallest));
    });
    panels.forEach((panel) => observer.observe(panel));
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className='grid grid-cols-[minmax(0,1fr)] sm:min-h-(--tallest)'
      style={{ '--tallest': `${minHeight}px` }}
    >
      {children}
    </div>
  );
}

/**
 * "Customize your banner": a closed panel of tabs. `tabs` is [{ id, title, Body }], each Body getting `bodyProps`.
 * `action` is the Generate button repeated at the foot of the panel on phones.
 */
export default function Customize({ open, onOpenChange, tabs, bodyProps, onReset, action }) {
  const panelId = useId();
  return (
    <>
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
      {open && (
        <div id={panelId} className='mt-4 rounded-lg border bg-card/60 p-4 text-left sm:p-5'>
          <Tabs defaultValue={tabs[0].id}>
            <TabsList className='w-full flex-wrap max-sm:grid max-sm:h-auto! max-sm:grid-cols-3 max-sm:*:h-11 max-sm:*:px-1 max-[374px]:*:text-[13px]'>
              {tabs.map(({ id, title }) => (
                <TabsTrigger key={id} value={id}>
                  {title}
                </TabsTrigger>
              ))}
            </TabsList>
            <StablePanels>
              {tabs.map(({ id, Body }) => (
                <TabsContent
                  key={id}
                  value={id}
                  keepMounted
                  className='col-start-1 row-start-1 pt-4 sm:[&[hidden]]:invisible sm:[&[hidden]]:block'
                >
                  <Body {...bodyProps} />
                </TabsContent>
              ))}
            </StablePanels>
            <div className='mt-4 flex items-center justify-end gap-3 max-sm:justify-between'>
              <button
                type='button'
                onClick={onReset}
                className='flex items-center gap-1 rounded-md text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-11 max-sm:text-sm'
              >
                <RotateCcw className='size-3' /> Reset <span className='max-sm:hidden'>to defaults</span>
              </button>
              {action}
            </div>
          </Tabs>
        </div>
      )}
    </>
  );
}
