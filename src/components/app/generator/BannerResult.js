'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { Check, Copy, Download, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import BannerReveal from '@/components/BannerReveal';
import BannerViewer from '@/components/app/BannerViewer';
import { LINK } from './controls';

// iPads report a Mac user agent
const isIos = () =>
  /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const useIos = () =>
  useSyncExternalStore(
    () => () => {},
    isIos,
    () => false
  );

// Ready before the tap: Safari refuses to share or copy an image prepared after it
export function usePngFile(src, fileName) {
  const [file, setFile] = useState(null);
  useEffect(() => {
    let stale = false;
    fetch(src)
      .then((response) => response.blob())
      .then((blob) => {
        if (!stale) setFile(new File([blob], fileName, { type: 'image/png' }));
      })
      .catch((error) => console.error('Could not prepare the banner file:', error));
    return () => {
      stale = true;
    };
  }, [src, fileName]);
  return file;
}

// On iPhone a download lands in Files, but LinkedIn only picks from Photos: the share sheet saves there
export function SaveButton({ src, file, fileName, onStatus }) {
  const ios = useIos();
  const props = { size: 'lg', className: 'h-11 px-6 text-base font-semibold max-sm:w-full' };
  const share = async () => {
    onStatus('');
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error?.name !== 'AbortError') onStatus("The share menu didn't open. Please try again.");
    }
  };
  if (ios && file && navigator.canShare?.({ files: [file] })) {
    return (
      <Button onClick={share} {...props}>
        <Download /> Save image
      </Button>
    );
  }
  return (
    <Button nativeButton={false} render={<a href={src} download={fileName} />} {...props}>
      <Download /> Download
    </Button>
  );
}

/**
 * The generated banner: its reveal, full-screen view, and what to do with it. `actions` adds buttons next to Copy,
 * `steps` is the content of "How to set it on LinkedIn", `children` (warnings, notices) go below.
 */
export default function BannerResult({ src, size, fileName, title, actions, steps, preview = {}, children }) {
  const shown = preview.src ?? src;
  const [viewing, setViewing] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const viewButton = useRef(null);
  const stepsId = useId();
  const file = usePngFile(src, fileName);

  const copy = async () => {
    setStatus('');
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Could not copy the banner:', error);
      setStatus("The banner couldn't be copied. Download it instead.");
    }
  };

  return (
    <section aria-label={title} className='mt-10'>
      {/* The click is on the wrapper, not on a layer over the image, so a long press still offers "Save to Photos" */}
      <div className='group relative cursor-zoom-in' onClick={() => setViewing(true)}>
        <BannerReveal>
          <Image
            src={shown}
            alt={title}
            width={size.width}
            height={size.height}
            unoptimized
            className='generated-image w-full'
          />
        </BannerReveal>
        <button
          ref={viewButton}
          type='button'
          aria-label='Open the banner full screen'
          className='absolute right-1.5 bottom-1.5 flex size-7 items-center justify-center rounded-md bg-background/85 outline-none after:absolute after:-inset-2 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring sm:opacity-0 sm:group-hover:opacity-100'
        >
          <Maximize2 className='size-3.5' />
        </button>
        {preview.outdated && (
          <span className='pointer-events-none absolute bottom-1.5 left-1.5 flex h-7 items-center gap-1.5 rounded-md bg-background/85 px-2 text-xs font-medium'>
            {preview.pending && <Spinner aria-hidden='true' role={undefined} aria-label={undefined} />}{' '}
            {preview.failed ? 'Preview unavailable' : 'Preview'}
          </span>
        )}
      </div>
      <BannerViewer
        open={viewing}
        onOpenChange={setViewing}
        src={shown}
        size={size}
        unoptimized
        title={title}
        returnFocus={viewButton}
      />

      <div className='mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 sm:gap-3'>
        {preview.outdated ? (
          <Button
            type='submit'
            form='banner-form'
            size='lg'
            className='h-11 px-6 text-base font-semibold max-sm:w-full'
          >
            Generate banner
          </Button>
        ) : (
          <>
            <SaveButton src={src} file={file} fileName={fileName} onStatus={setStatus} />
            <Button variant='outline' size='lg' disabled={!file} onClick={copy} className='h-11 px-4'>
              {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
            </Button>
          </>
        )}
        {actions}
        <button
          type='button'
          aria-expanded={showSteps}
          aria-controls={showSteps ? stepsId : undefined}
          onClick={() => setShowSteps(!showSteps)}
          className={`rounded-sm text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-11 sm:ml-auto ${LINK}`}
        >
          How to set it on LinkedIn
        </button>
        <p role='status' className='w-full text-left text-sm text-muted-foreground empty:hidden'>
          {status}
        </p>
      </div>
      {showSteps && (
        <div
          id={stepsId}
          className='mt-4 rounded-lg border bg-card p-4 text-left text-sm [&_a]:underline [&_a]:decoration-primary [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5'
        >
          {steps}
        </div>
      )}
      <div className='mt-6 space-y-3 empty:hidden'>{children}</div>
    </section>
  );
}
