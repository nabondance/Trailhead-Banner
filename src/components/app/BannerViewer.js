'use client';

import Image from 'next/image';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { BANNER_SIZES } from '@/banner/bannerSizes';

/**
 * A banner at a readable size: full screen on phones, 250px high and swiped sideways; a centered dialog from `sm`.
 * `children` sits below the banner, `overlay` on it.
 *
 * Open it from the image's wrapper, never from a layer above the image, so a long press still offers
 * "Save to Photos". `returnFocus` is a ref to that wrapper: Safari doesn't focus a button that is tapped, so the
 * dialog can't find it on its own when it closes.
 */
export default function BannerViewer({
  open,
  onOpenChange,
  src,
  size = BANNER_SIZES.standard,
  unoptimized,
  title,
  returnFocus,
  overlay,
  children,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        finalFocus={returnFocus}
        className='gap-0 p-2 motion-reduce:data-closed:animate-none motion-reduce:data-open:animate-none max-sm:inset-0 max-sm:h-dvh max-sm:max-w-none max-sm:translate-none max-sm:grid-rows-[auto_minmax(0,1fr)_auto] max-sm:rounded-none max-sm:p-0 sm:max-w-[min(1600px,95vw)]'
      >
        <DialogTitle className='flex min-h-15 items-center py-2 pr-16 pl-4 text-sm leading-snug sm:min-h-10 sm:pt-0 sm:pr-12 sm:pl-2'>
          {title}
        </DialogTitle>
        <div
          tabIndex={0}
          role='group'
          aria-label='Banner'
          className='overflow-x-auto overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:self-center sm:rounded-md'
        >
          <div className='relative max-sm:w-max'>
            <Image
              src={src}
              alt={title}
              width={size.width}
              height={size.height}
              unoptimized={unoptimized}
              sizes='(max-width: 639px) 1000px, min(1584px, 95vw)'
              loading='eager'
              className='w-full rounded-md max-sm:h-[min(250px,55svh)] max-sm:w-auto max-sm:max-w-none max-sm:rounded-none'
            />
            {overlay}
          </div>
        </div>
        <div className='flex min-h-11 items-center gap-3 px-2 text-sm empty:hidden max-sm:justify-center max-sm:pb-6 sm:-mb-2'>
          {children}
        </div>
        <DialogClose
          render={<Button variant='ghost' aria-label='Close' className='absolute top-2 right-2 size-11 sm:size-8' />}
        >
          <X className='size-5 sm:size-4' />
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
