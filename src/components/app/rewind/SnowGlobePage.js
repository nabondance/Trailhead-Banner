'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { CircleAlert, Smartphone, Snowflake } from 'lucide-react';
import CountLine from '@/components/app/generator/CountLine';
import { Notice } from '@/components/app/generator/feedback';
import { loadMuxer, recordGlobeVideo, RECORD_SECONDS } from '@/components/snowglobe/recording';
import { Button } from '@/components/ui/button';
import { downloadBlob } from '@/utils/downloadUtils';
import { REWIND_YEAR as YEAR } from '@/utils/rewindPeriod';
import { useIsClient } from '@/utils/useIsClient';
import { useSettled } from '@/utils/useSettled';
import { extractUsernameFromUrl, validateUsernameFormat } from '@/utils/usernameValidation';
import { browserCapabilities, useDeviceMotion } from './browserCapabilities';
import BuildError from './BuildError';
import GlobeActions from './GlobeActions';
import GlobeLegend from './GlobeLegend';
import RewindForm from './RewindForm';
import RewindFrame from './RewindFrame';
import RewindIntro from './RewindIntro';
import WebGLHelp from './WebGLHelp';

const loadScene = () => import('@/components/SnowGlobeScene');
const SnowGlobeScene = dynamic(loadScene, { ssr: false });
// Ahead of the globe, so it doesn't wait for three.js. A failed download is tried again when the globe renders
const warmScene = () => loadScene().catch(() => {});

// Image export: a detailed globe is about 6 MB as PNG, over LinkedIn's 5 MB
// image limit, and about 1 MB as a 95% JPEG with no visible difference
const IMAGE_TYPE = 'image/jpeg';
const IMAGE_QUALITY = 0.95;

// `attempt` only makes a retry check again
function detectWebGL(attempt = 0) {
  try {
    const canvas = document.createElement('canvas');
    // three.js needs WebGL 2: a WebGL 1-only browser gets the help panel, not a crash
    return !!canvas.getContext('webgl2');
  } catch {
    return false;
  }
}

// The same check while the HTML is read: the help panel is taller than the form, and swapping them later moves the page
const CHECK_WEBGL =
  "{let gl;try{gl=document.createElement('canvas').getContext('webgl2')}catch{}if(!gl)document.currentScript.parentElement.dataset.noWebgl=''}";

function errorMessageFor(status, json) {
  switch (status) {
    case 400:
      return json.error || 'Please check the username and try again.';
    case 404:
      return 'Trailhead profile not found. Check the username and that the profile is public.';
    case 429:
      return json.message || 'Too many requests. Please wait a moment and try again.';
    case 503:
      return 'Trailhead is temporarily unavailable. Please try again in a few minutes.';
    default:
      return json.message || json.error || 'Something went wrong. Please try again.';
  }
}

// search engine crawlers, link previews and automated browsers
const CRAWLER_PATTERN =
  /bot|crawler|spider|slurp|headless|lighthouse|facebookexternalhit|embedly|bingpreview|google-inspectiontool|googleother/i;

function isCrawler() {
  return navigator.webdriver === true || CRAWLER_PATTERN.test(navigator.userAgent || '');
}

/* Globes built from the form in this browser (stored in the browser only):
   on its own personal link the owner gets the decoded block, the sharing
   actions and a Make another globe button, which visitors don't. It never
   changes the globe, which always comes from the API. */
