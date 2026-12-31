import { useContext, useMemo, useState } from 'react';
import { forgetRevealed } from '@/components/BannerReveal';
import { saveSetup } from '@/components/app/savedSetup';
import { formToSetup, sameSetup, withKeptBackground } from '@/utils/bannerSetup';
import { BannerPlaceholder, TimedLines } from './feedback';
import { KeptBackgroundsContext } from './KeptBackgroundsContext';
import requestBanner from './requestBanner';
import { checkedRequest, SIZE, standardRequest } from './standardOptions';
import useLivePreview from './useLivePreview';

const LOADING_LINES = ['Reading your Trailhead profile…', 'Drawing your banner…'];

/**
 * A personal banner being made: the generated image, its live preview (when `live`, for signed-in
 * visitors only) and the setup kept in the account. `check` runs before each generation and stops it when false,
 * `onDrawing` when the drawing starts, `onFailure` when there is a `failure` to show. `generate` takes the options just
 * changed, when the form doesn't hold them yet. `watermark`: see watermarkPerk.
 */
export default function useStandardBanner({
  username,
  options: form,
  live,
  watermark,
  savedAtFirst,
  onSaved,
  check,
  onDrawing,
  onFailure,
}) {
  const kept = useContext(KeptBackgroundsContext);
  const keptVersion = kept?.images?.find(({ id }) => id === form.keptBackgroundId)?.version;
  // While the watermark option is locked, the banner has one, whatever the saved setup says
  const displayWatermark = form.displayWatermark || watermark !== 'ready';
  // A replaced image keeps its id: its version tells that the banner has to be drawn again
  const options = useMemo(() => ({ ...form, keptVersion, displayWatermark }), [form, keptVersion, displayWatermark]);
  const [saved, setSaved] = useState(savedAtFirst);
  const [saving, setSaving] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'checking' | 'drawing'
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [saveProblem, setSaveProblem] = useState('');
  const preview = useLivePreview({
    enabled: live,
    username,
    drawn: result?.request.username === username ? result.options : null,
    options,
    toRequest: standardRequest,
    size: SIZE,
  });
  const busy = phase !== 'idle';
  const generated = Boolean(result) && !preview.outdated;
  const src = preview.src ?? result?.imageUrl;
  const coveredOn = preview.src ? preview.coveredOn : result?.coveredOn;
  // Without a live preview, moving the certifications would also apply the other changes made since
  const canClear = !busy && !options.certificationsClearOfPhoto && (generated || live);

  const generate = async (changes) => {
    if (busy) return;
    const asked = { ...options, ...changes };
    setFailure(null);
    setSaveProblem('');
    setPhase('checking');
    let request;
    try {
      if (check && !(await check())) return;
      request = await checkedRequest(username, asked);
      setPhase('drawing');
      onDrawing();
      forgetRevealed();
      const { imageUrl, certificationsCoveredOn, warnings, infoMessages } = await requestBanner(request);
      setResult({
        imageUrl,
        coveredOn: certificationsCoveredOn,
        warnings: warnings ?? [],
        maintenance: infoMessages ?? [],
        request,
        options: asked,
      });
    } catch (error) {
      console.error('Error generating image:', error);
      setFailure({ error, options: request });
      onFailure?.();
    } finally {
      setPhase('idle');
    }
  };

  const keep = async (setup) => {
    setSaving(true);
    const problem = await saveSetup(setup);
    setSaving(false);
    setSaveProblem(problem);
    if (problem) return;
    setSaved(setup);
    onSaved();
  };

  const current = formToSetup(form);
  // As it opens next time: with the default background once its image is deleted
  const opensAs = saved && withKeptBackground(saved, kept?.images);
  // A setup can't hold an incomplete address: it would replace the background already saved by the default one
  const badAddress = options.backgroundKind === 'customUrl' && current.backgroundKind !== 'customUrl';
  const tag = preview.problem ? 'Preview unavailable' : live ? 'Preview' : 'Before your changes';
  return {
    busy,
    phase,
    result,
    failure,
    generate,
    keep,
    message: saveProblem || (src && preview.problem),
    setup: {
      saved: Boolean(saved) && !badAddress && sameSetup(opensAs, current),
      saving,
      onSave: () => {
        if (!generated) generate();
        if (badAddress) setSaveProblem("Your setup wasn't saved: check the address of the background image.");
        else keep(current);
      },
    },
    banner:
      src || live || phase === 'drawing'
        ? {
            src,
            generated,
            tag: generated ? '' : tag,
            pending: preview.pending,
            coveredOn: canClear ? coveredOn : [],
            placeholder:
              phase === 'drawing' ? (
                <BannerPlaceholder size={SIZE} line={<TimedLines lines={LOADING_LINES} />} />
              ) : (
                <div
                  role='status'
                  className='flex items-center justify-center rounded-md bg-muted px-4 text-center text-sm text-muted-foreground'
                  style={{ aspectRatio: `${SIZE.width} / ${SIZE.height}` }}
                >
                  {preview.problem || 'Drawing your banner…'}
                </div>
              ),
          }
        : null,
  };
}
