'use client';

import { useId, useRef, useState } from 'react';
import Image from 'next/image';
import { Bookmark, Check, Copy, Download, Maximize2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BannerReveal from '@/components/BannerReveal';
import BannerViewer from '@/components/app/BannerViewer';
import { LINK } from './controls';
import CustomizeToggle from './CustomizeToggle';
import GenerateButton from './GenerateButton';
import { LinkedInPhoto, LinkedInPhotoToggle } from './LinkedInPhoto';
import { SaveButton, usePngFile } from './SaveButton';
import { scrollBackToBanner, useCovering, useScrollToBanner, useSteadyScroll } from './useSteadyScroll';

const CARD = 'rounded-xl border bg-card p-4 sm:p-5';

function Picture({ src, generated, size, title, tag, pending, place, logo }) {
  const [viewing, setViewing] = useState(false);
  const viewButton = useRef(null);
  const image = (
    <Image
      src={src}
      alt={title}
      width={size.width}
      height={size.height}
      unoptimized
      className='generated-image w-full rounded-md border'
    />
  );
  return (
    <>
      {/* The click is on the wrapper, not on a layer over the image, so a long press still offers "Save to Photos" */}
      <div className='group relative cursor-zoom-in' onClick={() => setViewing(true)}>
        {generated ? <BannerReveal key={src}>{image}</BannerReveal> : image}
        {place && (
          // From `sm` the photo hangs over the free side of the switch's row, and fades out before the buttons
          <LinkedInPhoto
            place={place}
            size={size}
            logo={logo}
            className='sm:-bottom-17 sm:mask-b-from-[calc(100%-1rem)]'
          />
        )}
        {tag && (
          <span
            className={`pointer-events-none absolute left-1.5 ${place ? 'top-1.5' : 'bottom-1.5'} flex h-7 items-center gap-1.5 rounded-md bg-background/85 px-2 text-xs font-medium max-sm:h-6`}
          >
            {pending && <Spinner aria-hidden='true' role={undefined} aria-label={undefined} />}
            {tag}
          </span>
        )}
        <button
          ref={viewButton}
          type='button'
          aria-label='Open the banner full screen'
          className='absolute right-1.5 bottom-1.5 flex size-7 items-center justify-center rounded-md bg-background/85 outline-none after:absolute after:-inset-2 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring max-sm:size-6 sm:opacity-0 sm:group-hover:opacity-100'
        >
          <Maximize2 className='size-3.5' />
        </button>
      </div>
      <BannerViewer
        open={viewing}
        onOpenChange={setViewing}
        src={src}
        size={size}
        unoptimized
        title={title}
        returnFocus={viewButton}
        overlay={place && <LinkedInPhoto place={place} size={size} logo={logo} />}
      />
    </>
  );
}

/**
 * The banner above the options that make it, the same on every generator page.
 *
 * `banner` is null while there is nothing to show above the options, else:
 * - `src`: the image, `placeholder`: what fills its place until there is one
 * - `generated`: `src` is the full-size banner, made with the options on screen. It can be downloaded; otherwise the key
 *   button is "Generate banner"
 * - `tag`, `pending`: the small label on the image, with a spinner
 * - `coveredOn`: where the LinkedIn photo covers a certification of `src` ('desktop', 'phone'), when they can be
 *   moved: the button for it calls `onClear` with the options to change
 *
 * `setup` ({ saved, saving, onSave }) adds the button that keeps the options in the account, `actions` more buttons once
 * the banner is generated, `steps` the content of "How to set it on LinkedIn". The options show when `open`, and
 * `foldable` adds the button that folds them. `children` go between the banner and the options, `notes` last.
 * `logo` is for the company page only, where LinkedIn shows a square logo instead of the profile photo: its address, or
 * '' for a neutral one.
 */
export default function BannerWorkspace({
  banner,
  size,
  title,
  fileName,
  busy,
  drawing,
  onGenerate,
  onClear,
  setup,
  actions,
  steps,
  message,
  tabs,
  bodyProps,
  logo,
  onReset,
  open,
  onOpenChange,
  foldable,
  notes,
  children,
}) {
  const [showSteps, setShowSteps] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const [place, setPlace] = useState(null); // Of the LinkedIn photo over the banner: null | 'desktop' | 'phone'
  const stepsId = useId();
  const optionsId = useId();
  const page = useRef(null);
  const bannerCard = useRef(null);
  const card = useRef(null);
  useScrollToBanner(page, drawing);
  useSteadyScroll(page, card, open);
  useCovering(page, bannerCard, open && Boolean(banner));
  const ready = Boolean(banner?.generated);
  // The banner's place says what is going on: its buttons are there, off until it comes
  const waiting = busy && !banner?.src;
  const file = usePngFile(ready ? banner.src : null, fileName);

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

  const photoToggle = (className) => (
    <LinkedInPhotoToggle
      value={place}
      onChange={setPlace}
      company={logo !== undefined}
      onClear={banner.coveredOn?.includes(place) ? () => onClear({ certificationsClearOfPhoto: true }) : undefined}
      className={className}
    />
  );

  const generateButton = (className) => (
    <GenerateButton
      input={bodyProps.options}
      busy={busy}
      onClick={() => {
        setStatus('');
        onGenerate();
      }}
      className={`h-11 text-lg ${className}`}
    />
  );

  const setupButton = (className) =>
    setup && (
      <Button
        variant='outline'
        size='lg'
        disabled={setup.saved || setup.saving || busy}
        onClick={() => {
          setStatus('');
          setup.onSave();
        }}
        className={`h-11 px-4 ${className}`}
      >
        {setup.saved ? <Check className='text-success' /> : <Bookmark />}{' '}
        {setup.saved ? 'Setup saved' : ready || waiting ? 'Save setup' : 'Save and generate'}
      </Button>
    );

  // Under the image. On phones only the image sticks, to leave the screen to the options
  const buttons = (className) => (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      {ready ? (
        <SaveButton src={banner.src} file={file} fileName={fileName} onStatus={setStatus} />
      ) : waiting ? (
        <Button size='lg' disabled className='h-11 px-6 text-base font-semibold max-sm:w-full'>
          <Download /> Download
        </Button>
      ) : (
        generateButton('w-full sm:w-64')
      )}
      {steps && (
        // Kept on phones after a change: a shorter row would move the option from under the finger
        <Button
          variant='outline'
          size='lg'
          disabled={!ready || !file}
          onClick={copy}
          className={`h-11 px-4 ${ready || waiting ? '' : 'sm:hidden'}`}
        >
          {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
        </Button>
      )}
      {setupButton('max-sm:flex-1')}
      {ready && actions}
      {steps && (
        <button
          type='button'
          aria-expanded={showSteps}
          aria-controls={showSteps ? stepsId : undefined}
          onClick={() => setShowSteps(!showSteps)}
          className={`rounded-sm text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-11 sm:ml-auto ${LINK}`}
        >
          How to set it on LinkedIn
        </button>
      )}
      <p role='status' className='w-full text-sm text-muted-foreground empty:hidden'>
        {(ready && status) || message}
      </p>
    </div>
  );

  return (
    <div ref={page} className='scroll-mt-16 space-y-4 text-left sm:scroll-mt-20'>
      {/* The banner sticks within this block only, so it never slides over the notes */}
      <div className='space-y-4'>
        {banner && (
          <>
            <section
              ref={bannerCard}
              aria-label={title}
              className={`group/banner ${CARD} max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0 max-sm:py-3 ${open ? 'sticky top-16 z-20 sm:top-20' : 'relative'}`}
            >
              {banner.src ? (
                <Picture {...banner} size={size} title={title} place={place} logo={logo} />
              ) : (
                banner.placeholder
              )}
              {photoToggle('mt-4 max-sm:hidden')}
              {buttons('mt-4 max-sm:hidden')}
              {/* The options as they slide under the banner: blurred below it, faded out between it and the header */}
              <div
                aria-hidden='true'
                className='pointer-events-none absolute -inset-x-px bottom-[calc(100%+1px)] h-5 bg-background/85 opacity-0 backdrop-blur-sm group-data-stuck/banner:opacity-100 max-sm:hidden'
              />
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-x-0 top-full h-8 bg-linear-to-b from-card/70 to-transparent mask-b-from-30% opacity-0 backdrop-blur-[3px] transition-opacity group-data-covering/banner:opacity-100 motion-reduce:transition-none'
              />
            </section>
            {photoToggle('sm:hidden')}
            {buttons('sm:hidden')}
          </>
        )}
        {showSteps && steps && (
          <div
            id={stepsId}
            className='rounded-xl border bg-card p-4 text-sm [&_a]:underline [&_a]:decoration-primary [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5'
          >
            {steps}
          </div>
        )}
        <div className='space-y-3 empty:hidden'>{children}</div>
        {foldable && (
          <div className='text-center'>
            <CustomizeToggle
              open={open}
              onOpenChange={(next) => {
                if (next) scrollBackToBanner(page.current);
                onOpenChange(next);
              }}
              panelId={optionsId}
            />
          </div>
        )}
        {open && (
          <section ref={card} id={optionsId} aria-label='Options' className={CARD}>
            <Tabs defaultValue={tabs[0].id} className='sm:grid sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6'>
              <TabsList className='h-auto! w-full max-sm:grid max-sm:grid-cols-3 max-sm:*:h-11 max-sm:*:px-1 max-[374px]:*:text-[13px] sm:flex-col sm:items-stretch sm:justify-start sm:gap-1 sm:self-start sm:bg-transparent sm:p-0 sm:*:h-9 sm:*:flex-none sm:*:justify-start sm:*:px-3 sm:*:data-active:bg-muted! sm:*:data-active:shadow-none!'>
                {tabs.map(({ id, title: label }) => (
                  <TabsTrigger key={id} value={id}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <div>
                {tabs.map(({ id, Body }) => (
                  <TabsContent
                    key={id}
                    value={id}
                    keepMounted
                    className={`max-sm:pt-4 ${id === 'background' ? '' : 'sm:max-w-xl'}`}
                  >
                    <Body {...bodyProps} />
                  </TabsContent>
                ))}
              </div>
            </Tabs>
            <div className='mt-4 flex min-h-11 flex-wrap items-center justify-end gap-3 max-sm:justify-between sm:min-h-0'>
              <button
                type='button'
                onClick={onReset}
                className='flex items-center gap-1 rounded-md text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-11'
              >
                <RotateCcw className='size-3.5' /> Reset <span className='max-sm:hidden'>to defaults</span>
              </button>
              {!ready && !waiting && generateButton('w-52 sm:hidden')}
              {!banner && setupButton('max-sm:w-full')}
              {!banner && (
                <p role='status' className='w-full text-right text-sm text-muted-foreground empty:hidden'>
                  {message}
                </p>
              )}
            </div>
          </section>
        )}
      </div>
      <div className='space-y-3 empty:hidden'>{notes}</div>
    </div>
  );
}
