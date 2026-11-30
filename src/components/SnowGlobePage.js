'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faDownload, faLink, faShareNodes, faSnowflake, faVideo } from '@fortawesome/free-solid-svg-icons';
import { videoSupport, recordGlobeVideo, RECORD_SECONDS } from './snowglobe/recording';
import { extractUsernameFromUrl, pastedProfileText, validateUsernameFormat } from '../utils/usernameValidation';
import GenerationCount from './GenerationCount';
import GlobeLegend from './snowglobe/GlobeLegend';
import { useIsClient } from '../utils/useIsClient';

const SnowGlobeScene = dynamic(() => import('./SnowGlobeScene'), {
  ssr: false,
  loading: () => <div className='snowglobe-placeholder'>Building the globe…</div>,
});

const YEAR = 2026;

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

function WebGLHelpPanel({ onRetry }) {
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText('chrome://settings/system');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — the address is shown as text anyway */
    }
  };

  return (
    <div className='snowglobe-webgl-help'>
      <h3>Your browser can&apos;t display 3D right now</h3>
      <p>
        The snow globe needs WebGL, which is turned off — usually because hardware acceleration is disabled in your
        browser settings. It&apos;s a quick fix:
      </p>
      <ol>
        <li>
          Open <code>chrome://settings/system</code>{' '}
          <button type='button' className='button snowglobe-small-button' onClick={copyAddress}>
            {copied ? 'Copied ✅' : 'Copy address'}
          </button>{' '}
          in a new tab
        </li>
        <li>
          Turn on <em>&ldquo;Use graphics acceleration when available&rdquo;</em>
        </li>
        <li>Relaunch the browser and come back</li>
      </ol>
      <button type='button' className='button' onClick={onRetry}>
        Check again
      </button>
    </div>
  );
}

// search engine crawlers, link previews and automated browsers
const CRAWLER_PATTERN =
  /bot|crawler|spider|slurp|headless|lighthouse|facebookexternalhit|embedly|bingpreview|google-inspectiontool|googleother/i;

function isCrawler() {
  return navigator.webdriver === true || CRAWLER_PATTERN.test(navigator.userAgent || '');
}

function downloadBlob(blob, fileName) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  // Firefox and some Safari versions need the link in the page, and start the
  // download after click() returns: free the file a little later
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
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

/* The phone's motion drives the globe like a real one held in the hand: its
   acceleration (gravity excluded) is passed on continuously, so the globe
   leans with every move and the snow sloshes the other way, with no delay
   and in the right direction. A hard shake also stirs up the full flurry.
   iOS needs a permission tap first; Android and others deliver motion
   events right away. */
const FLURRY_THRESHOLD = 18; // m/s²: a hard shake also tumbles everything
const FLURRY_COOLDOWN_MS = 700;

/* What this browser can do, read once on the client (the server render
   assumes nothing): video export, sharing image files, touch and motion */
function browserCapabilities(isClient) {
  if (!isClient) return { video: false, share: false, touch: false, motion: 'unknown' };
  let share = false;
  try {
    const probe = new File([new Blob()], 'probe.png', { type: 'image/png' });
    share = !!navigator.canShare?.({ files: [probe] });
  } catch {
    share = false;
  }
  const touch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  let motion = 'unknown';
  if (touch && window.DeviceMotionEvent) motion = motionPermissionNeeded() ? 'needs-permission' : 'on';
  return { video: videoSupport().supported, share, touch, motion };
}

function motionPermissionNeeded() {
  return typeof window !== 'undefined' && typeof window.DeviceMotionEvent?.requestPermission === 'function';
}

