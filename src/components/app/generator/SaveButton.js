'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

// iPads report a Mac user agent
const isIos = () =>
  /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export const useIos = () =>
  useSyncExternalStore(
    () => () => {},
    isIos,
    () => false
  );

// Ready before the tap: Safari refuses to share or copy an image prepared after it
export function usePngFile(src, fileName) {
  const [ready, setReady] = useState(null);
  useEffect(() => {
    if (!src) return;
    let stale = false;
    fetch(src)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        if (!stale) setReady({ src, file: new File([blob], fileName, { type: 'image/png' }) });
      })
      .catch((error) => console.error('Could not prepare the banner file:', error));
    return () => {
      stale = true;
    };
  }, [src, fileName]);
  return ready?.src === src ? ready?.file : null;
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
