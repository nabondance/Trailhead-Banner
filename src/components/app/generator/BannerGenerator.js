'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, CircleAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import OutdatedNotice, { KEPT_AFTER_MS } from '@/components/app/account/OutdatedNotice';
import { useLiveSession } from '@/components/app/renewSession';
import { stashSetup, takeStashedSetup } from '@/components/app/savedSetup';
import { NO_CROP } from '@/utils/backgroundUtils';
import { formToSetup, readSetup } from '@/utils/bannerSetup';
import { bannerSizedImage } from '@/utils/cropUtils';
import {
  extractUsernameFromUrl,
  pastedProfileText,
  validateUsernameFormat,
  validateUsernameWithApi,
} from '@/utils/usernameValidation';
import CountLine from './CountLine';
import CustomizeToggle from './CustomizeToggle';
import { LINK } from './controls';
import { BusyLabel } from './feedback';
import KeepUsername from './KeepUsername';
import SignInToKeep from './SignInToKeep';
import { SIZE, toForm } from './standardOptions';
import StandardWorkspace from './StandardWorkspace';
import useOptions from './useOptions';
import useStandardBanner from './useStandardBanner';

const FIELD = {
  ok: ['border-success', <Check key='ok' className='text-success' />],
  private: ['border-warning focus-visible:border-warning', <Lock key='private' className='text-warning' />],
  invalid: ['border-destructive', <CircleAlert key='invalid' className='text-destructive' />],
};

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

/**
 * `start` says how the form opens (see getGeneratorStart), `outdated` what changed since the account's last banner (a
 * promise, see getHomeNotice), null when signed out.
 */
export default function BannerGenerator({ count, start, outdated }) {
  const router = useRouter();
  const [username, setUsername] = useState(start.username);
  const [check, setCheck] = useState(null);
  const [options, set] = useOptions(() => toForm(start.setup));
  const [savedUsername, setSavedUsername] = useState('');
  // 'closed' | 'open' | 'folded' (under a banner that stays on screen)
  const [optionsView, setOptionsView] = useState(start.customizing ? 'open' : 'closed');
  const [repeat, setRepeat] = useState(null);
  const field = useRef(null);
  const latest = useRef(start.username);
  useLiveSession(start.signedIn);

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

  const checkUsername = async () => {
    const verdict = check?.state === 'ok' ? check : await verify();
    if (!verdict.valid) field.current?.focus();
    // Edited during the check: it was about the previous one
    return verdict.valid && latest.current === username;
  };

  const maker = useStandardBanner({
    username,
    options,
    savedAtFirst: start.savedSetup,
    // The pages already loaded in this tab still hold the previous setup
    onSaved: () => router.refresh(),
    check: checkUsername,
    onDrawing: () => setOptionsView('folded'),
    // The error shows in the workspace, which is not there while 'closed'
    onFailure: () => setOptionsView((view) => (view === 'closed' ? 'folded' : view)),
  });
  const { busy, phase, result, generate, keep } = maker;
  const open = optionsView === 'open';

  const submit = (event) => {
    event.preventDefault();
    generate();
  };

  // The last banner again, in the generator: once the form holds its options
  const regenerate = ({ request }) => {
    latest.current = request.username;
    setUsername(request.username);
    setCheck(null);
    set(toForm(readSetup(request)));
    setRepeat({});
  };
  useEffect(() => {
    if (repeat) generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per click
  }, [repeat]);

  // The pages already loaded in this tab still hold the previous banner
  useEffect(() => {
    if (start.signedIn && result?.request.username === start.username) {
      setTimeout(() => router.refresh(), KEPT_AFTER_MS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per banner
  }, [result]);

  const leaveToSignIn = async (event, { save } = {}) => {
    const { href } = event.currentTarget;
    const stash = { username, setup: formToSetup(options), save };
    if (options.backgroundKind !== 'upload' || !options.backgroundImageUrl) return stashSetup(stash);
    event.preventDefault();
    try {
      stash.image = await bannerSizedImage(options.backgroundImageUrl, options.crop, SIZE);
    } catch (error) {
      console.error('Image not kept during the sign-in:', error);
    }
    stashSetup(stash);
    window.location.assign(href);
  };

  // Back from a sign-in started by one of the "Sign in to keep…" links
  useEffect(() => {
    if (!start.signedIn) return;
    const stashed = takeStashedSetup();
    // A link from the gallery asks for its own look
    if (!stashed || start.customizing) return;
    set({
      ...toForm(stashed.setup),
      ...(stashed.image && {
        backgroundKind: 'upload',
        keptBackgroundId: '',
        backgroundImageUrl: stashed.image,
        crop: { ...NO_CROP, upload: Date.now() },
      }),
    });
    if (!start.username) {
      latest.current = stashed.username;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- in sessionStorage, which the server render can't read
      setUsername(stashed.username);
    }
    setOptionsView('open');
    // A setup saved earlier is only replaced when they ask
    if (stashed.save && start.savedSetup === null) keep(stashed.setup);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

  const [border, icon] = FIELD[check?.state] ?? [];

  return (
    <>
      <CountLine
        table='banners'
        initial={count}
        words='banners generated, and counting'
        refresh={result}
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
          {/* Once the banner is there, the button is next to it */}
          {!maker.banner && (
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
          )}
        </div>
      </form>

      {!result && optionsView !== 'folded' && (
        <CustomizeToggle open={open} onOpenChange={(next) => setOptionsView(next ? 'open' : 'closed')} />
      )}

      {outdated && optionsView === 'closed' && (
        <Suspense fallback={null}>
          <OutdatedNotice
            outdated={outdated}
            canRegenerate={({ request }) => Boolean(request)}
            busy={busy}
            onRegenerate={regenerate}
            className='mx-auto mt-4 max-w-xl'
          />
        </Suspense>
      )}

      <p role='status' className='sr-only'>
        {phase === 'drawing' ? 'Generating your banner' : result ? 'Your banner is ready' : ''}
      </p>
      <div className='mt-4'>
        {optionsView !== 'closed' && (
          <StandardWorkspace
            maker={maker}
            username={username}
            options={options}
            set={set}
            open={open}
            onOpenChange={(next) => setOptionsView(next ? 'open' : 'folded')}
            signedIn={start.signedIn}
            onSignIn={start.signedIn ? undefined : leaveToSignIn}
          >
            {result && !start.signedIn && (
              <SignInToKeep what='this setup' onLeave={(event) => leaveToSignIn(event, { save: true })} />
            )}
            {result && (start.canSaveUsername || savedUsername === result.request.username) && (
              <KeepUsername
                username={result.request.username}
                saved={savedUsername === result.request.username}
                onSaved={() => {
                  setSavedUsername(result.request.username);
                  router.refresh();
                }}
              />
            )}
          </StandardWorkspace>
        )}
      </div>
    </>
  );
}