function useDeviceMotion(phoneMotion, onFlurry, enabled) {
  const onFlurryRef = useRef(onFlurry);
  useEffect(() => {
    onFlurryRef.current = onFlurry;
  }, [onFlurry]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || !window.DeviceMotionEvent) return undefined;
    let last = 0;
    let prevG = null; // fallback: change of the gravity-included reading
    // sideways speed (m/s) and position (m) of the phone, both leaking back to
    // 0 so sensor noise never drifts: the globe follows the hand's position
    let vx = 0;
    let px = 0;
    let prevT = 0;
    const handleMotion = (e) => {
      const a = e.acceleration;
      let x;
      let y;
      if (a && a.x != null) {
        x = a.x;
        y = a.y;
      } else {
        const g = e.accelerationIncludingGravity;
        if (!g || g.x == null) return;
        x = prevG ? g.x - prevG.x : 0;
        y = prevG ? g.y - prevG.y : 0;
        prevG = { x: g.x, y: g.y };
      }
      // device axes → screen axes when the phone is turned sideways
      const angle = ((window.screen?.orientation?.angle ?? window.orientation ?? 0) * Math.PI) / 180;
      const sx = x * Math.cos(angle) + y * Math.sin(angle);
      const sy = -x * Math.sin(angle) + y * Math.cos(angle);
      const nowT = performance.now();
      const dt = prevT ? Math.min((nowT - prevT) / 1000, 0.05) : 0.016;
      prevT = nowT;
      vx = (vx + sx * dt) * Math.exp(-dt * 4);
      px = (px + vx * dt) * Math.exp(-dt * 3);
      phoneMotion.current = { x: sx, y: sy, px, t: nowT };

      const magnitude = Math.hypot(x, y, a?.z ?? 0);
      const now = Date.now();
      if (magnitude > FLURRY_THRESHOLD && now - last > FLURRY_COOLDOWN_MS) {
        last = now;
        onFlurryRef.current();
      }
    };
    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [enabled, phoneMotion]);
}

/* Two uses: the /rewind form, and the personal link /rewind/2026/<username>
   (linkUsername set), which shows that user's saved globe, builds it once if
   there is none yet during the Rewind period, and has no form. */
