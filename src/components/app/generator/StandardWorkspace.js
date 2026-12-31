import { LinkedInAppSteps, LinkedInComputerSteps } from '@/components/app/LinkedInSteps';
import BannerWorkspace from './BannerWorkspace';
import { GenerationError } from './feedback';
import ResultNotes from './ResultNotes';
import { DEFAULTS, SIZE, TABS } from './standardOptions';

const STEPS = (
  <>
    <div className='sm:hidden'>
      <LinkedInAppSteps />
    </div>
    <div className='max-sm:hidden'>
      <LinkedInComputerSteps />
    </div>
  </>
);

/**
 * The workspace of a personal banner. `maker` comes from useStandardBanner, `children` go under the banner. `onSignIn` is
 * called before a signed-out visitor leaves to sign in to keep their image. `watermark`: see watermarkPerk, the option is
 * hidden without it.
 */
export default function StandardWorkspace({
  maker,
  username,
  options,
  set,
  open,
  onOpenChange,
  live,
  signedIn,
  watermark,
  onSignIn,
  children,
}) {
  const { banner, busy, phase, message, setup, result, failure, generate } = maker;
  const drawing = phase === 'drawing';
  return (
    <BannerWorkspace
      banner={banner}
      size={SIZE}
      title='Your LinkedIn banner'
      fileName={`trailhead-banner-${username}.png`}
      busy={busy}
      drawing={drawing}
      onGenerate={generate}
      onClear={(changes) => {
        set(changes);
        if (!live) generate(changes);
      }}
      setup={signedIn && setup}
      steps={result && STEPS}
      message={message}
      tabs={TABS}
      bodyProps={{ options, set, sample: !live, watermark, onSignIn }}
      onReset={() => set(DEFAULTS)}
      open={open}
      onOpenChange={onOpenChange}
      foldable={Boolean(result) || drawing || !open}
      notes={
        <>
          {signedIn && open && options.backgroundKind === 'upload' && options.backgroundImageUrl && (
            <p className='text-sm text-muted-foreground'>An uploaded image is not saved with your setup.</p>
          )}
          {result && <ResultNotes result={result} />}
        </>
      }
    >
      {failure && <GenerationError {...failure} />}
      {children}
    </BannerWorkspace>
  );
}
