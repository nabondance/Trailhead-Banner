'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, CircleAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LinkedInAppSteps, LinkedInComputerSteps } from '@/components/app/LinkedInSteps';
import { useLiveSession } from '@/components/app/renewSession';
import { saveSetup, takeStashedSetup } from '@/components/app/savedSetup';
import { formToSetup } from '@/utils/bannerSetup';
import {
  extractUsernameFromUrl,
  pastedProfileText,
  validateUsernameFormat,
  validateUsernameWithApi,
} from '@/utils/usernameValidation';
import BannerResult from './BannerResult';
import CountLine from './CountLine';
import Customize from './Customize';
import { LINK } from './controls';
import { BannerPlaceholder, BusyLabel, GenerationError, TimedLines, useScrollOnPhone } from './feedback';
import KeepSetup from './KeepSetup';
import KeepUsername from './KeepUsername';
import requestBanner from './requestBanner';
import ResultNotes from './ResultNotes';
import { checkedRequest, DEFAULTS, SIZE, TABS, toForm } from './standardOptions';
import useOptions from './useOptions';

const FIELD = {
  ok: ['border-success', <Check key='ok' className='text-success' />],
  private: ['border-warning focus-visible:border-warning', <Lock key='private' className='text-warning' />],
  invalid: ['border-destructive', <CircleAlert key='invalid' className='text-destructive' />],
};

const LOADING_LINES = ['Reading your Trailhead profile…', 'Drawing your banner…'];

const checkMessage = ({ state, message, unavailable }, username) => {
  if (state === 'private') {
    return (
      <>
        This Trailhead profile is private, so its data can&apos;t be read.{' '}
        <a href='/how-to#make-profile-public' className={LINK}>
          Make it public
        </a>
      </>
    );
  }
  // The API answers "Internal server error" when Trailhead times out
  if (message === 'Internal server error') {
    return "Trailhead isn't answering right now. Please try again in a few minutes.";
  }
  return unavailable || !message.startsWith('Trailhead profile does not exist')
    ? message
    : `No Trailhead profile found for "${username}". Check the spelling, or paste your profile URL.`;
};

