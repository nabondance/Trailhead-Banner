'use client';

import { useCallback, useContext, useState } from 'react';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import banners from '@/data/banners.json';
import { NO_CROP } from '@/utils/backgroundUtils';
import { validateImageFile } from '@/utils/imageValidation';
import BannerCropper from './BannerCropper';
import { dropTarget, Pick, Row, Seg, UploadZone } from './controls';
import { FavoritesContext } from './FavoritesContext';

const KINDS = [
  { value: 'library', label: 'Library' },
  { value: 'upload', label: 'Upload' },
  { value: 'customUrl', label: 'URL' },
  { value: 'procedural', label: 'Procedural' },
  { value: 'monochromatic', label: 'Solid color' },
];
const STYLES = PROCEDURAL_STYLES.map((style) => ({ value: style.id, label: style.name }));

function Library({ options, set, shape, sample }) {
  const current = banners.find((b) => b.src === options.backgroundLibraryUrl);
  const favorites = useContext(FavoritesContext);
  const isFavorite = (b) => favorites.includes(b.src);
  const sorted = [
    ...favorites.map((src) => banners.find((b) => b.src === src)),
    ...banners.filter((b) => !isFavorite(b)),
  ];
  return (
    <>
      {sample && (
        <Image
          src={current.src}
          alt={current.alt}
          width={1584}
          height={396}
          sizes='(max-width: 639px) 100vw, 700px'
          className={shape.className}
          // Same vertical crop as the server render (getCoverSourceRect)
          style={{ ...shape.style, objectPosition: `50% ${(current.focusY ?? 0.5) * 100}%` }}
        />
      )}
      <div className='grid max-h-64 grid-cols-3 gap-2 overflow-y-auto p-1 max-sm:max-h-none max-sm:auto-cols-[max(43%,132px)] max-sm:grid-flow-col max-sm:grid-cols-none max-sm:grid-rows-3 max-sm:snap-x max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:pb-3 max-sm:*:scroll-ml-1 max-sm:*:snap-start sm:grid-cols-4'>
        {sorted.map((b) => (
          <button
            key={b.src}
            type='button'
            aria-pressed={b === current}
            onClick={() => set({ backgroundLibraryUrl: b.src })}
            className={`relative overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              b === current ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : 'hover:opacity-80'
            }`}
          >
            <Image src={b.src} alt={b.alt} width={240} height={60} className='aspect-[4/1] w-full object-cover' />
            {isFavorite(b) && (
              <span className='absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-background/85 text-brand'>
                <Heart aria-label='Favorite' className='size-2.5 fill-current' />
              </span>
            )}
          </button>
        ))}
      </div>
      {current.credit && <p className='text-xs text-muted-foreground'>Credit: {current.credit}</p>}
    </>
  );
}

function UploadedImage({ options, set, size }) {
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const setCrop = useCallback((patch) => set((previous) => ({ crop: { ...previous.crop, ...patch } })), [set]);

  const read = (file) => {
    const { valid, message } = validateImageFile(file);
    setError(valid ? '' : message);
    if (!valid) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFileName(file.name);
      set({
        backgroundImageUrl: reader.result,
        customBackgroundImageUrl: '',
        crop: { ...NO_CROP, upload: Date.now() },
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <>
      <UploadZone
        title='Choose an image'
        hint={`Recommended size: ${size.width} x ${size.height} pixels. You can crop it after.`}
        chosen={Boolean(options.backgroundImageUrl)}
        fileName={fileName}
        onFile={read}
      />
      {error && (
        <p role='alert' className='text-sm text-destructive'>
          {error}
        </p>
      )}
      {options.backgroundImageUrl && (
        <div {...dropTarget(read)}>
          <BannerCropper src={options.backgroundImageUrl} size={size} crop={options.crop} onChange={setCrop} />
        </div>
      )}
    </>
  );
}

function ImageAddress({ options, set, size, shape, sample }) {
  const url = options.customBackgroundImageUrl;
  const [failedUrl, setFailedUrl] = useState('');
  return (
    <>
      <div className='space-y-1.5'>
        <Input
          type='url'
          aria-label='Background image URL'
          value={url}
          onChange={(e) => set({ customBackgroundImageUrl: e.target.value })}
          placeholder='https://example.com/image.png'
          autoComplete='off'
          data-form-type='other'
          className='h-9 bg-card max-sm:h-11'
        />
        <p className='text-xs text-muted-foreground'>
          Recommended size: {size.width} x {size.height} pixels
        </p>
      </div>
      {url && failedUrl !== url && (
        // eslint-disable-next-line @next/next/no-img-element -- any host: next/image only loads the configured ones
        <img key={url} src={url} alt='' hidden={!sample} onError={() => setFailedUrl(url)} {...shape} />
      )}
      {url && failedUrl === url && (
        <p role='status' className='text-sm text-muted-foreground'>
          No image could be loaded from this address.
        </p>
      )}
    </>
  );
}

/**
 * `size` is an entry of BANNER_SIZES; `owner` ends "Generated from your …" (procedural backgrounds). `sample`: show the
 * chosen background, not needed next to a live preview.
 */
export default function BackgroundTab({ options, set, size, owner, sample = true }) {
  const shape = {
    className: `w-full rounded-md border ${size.fit === 'cover' ? 'object-cover' : 'object-fill'}`,
    style: { aspectRatio: `${size.width} / ${size.height}` },
  };
  return (
    <div className='space-y-4'>
      <Seg
        label='Kind of background'
        value={options.backgroundKind}
        onChange={(v) => set({ backgroundKind: v })}
        options={KINDS}
        wrap
      />
      {options.backgroundKind === 'library' && <Library options={options} set={set} shape={shape} sample={sample} />}
      {options.backgroundKind === 'upload' && <UploadedImage options={options} set={set} size={size} />}
      {options.backgroundKind === 'customUrl' && (
        <ImageAddress options={options} set={set} size={size} shape={shape} sample={sample} />
      )}
      {options.backgroundKind === 'procedural' && (
        <div className='space-y-3'>
          <Row label='Style'>
            <Pick
              label='Style'
              value={options.proceduralStyle}
              onChange={(v) => set({ proceduralStyle: v })}
              options={STYLES}
              className='w-56'
            />
          </Row>
          {sample && (
            <Image
              src={`/assets/procedural/${options.proceduralStyle}.webp`}
              alt={`Sample of the ${STYLES.find((s) => s.value === options.proceduralStyle)?.label} style`}
              width={792}
              height={198}
              className='aspect-[4/1] w-full rounded-md border object-cover'
            />
          )}
          <p className='text-xs text-muted-foreground'>{owner}</p>
        </div>
      )}
      {options.backgroundKind === 'monochromatic' && (
        <>
          <label className='flex w-fit items-center gap-3 text-sm'>
            <input
              type='color'
              aria-label='Background color'
              value={options.backgroundColor}
              onChange={(e) => set({ backgroundColor: e.target.value })}
              className='h-9 w-14 cursor-pointer rounded border bg-card max-sm:h-11'
            />
            <span className='font-mono uppercase'>{options.backgroundColor}</span>
          </label>
          {sample && (
            <div className={shape.className} style={{ ...shape.style, backgroundColor: options.backgroundColor }} />
          )}
        </>
      )}
    </div>
  );
}