const OWN_KEY = 'thb-rewind-own';
function readOwn() {
  try {
    const list = JSON.parse(localStorage.getItem(OWN_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
function rememberOwn(username) {
  try {
    const list = readOwn().filter((u) => u !== username);
    localStorage.setItem(OWN_KEY, JSON.stringify([username, ...list].slice(0, 20)));
  } catch {
    /* storage unavailable (private mode): the link just shows the visitor view */
  }
}

// personal link of a globe (same origin, so preview deployments link to themselves)
const personalPath = (username) => `/rewind/${YEAR}/${username}`;
const personalUrl = (username) => `${window.location.origin}${personalPath(username)}`;

const anotherGlobe =
  'mx-auto mt-6 flex h-11 w-fit items-center rounded-md px-3 text-sm underline decoration-primary underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:mt-2';

/* Two uses: the /rewind form (filled with `accountUsername`, a promise), and the personal link /rewind/2026/<username>
   (linkUsername set), which shows that user's saved globe, builds it once if
   there is none yet during the Rewind period, and has no form. */
export default function SnowGlobePage({
  count = null,
  accountUsername,
  linkUsername = null,
  savedGlobe = null,
  loadFailed = false,
  open = true,
}) {
  const isLink = !!linkUsername;
  // the server render and hydration see no browser: visitor view, no
  // capabilities; the client then reads localStorage and what the browser can do
  const isClient = useIsClient();
  const isOwner = useMemo(
    () => isClient && isLink && readOwn().includes(linkUsername),
    [isClient, isLink, linkUsername]
  );
  // the visitor view of someone else's globe: no decoded block, no sharing
  const isVisitor = isLink && !isOwner;
  const ownUsername = useSettled(accountUsername);
  // null until edited: the account's username comes after the page
  const [edited, setInput] = useState(null);
  const input = edited ?? ownUsername ?? '';
  const [data, setData] = useState(savedGlobe);
  // the globe stays hidden behind a spinner until its items and lettering load
  const [globeReady, setGlobeReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null); // { state: 'private' | 'invalid', message }
  const [actionStatus, setActionStatus] = useState('');
  const [shakeNonce, setShakeNonce] = useState(0);
  const [shakeSway, setShakeSway] = useState(true); // false: the phone already moves the globe
  const phoneMotion = useRef({ x: 0, y: 0, t: 0 }); // live phone acceleration, screen axes
  const [webglRetry, setWebglRetry] = useState(0);
  // null = not checked yet (server render); the help panel's retry checks again
  const webglOk = useMemo(() => (isClient ? detectWebGL(webglRetry) : null), [isClient, webglRetry]);
  const caps = useMemo(() => browserCapabilities(isClient), [isClient]);
  const [busy, setBusy] = useState(''); // '' | 'image' | 'video' | 'share'
  const [linkCopied, setLinkCopied] = useState(false);
  const shareOk = caps.share; // native share sheet can take image files
  const isTouch = caps.touch;
  // 'unknown' | 'needs-permission' | 'on' | 'denied'; the user's answer to the iOS prompt wins
  const [motionAnswer, setMotionState] = useState(null);
  const motionState = motionAnswer ?? caps.motion;
  const pendingShare = useRef(null); // image ready to share when the browser needed a second tap
  const glRef = useRef(null);
  const titleRef = useRef(null);
  const autoBuilt = useRef(false);

  const shake = (sway = true) => {
    setShakeSway(sway);
    setShakeNonce((n) => n + 1);
  };
  useDeviceMotion(phoneMotion, () => shake(false), !!data && motionState === 'on');

  const enableMotion = async () => {
    try {
      const result = await window.DeviceMotionEvent.requestPermission();
      setMotionState(result === 'granted' ? 'on' : 'denied');
    } catch {
      setMotionState('denied');
    }
  };

  // the globe takes the form's place, and the form comes back in its place: start at
  // the top each time, with the focus on what is new
  const inputRef = useRef(null);
  const refocusForm = useRef(false);
  useEffect(() => {
    if (isLink) return;
    if (data) {
      window.scrollTo(0, 0);
      titleRef.current?.focus({ preventScroll: true });
    } else if (refocusForm.current) {
      refocusForm.current = false;
      window.scrollTo(0, 0);
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [data, isLink]);

  // the field keeps the raw text (a pasted or typed profile URL stays readable
  // while editing); the username is extracted from it on submit
  const handleInputChange = (value) => {
    setError(null);
    setInput(value);
  };

  // stable, so the scene's capture setup isn't redone on every render
  const onGlobeReady = useCallback((gl) => {
    glRef.current = gl;
  }, []);
  // ahead of the first video, and only where the Video button records through WebCodecs
  useEffect(() => {
    if (globeReady && !isVisitor && typeof VideoEncoder !== 'undefined') loadMuxer().catch(() => {});
  }, [globeReady, isVisitor]);
  const makeAnother = () => {
    // back to the empty form: the previous globe and its link go away, so
    // nothing on the page belongs to someone else's name
    pendingShare.current = null;
    setData(null);
    setGlobeReady(false);
    setShakeNonce(0);
    setError(null);
    setActionStatus('');
    glRef.current = null;
    refocusForm.current = true;
    window.history.replaceState(null, '', '/rewind');
  };

  const buildGlobe = async (username) => {
    setLoading(true);
    setError(null);
    warmScene();
    try {
      const res = await fetch('/api/snowglobe/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError({
          state: json.state === 'private' ? 'private' : 'invalid',
          message: errorMessageFor(res.status, json),
        });
        return;
      }
      setData(json);
      // the form is empty when it comes back
      if (!isLink) setInput('');
      // the address bar becomes the personal link, ready to copy; this browser
      // now owns it (a link's first visitor building it doesn't)
      if (!isLink || isOwner) rememberOwn(json.username);
      if (!isLink) window.history.replaceState(null, '', personalPath(json.username));
    } catch {
      setError({ state: 'invalid', message: 'Unable to reach the server. Check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  // personal link with no saved globe yet: build (and save) it once, but not
  // for search crawlers and link previews, which render the page too
  useEffect(() => {
    if (!isLink || savedGlobe || loadFailed || !open || autoBuilt.current || isCrawler()) return;
    autoBuilt.current = true;
    buildGlobe(linkUsername);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLink, savedGlobe, loadFailed, open, linkUsername]);

  const loadGlobe = async (e) => {
    e.preventDefault();
    if (loading) return;

    // same handling as the banner form: a profile URL, or text pasted from
    // the Trailhead app with the URL in it, gives the username; the name is
    // used as typed (never trimmed of characters, which could turn it into
    // someone else's name), and the API refuses what Trailhead can't have
    const username = extractUsernameFromUrl(input).trim().toLowerCase();
    const format = validateUsernameFormat(username);
    if (!format.valid) {
      setError({ state: 'invalid', message: format.message });
      return;
    }

    await buildGlobe(username);
  };

  // High-res JPEG of the globe as it is right now (2160×2700, see capture.js)
  const captureImage = () =>
    new Promise((resolve, reject) => {
      const capture = glRef.current?.capture;
      if (!capture) {
        reject(new Error('Globe not ready'));
        return;
      }
      capture((blob) => (blob ? resolve(blob) : reject(new Error('Empty capture'))), IMAGE_TYPE, IMAGE_QUALITY);
    });

  const imageFileName = () => `snowglobe-${data.username}-${YEAR}.jpg`;

  const downloadImage = async () => {
    if (busy) return;
    setBusy('image');
    setActionStatus('');
    // the picture is the globe exactly as it is on screen: an arrangement
    // made by shaking stays as the user left it
    try {
      downloadBlob(await captureImage(), imageFileName());
      setActionStatus('Image saved');
    } catch {
      setActionStatus('Image download failed, please try again.');
    } finally {
      setBusy('');
    }
  };

  const openShareSheet = async (file) => {
    try {
      // the image only: with text alongside, some apps (Slack, WhatsApp)
      // keep the text and drop the image. The link is in the watermark.
      await navigator.share({ files: [file] });
      pendingShare.current = null;
      setActionStatus('');
    } catch (err) {
      if (err?.name === 'AbortError') {
        pendingShare.current = null; // the user closed the share sheet
      } else if (err?.name === 'NotAllowedError') {
        // preparing the image took longer than the browser lets a tap count
        // as consent: keep the file so the next tap shares it instantly
        pendingShare.current = file;
        setActionStatus('Your image is ready: tap Share again.');
      } else {
        pendingShare.current = null;
        setActionStatus('Sharing failed, please try again.');
      }
    }
  };

  const shareImage = async () => {
    if (busy) return;
    if (pendingShare.current) {
      await openShareSheet(pendingShare.current);
      return;
    }
    setBusy('share');
    setActionStatus('');
    try {
      const blob = await captureImage();
      await openShareSheet(new File([blob], imageFileName(), { type: IMAGE_TYPE }));
    } catch {
      setActionStatus('Sharing failed, please try again.');
    } finally {
      setBusy('');
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(personalUrl(data.username));
      // the Link part shows "Copied" for a moment instead of a status line
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setActionStatus(personalUrl(data.username));
    }
  };

  const downloadVideo = async () => {
    const renderer = glRef.current?.gl;
    if (!renderer || busy) return;
    setBusy('video');
    setActionStatus(`Recording ${RECORD_SECONDS} seconds of snow…`);
    // shake right after the recording starts, so every video catches the
    // flurry and the snow settling, even if nobody touches the globe
    const shakeTimer = setTimeout(() => shake(), 400);
    try {
      const { blob } = await recordGlobeVideo(renderer);
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      downloadBlob(blob, `snowglobe-${data.username}-${YEAR}.${ext}`);
      setActionStatus('Video saved');
    } catch (error) {
      setActionStatus(
        error?.hiddenTab
          ? 'Keep this tab open while the video records, then try again.'
          : 'Video recording failed, please try again.'
      );
    } finally {
      clearTimeout(shakeTimer);
      setBusy('');
    }
  };

  const sharePrimary = shareOk && isTouch;

  const snowflake = (
    <Snowflake role='img' aria-label='the snowflake button' className='inline size-4 align-[-2px] text-foreground' />
  );
  const hint =
    motionState === 'on' ? (
      <>Shake your phone, swipe the globe, or tap {snowflake} to make it snow.</>
    ) : isTouch ? (
      <>Swipe the globe sideways or tap {snowflake} to make it snow.</>
    ) : (
      <>Drag the globe sideways, use the ← → keys, or click {snowflake} to make it snow.</>
    );

  if (!isLink && !data) {
    return (
      <RewindFrame>
        <RewindIntro
          eyebrow={`Trailhead Rewind ${YEAR}`}
          title={
            <>
              Your year on Trailhead, <span className='whitespace-nowrap'>in a snow globe.</span>
            </>
          }
          text={`Fill a snow globe with your ${YEAR} certifications and stamps, shake it, and share it.`}
          caption='Example: @nabondance'
          tilted
        >
          {/* the counter is absent when the count is unknown */}
          <div className='mt-6 space-y-3'>
            <CountLine
              table='rewinds'
              year={YEAR}
              initial={count}
              words='globes shaken this year, and counting'
              tint='text-rewind'
            />
            <div className='group' suppressHydrationWarning>
              {webglOk === null && <script dangerouslySetInnerHTML={{ __html: CHECK_WEBGL }} />}
              <div className={webglOk === null ? 'group-data-no-webgl:hidden' : webglOk ? '' : 'hidden'}>
                <RewindForm
                  inputRef={inputRef}
                  value={input}
                  onChange={handleInputChange}
                  onFocus={warmScene}
                  onSubmit={loadGlobe}
                  error={error}
                  loading={loading}
                />
              </div>
              {!webglOk && (
                <div className={webglOk === null ? 'hidden group-data-no-webgl:block' : ''}>
                  <WebGLHelp onRetry={() => setWebglRetry((n) => n + 1)} />
                </div>
              )}
            </div>
          </div>
        </RewindIntro>
      </RewindFrame>
    );
  }

  const problem = error ? (
    <BuildError error={error} />
  ) : data || loading ? null : loadFailed ? (
    'This globe could not be loaded. Please try again later.'
  ) : open ? null : (
    `No ${YEAR} Rewind for this user.`
  );
  // a personal link without a globe yet is about to build it
  const neverBuilt = !data && isClient && isCrawler();
  const showGlobe = webglOk !== false && !problem && !neverBuilt;
  const building = showGlobe && !data;
  // the username unless there is no globe for it (unknown profile, nothing saved after the
  // Rewind period): an unknown name must not read as someone's Rewind
  const title = problem
    ? `Trailhead Rewind ${YEAR}`
    : !isLink
      ? `Your ${YEAR} Rewind is ready`
      : `${isOwner ? 'Your' : `${linkUsername}'s`} ${YEAR} Rewind`;

  return (
    <RewindFrame className='pt-4'>
      <div className='mx-auto max-w-xl text-center'>
        <h1 ref={titleRef} tabIndex={-1} className='font-brand text-[22px] wrap-anywhere outline-none sm:text-4xl'>
          {title}
        </h1>

        {webglOk === false && (
          <div className='mt-6'>
            <WebGLHelp onRetry={() => setWebglRetry((n) => n + 1)} />
          </div>
        )}

        {problem && (
          <p
            role='alert'
            className='mx-auto mt-6 flex max-w-md items-start gap-2 rounded-lg border border-destructive/40 bg-card p-3 text-left text-sm'
          >
            <CircleAlert className='mt-0.5 size-4 shrink-0 text-destructive' />
            <span className='min-w-0 wrap-anywhere'>{problem}</span>
          </p>
        )}

        {showGlobe && (
          <>
            <p className='mt-2 text-balance text-muted-foreground max-sm:mt-1 max-sm:text-sm'>
              {hint}
              {motionState === 'needs-permission' && (
                <>
                  {' '}
                  <button
                    type='button'
                    onClick={enableMotion}
                    className='relative inline-flex items-baseline gap-1 font-medium text-foreground underline decoration-primary underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-3'
                  >
                    <Smartphone className='size-4 self-center' /> Shake with your phone
                  </button>
                </>
              )}
            </p>
            {data?.totals?.stamps === null && (
              <div role='status' className='mx-auto mt-4 max-w-[560px]'>
                <Notice tone='warning' title='Stamps are unavailable right now'>
                  This globe is missing them. Try again later.
                </Notice>
              </div>
            )}
            {/* 4:5 portrait, LinkedIn's vertical feed format (downloads are 2160×2700). On phones the globe
                follows the screen height, so the actions stay on the first screen */}
            <div
              aria-busy={!globeReady}
              className='relative mx-auto mt-8 aspect-4/5 max-w-[560px] overflow-hidden rounded-2xl bg-card shadow-2xl shadow-black/40 max-sm:mt-4 max-sm:max-w-[max(240px,calc((100svh-16.5rem)*0.8))]'
            >
              {!globeReady && (
                <p
                  role='status'
                  className='absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-sm wrap-anywhere text-muted-foreground'
                >
                  <Snowflake className='size-6 animate-spin text-rewind [animation-duration:3s] motion-reduce:animate-none' />
                  {data ? 'Building the globe…' : `Packing ${linkUsername}'s ${YEAR} into a snow globe…`}
                </p>
              )}
              {/* hidden until its items and lettering load, then it fades in as the items start to fall */}
              {data && (
                <div
                  className={`size-full transition-opacity duration-400 ${globeReady ? '' : 'pointer-events-none opacity-0'}`}
                >
                  <SnowGlobeScene
                    achievements={data.achievements}
                    rank={data.rank}
                    year={data.year}
                    username={data.username}
                    // years on Trailhead, counted inclusively (joined this year = 1)
                    woodYears={data.firstAchievementYear ? YEAR - data.firstAchievementYear + 1 : 1}
                    snowLevel={data.topRank ? 1 : (data.rankProgress ?? 0.45)}
                    topRank={data.topRank}
                    agentblazerTitle={data.agentblazerTitle}
                    isMvp={data.isMvp}
                    activity={data.activity}
                    stats={data.stats}
                    certFamilies={data.certFamilies}
                    totals={data.totals}
                    shakeNonce={shakeNonce}
                    shakeSway={shakeSway}
                    phoneMotion={phoneMotion}
                    spinLocked={busy === 'video'}
                    onReady={onGlobeReady}
                    onContentReady={() => setGlobeReady(true)}
                  />
                  {/* on screen only: captures render the 3D scene, not this button. The watermark
                      holds the other corner */}
                  <Button
                    onClick={() => {
                      shake();
                      // iOS asks for motion access from a tap: the first tap on the
                      // snowflake also turns on shaking with the phone
                      if (motionState === 'needs-permission') enableMotion();
                    }}
                    disabled={!globeReady}
                    aria-label='Shake the globe'
                    className='absolute bottom-3.5 left-3.5 size-13 rounded-full shadow-md shadow-black/40 max-sm:size-11'
                  >
                    <Snowflake className='size-6' />
                  </Button>
                </div>
              )}
            </div>
            {data && !isVisitor && (
              <GlobeActions
                busy={busy}
                ready={globeReady}
                share={sharePrimary}
                video={caps.video}
                linkCopied={linkCopied}
                onShare={shareImage}
                onImage={downloadImage}
                onVideo={downloadVideo}
                onLink={copyLink}
              />
            )}
            <p role='status' className='text-sm wrap-anywhere text-muted-foreground not-empty:mt-3'>
              {actionStatus}
            </p>
            {/* worded for the owner: not on someone else's link */}
            {data && !isVisitor && <GlobeLegend data={data} year={YEAR} />}
          </>
        )}

        {/* unavailable while an image or a video is being made: leaving would lose it */}
        {isVisitor ? (
          !building && (
            <Button
              size='lg'
              nativeButton={false}
              render={<a href='/rewind' />}
              className='mt-8 h-11 px-6 text-base font-semibold max-sm:mt-4'
            >
              {open ? 'Make your own' : 'Make your own in December'} <Snowflake />
            </Button>
          )
        ) : isLink ? (
          open &&
          !building && (
            <a href='/rewind' className={`${anotherGlobe} ${busy ? 'invisible' : ''}`}>
              Make another globe
            </a>
          )
        ) : (
          <button type='button' onClick={makeAnother} className={`${anotherGlobe} ${busy ? 'invisible' : ''}`}>
            Make another globe
          </button>
        )}
      </div>
    </RewindFrame>
  );
}
