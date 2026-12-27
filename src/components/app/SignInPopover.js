'use client';

import { Popover as PopoverPrimitive } from '@base-ui/react/popover';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';

// One popover shared by all the hearts of a signed-out visitor
const popover = PopoverPrimitive.createHandle();

/** Opens the popover; the props are the heart's. */
export function SignInTrigger(heart) {
  return <PopoverTrigger handle={popover} {...heart} />;
}

/** "Sign in to keep your favorites", loaded late by Gallery.js. `openedBy`: id of the heart pressed before that, or null. */
export default function SignInPopover({ openedBy }) {
  return (
    <Popover handle={popover} defaultOpen={openedBy !== null} defaultTriggerId={openedBy}>
      <PopoverContent className='w-64 items-start gap-3 p-4'>
        <PopoverTitle>Sign in to keep your favorites</PopoverTitle>
        <Button
          nativeButton={false}
          render={<a href={`/login?next=${encodeURIComponent('/gallery#backgrounds')}`} />}
          className='font-semibold max-sm:h-11 max-sm:px-4'
        >
          Sign in
        </Button>
      </PopoverContent>
    </Popover>
  );
}
