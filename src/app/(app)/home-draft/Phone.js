'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { Check, Copy, Download, Maximize2, Share2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';

const isPhone = () => window.matchMedia('(max-width: 639px)').matches;

export const USERNAME_FIELD = { autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false, enterKeyHint: 'go' };

// Brings the element to the top of the screen when `active` turns on
export function useScrollOnPhone(active) {
  const ref = useRef(null);
  useEffect(() => {
    if (!active || !isPhone()) return;
    document.activeElement?.blur();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  }, [active]);
  return ref;
}

// Full screen on phones, where a banner is only readable at 250px high and swiped sideways; a centered dialog above
export function BannerViewer({ open, onOpenChange, src, title, action }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className='max-w-[min(1600px,95vw)] p-2 max-sm:inset-0 max-sm:h-dvh max-sm:max-w-none max-sm:translate-none max-sm:grid-rows-[auto_minmax(0,1fr)_auto] max-sm:rounded-none max-sm:p-0 sm:max-w-[min(1600px,95vw)]'
      >
        <DialogTitle className='flex min-h-15 items-center py-2 pr-16 pl-4 text-sm leading-snug sm:sr-only'>
          {title}
        </DialogTitle>
        <div tabIndex={0} className='overflow-x-auto overscroll-x-contain outline-none max-sm:self-center'>
          <Image
            src={src}
            alt={title}
            width={1584}
            height={396}
            className='w-full rounded-md max-sm:h-[min(250px,55svh)] max-sm:w-auto max-sm:max-w-none max-sm:rounded-none'
          />
        </div>
        <div className='flex min-h-11 items-center justify-between gap-3 px-2 pb-1 text-sm max-sm:justify-center max-sm:pb-6'>
          <span className='max-sm:hidden'>{title}</span>
          {action}
        </div>
        <DialogClose render={<Button variant='ghost' className='absolute top-2 right-2 size-7 max-sm:size-11' />}>
          <X className='max-sm:size-5' />
          <span className='sr-only'>Close</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}

export function ZoomOnPhone({ src, title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* The click is on the wrapper, not on a layer over the image, so a long press still offers "Save to Photos" */}
      <div className='relative' onClick={() => isPhone() && setOpen(true)}>
        {children}
        <button
          type='button'
          aria-label='Open the banner full screen'
          className='absolute right-1.5 bottom-1.5 flex size-7 items-center justify-center rounded-md bg-background/85 after:absolute after:-inset-2 sm:hidden'
        >
          <Maximize2 className='size-3.5' />
        </button>
      </div>
      <BannerViewer open={open} onOpenChange={setOpen} src={src} title={title} />
    </>
  );
}

// iPads report a Mac user agent
const isIos = () =>
  /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const useIos = () =>
  useSyncExternalStore(
    () => () => {},
    isIos,
    () => false
  );

// Same data as the live page: a PNG data URL to download, plus the file ready before the tap (Safari refuses
// to share when the image is prepared after it)
function usePng(src, fileName) {
  const [png, setPng] = useState(null);
  useEffect(() => {
    let stale = false;
    (async () => {
      const bitmap = await createImageBitmap(await (await fetch(src)).blob());
      const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height });
      canvas.getContext('2d').drawImage(bitmap, 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!stale)
        setPng({ url: canvas.toDataURL('image/png'), file: new File([blob], fileName, { type: 'image/png' }) });
    })().catch(() => {});
    return () => {
      stale = true;
    };
  }, [src, fileName]);
  return png;
}

const KEY = 'h-11 px-6 text-base font-semibold';

// mode: a = "Save image" (share sheet) on iPhone, b = Download + Share on iPhone, c = Download everywhere
export function SaveButtons({ src, fileName, mode = 'a', children }) {
  const png = usePng(src, fileName);
  const ios = useIos();
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const canShare = ios && !!png && !!navigator.canShare?.({ files: [png.file] });

  const share = async () => {
    setStatus('');
    try {
      await navigator.share({ files: [png.file] });
    } catch (err) {
      if (err?.name !== 'AbortError') setStatus("The share menu didn't open. Please try again.");
    }
  };
  const copy = async () => {
    setStatus('');
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png.file })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setStatus("The banner couldn't be copied.");
    }
  };

  return (
    <div className='mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-3'>
      {canShare && mode === 'a' ? (
        <Button size='lg' onClick={share} className={`${KEY} max-sm:w-full`}>
          <Download /> Save image
        </Button>
      ) : (
        <Button
          size='lg'
          nativeButton={false}
          render={<a href={png?.url} download={fileName} />}
          className={`${KEY} ${canShare && mode === 'b' ? 'max-sm:flex-1' : 'max-sm:w-full'}`}
        >
          <Download /> Download
        </Button>
      )}
      {canShare && mode === 'b' && (
        <>
          <Button variant='outline' size='lg' onClick={share} className='h-11 px-4'>
            <Share2 /> Share
          </Button>
          <span className='w-full sm:hidden' />
        </>
      )}
      <Button variant='outline' size='lg' onClick={copy} className='h-11'>
        {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
      </Button>
      {children}
      <p role='status' className='w-full text-left text-sm text-muted-foreground empty:hidden'>
        {status}
      </p>
    </div>
  );
}
