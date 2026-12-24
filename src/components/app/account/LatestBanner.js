'use client';

import { Suspense, useRef, useState } from 'react';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from 'cn';
import { RefreshCw, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { BANNER_SIZES } from '@/banner/bannerSizes';
import BannerViewer from '@/components/app/BannerViewer';
import { SaveButton, useIos, usePngFile } from '@/components/app/generator/SaveButton';
import requestBanner from '@/components/app/generator/requestBanner';
import { renewSession } from '@/components/app/renewSession';
import OutdatedNotice, { KEPT_AFTER_MS } from './OutdatedNotice';
import Panel from './Panel';
import SideColumn from './SideColumn';

const { width, height } = BANNER_SIZES.standard;
const TITLE = 'Your latest banner';
const SIZES = '(max-width: 1023px) calc(100vw - 74px), (max-width: 1279px) calc(100vw - 326px), 611px';
const lighter = ({ src, width: shownWidth }) => `${src}&w=${shownWidth}`;

// next/image removes its own placeholder at once: this copy of it stays above the image, to fade away
const blurOf = (preview) =>
  getImageProps({ src: preview, alt: '', width, height, unoptimized: true, placeholder: 'blur', blurDataURL: preview })
    .props.style;

function Banner({ src, preview, loaded, onLoad, onError }) {
  const [viewing, setViewing] = useState(false);
  const image = useRef(null);
  const kept = !src.startsWith('data:');
  return (
    <>
      <button
        ref={image}
        type='button'
        aria-label='Open the banner full screen'
        onClick={() => setViewing(true)}
        className='relative mb-4 block w-full cursor-zoom-in overflow-hidden rounded-md bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring'
      >
        <Image
          src={src}
          alt={TITLE}
          width={width}
          height={height}
          {...(kept ? { loader: lighter, sizes: SIZES } : { unoptimized: true })}
          loading='eager'
          fetchPriority='high'
          onLoad={onLoad}
          onError={onError}
          className='w-full'
        />
        {kept && preview && (
          <span
            aria-hidden='true'
            style={blurOf(preview)}
            className={cn(
              'absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none',
              loaded && 'opacity-0'
            )}
          />
        )}
      </button>
      <BannerViewer open={viewing} onOpenChange={setViewing} src={src} unoptimized title={TITLE} returnFocus={image} />
    </>
  );
}

function Save({ src, ready, fileName, onStatus }) {
  // On iPhone the button only saves to Photos once it has the file
  const ios = useIos();
  const file = usePngFile(ready || ios ? src : null, fileName);
  return <SaveButton src={src} file={file} fileName={fileName} onStatus={onStatus} />;
}

/**
 * The image kept from the last generation (`src`, null when there is none anymore), blurred (`preview`) while it loads.
 * `request` makes the same banner again with today's Trailhead data, as a new generation; null when it was made with an
 * uploaded image that the account doesn't keep. `outdated`: promise of what changed since (see getAccountNotice).
 * `children`: the side column, which ends with the notice.
 */
export default function LatestBanner({ username, src, preview, made, request, outdated, children }) {
  const router = useRouter();
  const [updated, setUpdated] = useState(null);
  const [broken, setBroken] = useState(false);
  // The full PNG, for the save button, waits for the image on screen
  const [loaded, setLoaded] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState('');
  const shown = updated ?? (broken ? null : src);

  const update = async () => {
    if (updating) return;
    setUpdating(true);
    setStatus('');
    try {
      const { ended } = await renewSession();
      if (ended) throw new Error('Your session has ended. Sign in again.');
      const { imageUrl } = await requestBanner(request);
      setUpdated(imageUrl);
      setStatus("Updated with today's stats.");
      setTimeout(() => router.refresh(), KEPT_AFTER_MS);
    } catch (error) {
      console.error('Banner update failed:', error);
      setStatus(error.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <Panel
        title={TITLE}
        action={<span className='text-xs text-muted-foreground'>Made {updated ? 'today' : made}</span>}
      >
        {shown ? (
          <Banner
            src={shown}
            preview={preview}
            loaded={loaded}
            onLoad={() => setLoaded(true)}
            onError={() => setBroken(true)}
          />
        ) : (
          <p className='mb-4 text-sm text-muted-foreground'>
            There is no image for this banner.{' '}
            {request ? 'Regenerate it to see it here.' : 'Make a new one to see it here.'}
          </p>
        )}
        <div className='flex flex-wrap gap-3 max-sm:gap-2'>
          {shown && (
            <Save src={shown} ready={loaded} fileName={`trailhead-banner-${username}.png`} onStatus={setStatus} />
          )}
          {request && (
            <Button
              variant='outline'
              size='lg'
              onClick={update}
              aria-disabled={updating}
              className='h-11 px-4 max-sm:flex-1'
            >
              {updating ? <Spinner aria-hidden='true' role={undefined} aria-label={undefined} /> : <RefreshCw />}
              {updating ? 'Regenerating…' : 'Regenerate banner'}
            </Button>
          )}
          <Button
            variant='outline'
            size='lg'
            nativeButton={false}
            render={<Link href='/account/banner?edit=latest' />}
            className='h-11 px-4 max-sm:flex-1'
          >
            <SlidersHorizontal /> Edit
          </Button>
          <p role='status' className='w-full text-sm text-muted-foreground empty:hidden'>
            {status}
          </p>
        </div>
      </Panel>
      <SideColumn>
        {children}
        <Suspense fallback={null}>
          <OutdatedNotice
            outdated={outdated}
            canRegenerate={() => Boolean(request)}
            busy={updating}
            done={Boolean(updated)}
            onRegenerate={update}
            className='max-xl:order-first'
          />
        </Suspense>
      </SideColumn>
    </>
  );
}
