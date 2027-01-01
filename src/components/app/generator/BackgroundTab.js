'use client';

import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import banners from '@/data/banners.json';
import { NO_CROP } from '@/utils/backgroundUtils';
import { DEFAULT_SETUP } from '@/utils/bannerSetup';
import { bannerSizedImage } from '@/utils/cropUtils';
import { validateImageFile } from '@/utils/imageValidation';
import BannerCropper from './BannerCropper';
import { dropTarget, Pick, Row, Seg, UploadZone } from './controls';
import { FavoritesContext } from './FavoritesContext';
import { deleteKeptBackground, keptBackgroundSrc, saveKeptBackground } from './keptBackgroundImage';
import { KeptBackgroundsContext } from './KeptBackgroundsContext';
import KeptImages from './KeptImages';
import SignInToKeep from './SignInToKeep';
import { scrollBelowBanner } from './useSteadyScroll';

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
  const favorites = useContext(FavoritesContext) ?? [];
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

// The banner shows one image: a file chosen now (`backgroundImageUrl`) or one kept in the account (`keptBackgroundId`)
const fromAccount = (id) => ({ keptBackgroundId: id, backgroundImageUrl: '', crop: NO_CROP });

function UploadedImage({ options, set, size, shape, sample, onSignIn }) {
  const kept = useContext(KeptBackgroundsContext);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [fileName, setFileName] = useState('');
  const [justKept, setJustKept] = useState(null);
  const keptList = useRef(null);
  const setCrop = useCallback((patch) => set((previous) => ({ crop: { ...previous.crop, ...patch } })), [set]);

  // The cropper that filled the screen is gone, and the list is hidden behind the banner
  useEffect(() => {
    if (justKept) scrollBelowBanner(keptList.current);
  }, [justKept]);

  const read = (file, replaces) => {
    const { valid, message } = validateImageFile(file);
    setError(valid ? '' : message);
    if (!valid) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFileName(file.name);
      set({
        backgroundImageUrl: reader.result,
        customBackgroundImageUrl: '',
        crop: { ...NO_CROP, upload: Date.now(), replaces },
        ...(kept && { keptBackgroundId: '' }),
      });
    };
    reader.readAsDataURL(file);
  };

  const file = options.backgroundImageUrl;
  const used = !file && kept?.images?.find(({ id }) => id === options.keptBackgroundId);
  const replaced = kept?.images?.find(({ id }) => id === options.crop.replaces);
  const canKeep = Boolean(kept?.images) && (Boolean(replaced) || kept.images.length < kept.limit);

  const keep = async () => {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const { image, problem } = await saveKeptBackground(
        await bannerSizedImage(file, options.crop, size),
        replaced?.id
      );
      setError(problem);
      if (problem) return;
      kept.setImages((images) =>
        images.some(({ id }) => id === image.id)
          ? images.map((one) => (one.id === image.id ? image : one))
          : [...images, image]
      );
      // Another file or kept image may have been chosen in the meantime
      set((current) => (current.backgroundImageUrl === file ? fromAccount(image.id) : {}));
      setJustKept(image);
    } catch (failure) {
      console.error('Error preparing the background:', failure);
      setError("This image couldn't be read. Please try another one.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    setError('');
    const { problem } = await deleteKeptBackground(id);
    setError(problem);
    if (problem) return;
    set((current) =>
      current.keptBackgroundId === id ? { keptBackgroundId: '', backgroundKind: DEFAULT_SETUP.backgroundKind } : {}
    );
    kept.setImages((images) => images.filter((image) => image.id !== id));
  };

  return (
    <>
      {used && sample && (
        <Image
          src={keptBackgroundSrc(used)}
          alt=''
          width={size.width}
          height={size.height}
          unoptimized
          className={shape.className}
          style={shape.style}
        />
      )}
      {kept && (
        <KeptImages
          ref={keptList}
          kept={kept}
          usedId={used?.id}
          size={size}
          onUse={(id) => set(fromAccount(id))}
          onReplace={read}
          onDelete={remove}
        />
      )}
      <UploadZone
        title='Choose an image'
        hint={`Recommended size: ${size.width} x ${size.height} pixels. You can crop it after.`}
        chosen={Boolean(file)}
        fileName={fileName}
        onFile={(next) => read(next, options.crop.replaces)}
      />
      {error && (
        <p role='alert' className='text-sm text-destructive'>
          {error}
        </p>
      )}
      {file && (
        <div {...dropTarget((next) => read(next, options.crop.replaces))}>
          <BannerCropper src={file} size={size} crop={options.crop} onChange={setCrop} />
        </div>
      )}
      {file && canKeep && (
        <Button
          variant='outline'
          onClick={keep}
          aria-disabled={saving || undefined}
          className='aria-disabled:cursor-default aria-disabled:opacity-60 max-sm:h-11 max-sm:w-full'
        >
          {saving && <Spinner aria-hidden='true' role={undefined} aria-label={undefined} />}
          {replaced ? `Replace image ${kept.images.indexOf(replaced) + 1}` : 'Keep in my account'}
        </Button>
      )}
      {file && onSignIn && <SignInToKeep what='this image for your next banners' onLeave={onSignIn} />}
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
 * chosen background, not needed next to a live preview. `onSignIn`: for signed-out visitors, where an account can keep the image.
 */
export default function BackgroundTab({ options, set, size, owner, sample = true, onSignIn }) {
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
      {options.backgroundKind === 'upload' && (
        <UploadedImage options={options} set={set} size={size} shape={shape} sample={sample} onSignIn={onSignIn} />
      )}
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
