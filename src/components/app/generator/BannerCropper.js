'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { Button } from '@/components/ui/button';

const ZOOM_HEADROOM = 3;

/**
 * Crop of an uploaded background to the banner's shape. `crop` is { upload, area, skipped, position, zoom }; `onChange`
 * takes a partial one and must be stable. Skipping the crop leaves the server to fit the image (see BANNER_SIZES).
 */
export default function BannerCropper({ src, size, crop, onChange }) {
  const aspectRatio = size.width / size.height;
  const containerRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [minZoom, setMinZoom] = useState(1);
  const cropSize = { width, height: Math.round(width / aspectRatio) };
  const zoom = Math.max(crop.zoom, minZoom);

  // react-easy-crop needs the crop size in pixels to fill the box
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // The image always covers the crop area: no empty bars
  useEffect(() => {
    let stale = false;
    const image = new Image();
    image.onload = () => {
      if (!stale) setMinZoom(Math.max(1, aspectRatio / (image.naturalWidth / image.naturalHeight)));
    };
    image.src = src;
    return () => {
      stale = true;
    };
  }, [src, aspectRatio]);

  // Not onCropComplete: it stays silent when only the position changes from outside (Reset crop)
  const onCropAreaChange = useCallback((_, area) => onChange({ area }), [onChange]);

  return (
    <div className='space-y-2'>
      <div
        ref={containerRef}
        className='relative w-full overflow-hidden rounded-md border'
        style={{ aspectRatio: `${size.width} / ${size.height}` }}
      >
        {crop.skipped && (
          // eslint-disable-next-line @next/next/no-img-element -- data URL, next/image cannot optimize it
          <img src={src} alt='' className={`size-full ${size.fit === 'cover' ? 'object-cover' : 'object-fill'}`} />
        )}
        {!crop.skipped && width > 0 && (
          <Cropper
            key={crop.upload}
            image={src}
            crop={crop.position}
            zoom={zoom}
            aspect={aspectRatio}
            minZoom={minZoom}
            maxZoom={minZoom * ZOOM_HEADROOM}
            cropSize={cropSize}
            onCropChange={(position) => onChange({ position })}
            onZoomChange={(value) => onChange({ zoom: value })}
            onCropAreaChange={onCropAreaChange}
          />
        )}
      </div>
      <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
        <div className='flex min-w-40 flex-1 items-center gap-2 text-muted-foreground max-sm:min-h-11'>
          <Minus className='size-4' />
          <input
            type='range'
            min={minZoom}
            max={minZoom * ZOOM_HEADROOM}
            step={0.01}
            value={zoom}
            disabled={crop.skipped}
            onChange={(e) => onChange({ zoom: Number(e.target.value) })}
            aria-label='Zoom'
            className='h-6 min-w-0 flex-1 cursor-pointer accent-primary disabled:cursor-default disabled:opacity-50'
          />
          <Plus className='size-4' />
        </div>
        <Button
          variant='outline'
          className='max-sm:h-11'
          onClick={() => onChange({ position: { x: 0, y: 0 }, zoom: 1, skipped: false })}
        >
          Reset crop
        </Button>
        <Button variant='outline' className='max-sm:h-11' onClick={() => onChange({ skipped: !crop.skipped })}>
          {crop.skipped ? 'Crop it' : 'Use without cropping'}
        </Button>
      </div>
      {crop.skipped && size.fit !== 'cover' && (
        <p className='text-xs text-muted-foreground'>The whole image is stretched to the banner&apos;s shape.</p>
      )}
    </div>
  );
}
