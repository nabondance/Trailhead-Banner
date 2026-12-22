'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

// `children` are the older releases, rendered by the server and hidden until asked for
export default function OlderReleases({ count, children }) {
  const [open, setOpen] = useState(false);
  const list = useRef(null);

  // The button is gone after the click: focus moves to the first release it revealed
  useEffect(() => {
    if (!open) return;
    const version = list.current.querySelector('h2');
    version.tabIndex = -1;
    version.focus({ preventScroll: true });
  }, [open]);

  return (
    <>
      <ol ref={list} hidden={!open} className='border-l'>
        {children}
      </ol>
      {!open && (
        <Button variant='outline' onClick={() => setOpen(true)} className='ml-8 max-sm:h-11'>
          Show {count} older {count === 1 ? 'release' : 'releases'}
        </Button>
      )}
    </>
  );
}
