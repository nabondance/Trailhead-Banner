import { useState } from 'react';
import { saveSetup } from '@/components/app/savedSetup';
import { formToSetup, sameSetup } from '@/utils/bannerSetup';
import { BannerPlaceholder, TimedLines } from './feedback';
import requestBanner from './requestBanner';
import { checkedRequest, SIZE, standardRequest } from './standardOptions';
import useLivePreview from './useLivePreview';

const LOADING_LINES = ['Reading your Trailhead profile…', 'Drawing your banner…'];

/**
 * A personal banner being made: the generated image, its live preview (`live`: the visitor is signed in and `username`
 * is a known profile) and the setup kept in the account. `check` runs before each generation and stops it when false,
 * `onDrawing` when the drawing starts.
 */
export default function useStandardBanner({ username, options, live, savedAtFirst, onSaved, check, onDrawing }) {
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

  const generate = async () => {
    if (busy) return;
    setFailure(null);
    setSaveProblem('');
    setPhase('checking');
    let request;
    try {
      if (check && !(await check())) return;
      request = await checkedRequest(username, options);
      setPhase('drawing');
      onDrawing();
      const { imageUrl, warnings, infoMessages } = await requestBanner(request);
      setResult({ imageUrl, warnings: warnings ?? [], maintenance: infoMessages ?? [], request, options });
    } catch (error) {
      console.error('Error generating image:', error);
      setFailure({ error, options: request });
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

  const current = formToSetup(options);
  const tag = preview.problem
    ? 'Preview unavailable'
    : live
      ? 'Preview'
      : // Signed out, the image waits for the next generation
        'Before your changes';
  return {
    busy,
    phase,
    result,
    failure,
    generate,
    keep,
    message: saveProblem || (src && preview.problem),
    setup: {
      saved: Boolean(saved) && sameSetup(saved, current),
      saving,
      onSave: () => {
        if (!generated) generate();
        keep(current);
      },
    },
    banner:
      src || live || phase === 'drawing'
        ? {
            src,
            generated,
            tag: generated ? '' : tag,
            pending: preview.pending,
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