/** `start` says how the form opens (see getGeneratorStart). */
export default function BannerGenerator({ count, start }) {
  const router = useRouter();
  const [username, setUsername] = useState(start.username);
  const [check, setCheck] = useState(null);
  const [options, set] = useOptions(() => toForm(start.setup));
  const [savedSetup, setSavedSetup] = useState(start.savedSetup);
  const [savedUsername, setSavedUsername] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [backFromSignIn, setBackFromSignIn] = useState(false);
  const [customizing, setCustomizing] = useState(start.customizing);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'checking' | 'drawing'
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [generated, setGenerated] = useState(0);
  const field = useRef(null);
  const latest = useRef(start.username);
  const outcome = useRef(null);
  useScrollOnPhone(outcome, phase === 'drawing');
  useLiveSession(start.signedIn);

  const onSaved = useCallback(
    (setup) => {
      setSavedSetup(setup);
      setJustSaved(true);
      // The pages already loaded in this tab still hold the previous setup
      router.refresh();
    },
    [router]
  );

  useEffect(() => {
    if (!start.signedIn) return;
    const stashed = takeStashedSetup();
    // A link from the gallery asks for its own look
    if (!stashed || start.customizing) return;
    set(toForm(stashed.setup));
    if (!start.username) {
      latest.current = stashed.username;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- in sessionStorage, which the server render can't read
      setUsername(stashed.username);
    }
    setBackFromSignIn(true);
    // They signed in to keep it. A setup saved earlier is only replaced when they ask
    if (start.savedSetup === null) saveSetup(stashed.setup).then((problem) => !problem && onSaved(stashed.setup));
  }, [start, set, onSaved]);

  const updateUsername = (input) => {
    const cleaned = extractUsernameFromUrl(input.toLowerCase());
    latest.current = cleaned;
    setUsername(cleaned);
    setCheck(null);
  };

  const verify = async () => {
    const format = validateUsernameFormat(username);
    const verdict = format.valid ? await validateUsernameWithApi(username) : format;
    if (latest.current === username) setCheck(verdict);
    return verdict;
  };

  const generate = async () => {
    const verdict = check?.state === 'ok' ? check : await verify();
    if (!verdict.valid) {
      field.current?.focus();
      return;
    }

    let request;
    try {
      request = await checkedRequest(username, options);
    } catch (error) {
      setFailure({ error });
      return;
    }

    // The username was edited during the checks: they were about the previous one
    if (latest.current !== username) return;

    setPhase('drawing');
    try {
      const { imageUrl, warnings, infoMessages } = await requestBanner(request);
      setResult({ imageUrl, warnings: warnings ?? [], maintenance: infoMessages ?? [], request });
      setGenerated((n) => n + 1);
    } catch (error) {
      console.error('Error generating image:', error);
      setFailure({ error, options: request });
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (phase !== 'idle') return;
    setCustomizing(false);
    setResult(null);
    setFailure(null);
    setPhase('checking');
    try {
      await generate();
    } finally {
      setPhase('idle');
    }
  };

  const keepSetup = (
    <KeepSetup
      signedIn={start.signedIn}
      saved={savedSetup}
      justSaved={justSaved}
      current={formToSetup(options)}
      username={username}
      uploaded={options.backgroundKind === 'upload'}
      onSaved={onSaved}
    />
  );

  const busy = phase !== 'idle';
  const [border, icon] = FIELD[check?.state] ?? [];

  return (
    <>
      <CountLine
        table='banners'
        initial={count}
        words='banners generated, and counting'
        refresh={generated}
        className='mt-6 justify-center'
      />
      <form id='banner-form' onSubmit={submit} noValidate className='mx-auto mt-3 max-w-xl'>
        <div className='flex flex-col gap-2 sm:flex-row'>
          <div className='relative min-w-0 flex-1'>
            {/* A textarea: phones can paste several lines (title and link) without a paste event, and an input
                would glue them together */}
            <textarea
              ref={field}
              rows={1}
              wrap='off'
              name='trailhead-username'
              aria-label='Trailhead username or profile URL'
              placeholder='Trailhead username or profile URL'
              value={username}
              onChange={(e) => updateUsername(e.target.value)}
              onPaste={(e) => {
                const pasted = pastedProfileText(e.clipboardData);
                if (!pasted) return;
                e.preventDefault();
                updateUsername(pasted);
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                e.currentTarget.form.requestSubmit();
              }}
              onBlur={() => username && !check && !busy && verify()}
              aria-invalid={check?.state === 'invalid' || undefined}
              aria-describedby='username-status'
              autoCapitalize='none'
              autoComplete='off'
              autoCorrect='off'
              spellCheck={false}
              enterKeyHint='go'
              data-lpignore='true'
              data-form-type='other'
              className={`block h-11 w-full resize-none overflow-hidden rounded-lg border bg-card py-[9px] pr-10 pl-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ${border ?? 'border-input'}`}
            />
            <span aria-hidden='true' className='pointer-events-none absolute top-3.5 right-3 [&_svg]:size-4'>
              {icon}
            </span>
            <p
              id='username-status'
              role='status'
              className='mt-2 text-left text-sm text-muted-foreground empty:hidden max-sm:mb-1'
            >
              {check && check.state !== 'ok' && checkMessage(check, username)}
            </p>
          </div>
          <Button
            type='submit'
            size='lg'
            // Keeps the focus in the field: leaving it adds a line above, which would move the button from under the click
            onMouseDown={(e) => e.preventDefault()}
            aria-disabled={busy}
            className='h-11 px-6 text-base font-semibold aria-disabled:cursor-default'
          >
            <BusyLabel busy={busy}>Generate banner</BusyLabel>
          </Button>
        </div>
      </form>

      <Customize
        open={customizing}
        onOpenChange={setCustomizing}
        tabs={TABS}
        bodyProps={{ options, set }}
        onReset={() => set(DEFAULTS)}
        action={
          <Button type='submit' form='banner-form' size='lg' className='h-11 px-5 text-base font-semibold sm:hidden'>
            Generate banner
          </Button>
        }
      />

      <p role='status' className='sr-only'>
        {phase === 'drawing' ? 'Generating your banner' : result ? 'Your banner is ready' : ''}
      </p>
      <div ref={outcome} className='scroll-mt-20'>
        {backFromSignIn && !result && !busy && <div className='mt-4 flex justify-center'>{keepSetup}</div>}
        {phase === 'drawing' && <BannerPlaceholder size={SIZE} line={<TimedLines lines={LOADING_LINES} />} />}
        {failure && <GenerationError {...failure} />}
        {result && (
          <BannerResult
            src={result.imageUrl}
            size={SIZE}
            fileName={`trailhead-banner-${result.request.username}.png`}
            title='Your LinkedIn banner'
            steps={
              <>
                <div className='sm:hidden'>
                  <LinkedInAppSteps />
                </div>
                <div className='max-sm:hidden'>
                  <LinkedInComputerSteps />
                </div>
              </>
            }
          >
            <div className='flex flex-wrap items-center gap-x-6 gap-y-2'>
              {keepSetup}
              {(start.canSaveUsername || savedUsername === result.request.username) && (
                <KeepUsername
                  username={result.request.username}
                  saved={savedUsername === result.request.username}
                  onSaved={() => {
                    setSavedUsername(result.request.username);
                    router.refresh();
                  }}
                />
              )}
            </div>
            <ResultNotes result={result} />
          </BannerResult>
        )}
      </div>
    </>
  );
}