export default function SnowGlobePage({
  fallbackCount = null,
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
  const [input, setInput] = useState('');
  const [data, setData] = useState(savedGlobe);
  // the globe stays hidden behind a spinner until its items and lettering load
  const [globeReady, setGlobeReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionStatus, setActionStatus] = useState('');
  const [shakeNonce, setShakeNonce] = useState(0);
  const [shakeSway, setShakeSway] = useState(true); // false: the phone already moves the globe
  const phoneMotion = useRef({ x: 0, y: 0, t: 0 }); // live phone acceleration, screen axes
  const [webglRetry, setWebglRetry] = useState(0);
  // null = not checked yet (server render); the help panel's retry checks again
  const webglOk = useMemo(() => (isClient ? detectWebGL(webglRetry) : null), [isClient, webglRetry]);
  const caps = useMemo(() => browserCapabilities(isClient), [isClient]);
  const videoOk = caps.video; // WebCodecs or MediaRecorder available
  const [busy, setBusy] = useState(''); // '' | 'image' | 'video' | 'share'
  const [linkCopied, setLinkCopied] = useState(false);
  const shareOk = caps.share; // native share sheet can take image files
  const isTouch = caps.touch;
  // 'unknown' | 'needs-permission' | 'on' | 'denied'; the user's answer to the iOS prompt wins
  const [motionAnswer, setMotionState] = useState(null);
  const motionState = motionAnswer ?? caps.motion;
  const pendingShare = useRef(null); // image ready to share when the browser needed a second tap
  const glRef = useRef(null);
  const resultRef = useRef(null);
  const countRef = useRef(null);
  const autoBuilt = useRef(false);

  const lastShakeAt = useRef(0);
  const shake = (sway = true) => {
    lastShakeAt.current = Date.now();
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

  // bring the fresh globe into view: on most screens it starts below the form
  useEffect(() => {
    if (data && !isLink) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [data, isLink]);

  // the field keeps the raw text (a pasted or typed profile URL stays readable
  // while editing); the username is extracted from it on submit
  const handleInputChange = (e) => {
    if (error) setError('');
    setInput(e.target.value);
  };

  // a profile shared from the Trailhead app on a phone (same as the banner form)
  const handleInputPaste = (e) => {
    const pasted = pastedProfileText(e.clipboardData);
    if (!pasted) return;
    e.preventDefault();
    if (error) setError('');
    setInput(extractUsernameFromUrl(pasted));
  };

  const inputRef = useRef(null);
  // stable, so the scene's capture setup isn't redone on every render
  const onGlobeReady = useCallback((gl) => {
    glRef.current = gl;
  }, []);
  const makeAnother = () => {
    // back to the empty form: the previous globe and its link go away, so
    // nothing on the page belongs to someone else's name
    pendingShare.current = null;
    setData(null);
    setGlobeReady(false);
    setError('');
    setActionStatus('');
    glRef.current = null;
    window.history.replaceState(null, '', '/rewind');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    inputRef.current?.focus({ preventScroll: true });
  };

  const buildGlobe = async (username) => {
    setLoading(true);
    setError('');
    setActionStatus('');
    // the current globe stays until the new one arrives: a typo or an unknown
    // profile only shows the error, the globe on screen remains
    setGlobeReady(false);
    // an image prepared for sharing belongs to the globe it was taken from
    pendingShare.current = null;
    glRef.current = null;
    try {
      const res = await fetch('/api/snowglobe/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(errorMessageFor(res.status, json));
        return;
      }
      setData(json);
      // the form is ready for another username (rebuilding the same globe
      // would only show it again)
      if (!isLink) setInput('');
      // the address bar becomes the personal link, ready to copy; this browser
      // now owns it (a link's first visitor building it doesn't)
      if (!isLink || isOwner) rememberOwn(json.username);
      if (!isLink) window.history.replaceState(null, '', personalPath(json.username));
      countRef.current?.fetchCount(); // the live broadcast also catches this globe once it is recorded
    } catch {
      setError('Unable to reach the server. Check your connection and try again.');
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
    if (loading || busy) return;

    // same handling as the banner form: a profile URL, or text pasted from
    // the Trailhead app with the URL in it, gives the username; the name is
    // used as typed (never trimmed of characters, which could turn it into
    // someone else's name), and the API refuses what Trailhead can't have
    const username = extractUsernameFromUrl(input).trim().toLowerCase();
    const format = validateUsernameFormat(username);
    if (!format.valid) {
      setError(format.message);
      return;
    }

    await buildGlobe(username);
  };

  // High-res PNG of the globe as it is right now (2160×2700, see capture.js)
  const captureImage = () =>
    new Promise((resolve, reject) => {
      const capture = glRef.current?.capture;
      if (!capture) {
        reject(new Error('Globe not ready'));
        return;
      }
      capture((blob) => {
        if (!blob) {
          reject(new Error('Empty capture'));
          return;
        }
        // composite over the page background in case the backdrop hasn't
        // loaded yet, so the PNG never ends up transparent
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = getComputedStyle(document.body).backgroundColor || '#111';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(img.src);
          canvas.toBlob(
            (finalBlob) => (finalBlob ? resolve(finalBlob) : reject(new Error('Encode failed'))),
            'image/png'
          );
        };
        img.onerror = () => reject(new Error('Decode failed'));
        img.src = URL.createObjectURL(blob);
      });
    });

  const imageFileName = () => `snowglobe-${data.username}-${YEAR}.png`;

  // Still images: if the snow has settled (no shake for a few seconds), stir
  // it up first and wait for the flurry, so an image is never half empty.
  // No sway, so the globe stays centered in the picture.
  const stirForStill = async () => {
    if (Date.now() - lastShakeAt.current < 2500) return;
    shake(false);
    await new Promise((resolve) => setTimeout(resolve, 800));
  };

  const downloadImage = async () => {
    if (busy) return;
    setBusy('image');
    setActionStatus('');
    try {
      await stirForStill();
      downloadBlob(await captureImage(), imageFileName());
      setActionStatus('Image saved ❄️');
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
        setActionStatus('Your image is ready — tap Share again.');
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
      await stirForStill();
      const blob = await captureImage();
      await openShareSheet(new File([blob], imageFileName(), { type: 'image/png' }));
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
    const canvas = glRef.current?.gl?.domElement;
    if (!canvas || busy) return;
    setBusy('video');
    setActionStatus(`Recording ${RECORD_SECONDS} seconds of snow…`);
    // shake right after the recording starts, so every video catches the
    // flurry and the snow settling, even if nobody touches the globe
    const shakeTimer = setTimeout(() => shake(), 400);
    try {
      const { blob } = await recordGlobeVideo(canvas);
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      downloadBlob(blob, `snowglobe-${data.username}-${YEAR}.${ext}`);
      setActionStatus('Video saved ❄️');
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

  const snowflake = <FontAwesomeIcon icon={faSnowflake} aria-label='the snowflake button' />;
  const hint =
    motionState === 'on' ? (
      <>Shake your phone, swipe the globe, or tap {snowflake} to make it snow.</>
    ) : isTouch ? (
      <>Swipe the globe sideways or tap {snowflake} to make it snow.</>
    ) : (
      <>Drag the globe sideways, use the ← → keys, or click {snowflake} to make it snow.</>
    );

  // phones share the image through the share sheet (which can also save it);
  // computers download it
  const sharePrimary = shareOk && isTouch;

  return (
    <div className='container snowglobe-page'>
      <div className='snowglobe-header'>
        {isLink ? (
          // the username unless there is no globe for it (unknown profile,
          // nothing saved after the Rewind period): an unknown name must not
          // read as someone's Rewind
          <>
            <h1>
              {!error && !loadFailed && (data || open)
                ? `${isOwner ? 'Your' : `${linkUsername}'s`} ${YEAR} Trailhead Rewind`
                : `${YEAR} Trailhead Rewind`}
            </h1>
            {data && (
              <p className='snowglobe-tagline'>
                {isOwner ? 'Your' : 'Their'} {YEAR} Trailhead achievements, in a snow globe.
              </p>
            )}
          </>
        ) : (
          <>
            <h1>Your {YEAR} Trailhead Rewind</h1>
            <p className='snowglobe-tagline'>
              Fill a snow globe with your {YEAR} achievements, shake it, and share it.
            </p>
          </>
        )}
      </div>
      {!isLink && (
        <GenerationCount
          ref={countRef}
          table='rewinds'
          year={YEAR}
          elementId='rewind-countup-element'
          fallbackCount={fallbackCount}
          className='rewind-count'
          before=''
          after={` Rewinds of ${YEAR} already shaken ❄️`}
        />
      )}

      {webglOk === false ? (
        <WebGLHelpPanel onRetry={() => setWebglRetry((n) => n + 1)} />
      ) : isLink ? null : (
        // same form card as the home page: full-width input, big submit button
        <form className='form' onSubmit={loadGlobe}>
          <div className='input-container'>
            <input
              ref={inputRef}
              aria-label='Trailhead username or profile URL'
              className={`input snowglobe-input ${error ? 'input-error' : ''}`}
              value={input}
              onChange={handleInputChange}
              onPaste={handleInputPaste}
              placeholder='Enter Trailhead username or profile URL'
              autoComplete='off'
              autoCapitalize='none'
              spellCheck='false'
              enterKeyHint='go'
              data-lpignore='true'
            />
          </div>
          <button type='submit' className='button submit-button' disabled={loading || !!busy}>
            {loading ? 'Shoveling snow…' : 'Let it snow ❄️'}
          </button>
        </form>
      )}

      {error && <div className='error-message snowglobe-error'>{error}</div>}
      {isLink && !data && !loading && !error && (loadFailed || !open) && (
        <div className='error-message snowglobe-error'>
          {loadFailed ? 'This globe could not be loaded. Please try again later.' : `No ${YEAR} Rewind for this user.`}
        </div>
      )}

      {loading && (
        <div className='loading-container'>
          {/* the form's button already says it is working */}
          {isLink && (
            <p>
              Packing {linkUsername}&apos;s {YEAR} into a snow globe…
            </p>
          )}
          <div className='loading-icon'></div>
        </div>
      )}

      {data && !loading && webglOk !== false && (
        <section ref={resultRef} className='snowglobe-result'>
          <div className={`snowglobe-box${globeReady ? '' : ' is-building'}`} aria-busy={!globeReady}>
            {!globeReady && (
              <div className='snowglobe-building'>
                <p>Building the globe…</p>
                <div className='loading-icon'></div>
              </div>
            )}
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
            {/* on screen only: captures render the 3D scene, not this button */}
            <button
              type='button'
              className='snowglobe-shake-button'
              onClick={() => {
                shake();
                // iOS asks for motion access from a tap: the first tap on the
                // snowflake also turns on shaking with the phone
                if (motionState === 'needs-permission') enableMotion();
              }}
              aria-label='Shake the globe'
            >
              <FontAwesomeIcon icon={faSnowflake} />
            </button>
          </div>
          <p className='snowglobe-hint'>
            {hint}
            {motionState === 'needs-permission' && (
              <>
                {' '}
                <button type='button' className='snowglobe-link-button' onClick={enableMotion}>
                  Shake with your phone 📱
                </button>
              </>
            )}
          </p>
          {!isVisitor && (
            <div className='snowglobe-segments'>
              {sharePrimary ? (
                <button type='button' onClick={shareImage} disabled={!!busy || !globeReady}>
                  <FontAwesomeIcon icon={faShareNodes} />
                  {busy === 'share' ? 'Preparing…' : 'Share'}
                </button>
              ) : (
                <button type='button' onClick={downloadImage} disabled={!!busy || !globeReady}>
                  <FontAwesomeIcon icon={faDownload} />
                  {busy === 'image' ? 'Saving…' : 'Image'}
                </button>
              )}
              {videoOk && (
                <button type='button' onClick={downloadVideo} disabled={!!busy || !globeReady}>
                  <FontAwesomeIcon icon={faVideo} />
                  {busy === 'video' ? 'Recording…' : 'Video'}
                </button>
              )}
              <button type='button' onClick={copyLink}>
                <FontAwesomeIcon icon={linkCopied ? faCheck : faLink} />
                {linkCopied ? 'Copied' : 'Link'}
              </button>
            </div>
          )}
          {actionStatus && (
            <p className='snowglobe-status' role='status'>
              {actionStatus}
            </p>
          )}
          {/* worded for the owner: not on someone else's link */}
          {!isVisitor && <GlobeLegend data={data} year={YEAR} />}
        </section>
      )}

      {/* on the form: back up to the (now empty) field for another username */}
      {/* hidden while an image or a video is being made from this globe */}
      {!isLink && data && !loading && !busy && (
        <div className='snowglobe-actions snowglobe-make-own'>
          <button type='button' className='button submit-button' onClick={makeAnother}>
            Make another globe ❄️
          </button>
        </div>
      )}

      {/* hidden while an image or a video is being made: leaving would lose it */}
      {isLink && !loading && !busy && (
        <div className='snowglobe-actions snowglobe-make-own'>
          {isOwner && open ? (
            // the form, to build a globe for any username
            <a className='button submit-button' href='/rewind'>
              Make another globe ❄️
            </a>
          ) : isOwner ? null : (
            <a className='button submit-button' href='/rewind'>
              {open ? 'Make your own ❄️' : 'Make your own in December ❄️'}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
