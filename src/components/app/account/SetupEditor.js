'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Bookmark, Check, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BannerViewer from '@/components/app/BannerViewer';
import { SaveButton, usePngFile } from '@/components/app/generator/BannerResult';
import { StablePanels } from '@/components/app/generator/Customize';
import { BusyLabel, GenerationError } from '@/components/app/generator/feedback';
import requestBanner from '@/components/app/generator/requestBanner';
import ResultNotes from '@/components/app/generator/ResultNotes';
import {
  checkedRequest,
  DEFAULTS,
  SIZE,
  standardRequest,
  TABS,
  toForm,
} from '@/components/app/generator/standardOptions';
import useLivePreview from '@/components/app/generator/useLivePreview';
import useOptions from '@/components/app/generator/useOptions';
import { useLiveSession } from '@/components/app/renewSession';
import { saveSetup } from '@/components/app/savedSetup';
import { formToSetup, sameSetup } from '@/utils/bannerSetup';

const TITLE = 'Your banner';
const CARD = 'rounded-xl border bg-card p-4 sm:p-5';

function Download({ src, fileName, onStatus }) {
  return <SaveButton src={src} file={usePngFile(src, fileName)} fileName={fileName} onStatus={onStatus} />;
}

function LiveBanner({ src, preview }) {
  const [viewing, setViewing] = useState(false);
  const image = useRef(null);
  return (
    <div className='relative'>
      {src ? (
        <button
          ref={image}
          type='button'
          aria-label='Open the banner full screen'
          onClick={() => setViewing(true)}
          className='block w-full cursor-zoom-in overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring'
        >
          <Image src={src} alt={TITLE} width={SIZE.width} height={SIZE.height} unoptimized className='w-full' />
        </button>
      ) : (
        <div
          role='status'
          className='flex items-center justify-center rounded-md bg-muted px-4 text-center text-sm text-muted-foreground'
          style={{ aspectRatio: `${SIZE.width} / ${SIZE.height}` }}
        >
          {preview.problem || 'Drawing your banner…'}
        </div>
      )}
      {src && preview.outdated && (
        <span className='pointer-events-none absolute bottom-1.5 left-1.5 flex h-7 items-center gap-1.5 rounded-md bg-background/85 px-2 text-xs font-medium max-sm:h-6'>
          {preview.pending && <Spinner aria-hidden='true' role={undefined} aria-label={undefined} />}
          {preview.problem ? 'Preview unavailable' : 'Preview'}
        </span>
      )}
      <BannerViewer open={viewing} onOpenChange={setViewing} src={src} unoptimized title={TITLE} returnFocus={image} />
    </div>
  );
}

/** "My banner": the options next to the banner they give, to save as the account's setup or to generate. */
export default function SetupEditor({ username, saved: savedAtFirst, setup }) {
  const router = useRouter();
  const [options, set] = useOptions(() => toForm(setup));
  const [saved, setSaved] = useState(savedAtFirst);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [status, setStatus] = useState('');
  const preview = useLivePreview({
    username,
    drawn: result?.options ?? null,
    options,
    toRequest: standardRequest,
    size: SIZE,
  });
  useLiveSession(true);
  const src = preview.src ?? result?.imageUrl;
  const message = status || (preview.outdated ? src && preview.problem : 'Your banner is ready.');
  const current = formToSetup(options);
  const isSaved = Boolean(saved) && sameSetup(saved, current);

  const save = async () => {
    setSaving(true);
    if (preview.outdated) generate();
    const problem = await saveSetup(current);
    setSaving(false);
    setStatus(problem);
    if (problem) return;
    setSaved(current);
    // The generator may be in this tab's cache with the previous setup
    router.refresh();
  };

  const generate = async () => {
    if (generating) return;
    setGenerating(true);
    setFailure(null);
    setStatus('');
    let request;
    try {
      request = await checkedRequest(username, options);
      const { imageUrl, warnings, infoMessages } = await requestBanner(request);
      setResult({ imageUrl, warnings: warnings ?? [], maintenance: infoMessages ?? [], request, options });
    } catch (error) {
      console.error('Error generating image:', error);
      setFailure({ error, options: request });
    } finally {
      setGenerating(false);
    }
  };

  // Under the banner, which stays in view; on phones after the options, to leave them the screen
  const actions = (className) => (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      {preview.outdated ? (
        <Button
          size='lg'
          onClick={generate}
          aria-disabled={generating}
          className='h-11 px-6 text-base font-semibold aria-disabled:cursor-default max-sm:w-full'
        >
          <BusyLabel busy={generating}>Generate banner</BusyLabel>
        </Button>
      ) : (
        <Download src={result.imageUrl} fileName={`trailhead-banner-${username}.png`} onStatus={setStatus} />
      )}
      <Button
        variant='outline'
        size='lg'
        disabled={isSaved || saving || generating}
        onClick={save}
        className='h-11 px-4 max-sm:flex-1'
      >
        {isSaved ? <Check className='text-success' /> : <Bookmark />}{' '}
        {isSaved ? 'Setup saved' : preview.outdated ? 'Save and generate' : 'Save setup'}
      </Button>
      <p role='status' className='text-sm text-muted-foreground empty:hidden max-sm:order-last max-sm:w-full'>
        {message}
      </p>
      <button
        type='button'
        onClick={() => set(DEFAULTS)}
        className='flex min-h-11 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring sm:ml-auto'
      >
        <RotateCcw className='size-3.5' /> Reset <span className='max-sm:hidden'>to defaults</span>
      </button>
    </div>
  );

  return (
    <div className='space-y-4'>
      <div
        className={`${CARD} sticky top-16 z-20 max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0 max-sm:py-3 sm:top-20`}
      >
        <LiveBanner src={src} preview={preview} />
        {actions('mt-4 max-sm:hidden')}
      </div>
      {failure && <GenerationError {...failure} />}
      {/* Until the next generation: leaving on a change would move the options from under the click */}
      {result && (
        <div className='space-y-3 empty:hidden'>
          <ResultNotes result={result} />
        </div>
      )}
      <section aria-label='Options' className={CARD}>
        <Tabs defaultValue={TABS[0].id} className='sm:grid sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-6'>
          <TabsList className='h-auto! w-full max-sm:grid max-sm:grid-cols-3 max-sm:*:h-11 max-sm:*:px-1 max-[374px]:*:text-[13px] sm:flex-col sm:items-stretch sm:justify-start sm:gap-1 sm:self-start sm:bg-transparent sm:p-0 sm:*:h-9 sm:*:flex-none sm:*:justify-start sm:*:px-3 sm:*:data-active:bg-muted! sm:*:data-active:shadow-none!'>
            {TABS.map(({ id, title }) => (
              <TabsTrigger key={id} value={id}>
                {title}
              </TabsTrigger>
            ))}
          </TabsList>
          <StablePanels>
            {TABS.map(({ id, Body }) => (
              <TabsContent
                key={id}
                value={id}
                keepMounted
                className={`col-start-1 row-start-1 max-sm:pt-4 sm:[&[hidden]]:invisible sm:[&[hidden]]:block ${id === 'background' ? '' : 'sm:max-w-xl'}`}
              >
                <Body options={options} set={set} sample={false} />
              </TabsContent>
            ))}
          </StablePanels>
        </Tabs>
        {options.backgroundKind === 'upload' && (
          <p className='mt-4 text-sm text-muted-foreground'>An uploaded image is not saved with your setup.</p>
        )}
      </section>
      {actions('sm:hidden')}
    </div>
  );
}
