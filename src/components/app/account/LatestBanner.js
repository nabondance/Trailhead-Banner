'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BANNER_SIZES } from '@/banner/bannerSizes';
import BannerViewer from '@/components/app/BannerViewer';
import { SaveButton, usePngFile } from '@/components/app/generator/BannerResult';

const { width, height } = BANNER_SIZES.standard;
const TITLE = 'Your latest banner';

async function loadBanner(signal) {
  const response = await fetch('/api/account/latest-banner', { signal });
  const { imageUrl, message, error } = await response.json().catch(() => ({}));
  if (imageUrl) return { imageUrl };
  return { problem: message ?? error ?? 'Your banner could not be drawn right now. Try again later.' };
}

function EditLink({ className }) {
  return (
    <Button
      variant='outline'
      size='lg'
      nativeButton={false}
      render={<Link href='/?edit=latest' />}
      className={`h-11 px-4 ${className}`}
    >
      <SlidersHorizontal /> Edit
    </Button>
  );
}

function Drawn({ src, fileName }) {
  const [viewing, setViewing] = useState(false);
  const [status, setStatus] = useState('');
  const image = useRef(null);
  const file = usePngFile(src, fileName);
  return (
    <>
      <button
        ref={image}
        type='button'
        aria-label='Open the banner full screen'
        onClick={() => setViewing(true)}
        className='block w-full cursor-zoom-in overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring'
      >
        <Image src={src} alt={TITLE} width={width} height={height} unoptimized className='w-full' />
      </button>
      <BannerViewer open={viewing} onOpenChange={setViewing} src={src} unoptimized title={TITLE} returnFocus={image} />
      <div className='mt-4 flex flex-wrap gap-3 max-sm:gap-2'>
        <SaveButton src={src} file={file} fileName={fileName} onStatus={setStatus} />
        <EditLink className='max-sm:w-full' />
        <p role='status' className='w-full text-sm text-muted-foreground empty:hidden'>
          {status}
        </p>
      </div>
    </>
  );
}

/** Drawn when the page opens, with today's Trailhead data: banner images are not stored. */
export default function LatestBanner({ username }) {
  const [{ imageUrl, problem }, setBanner] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    loadBanner(controller.signal).then(setBanner, (error) => {
      if (controller.signal.aborted) return;
      console.error('Latest banner failed:', error);
      setBanner({ problem: 'Your banner could not be loaded. Check your connection and try again.' });
    });
    return () => controller.abort();
  }, []);

  if (imageUrl) return <Drawn src={imageUrl} fileName={`trailhead-banner-${username}.png`} />;
  if (problem) return <p className='text-sm text-muted-foreground'>{problem}</p>;
  return (
    <>
      <p role='status' className='sr-only'>
        Drawing your latest banner
      </p>
      <Skeleton
        className='w-full rounded-md motion-reduce:animate-none'
        style={{ aspectRatio: `${width} / ${height}` }}
      />
      <div className='mt-4 h-11 max-sm:h-24' />
    </>
  );
}

/** Nothing to draw again: the image is gone. */
export function LatestBannerUploaded() {
  return (
    <div className='flex flex-col items-start gap-4 text-sm text-muted-foreground'>
      Made with an image you uploaded, which we don&apos;t keep.
      <EditLink />
    </div>
  );
}
