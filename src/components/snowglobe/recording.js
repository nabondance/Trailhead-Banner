/**
 * Client-side video capture of the globe canvas, two paths:
 *
 * 1. WebCodecs VideoEncoder + mp4-muxer → progressive faststart MP4 with
 *    exact per-frame timestamps. QuickTime/AVFoundation-compatible. Preferred.
 * 2. MediaRecorder → fragmented MP4 (or WebM where mp4 is unavailable).
 *    Fallback for browsers without WebCodecs.
 *
 * Both record a downscaled mirror of the source canvas so the encoder isn't
 * fed the supersampled backing buffer, at a fixed output size so every
 * device produces the same LinkedIn-vertical file (1080×1350 on the 4:5 box).
 */

// Explicit avc1 entries FIRST: bare 'video/mp4' lets Chrome pick the codec,
// and it picks VP9 for WebGL sources — a file QuickTime and LinkedIn refuse
const MEDIA_RECORDER_TYPES = ['video/mp4;codecs="avc1.42E01E"', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm'];

// H.264: baseline first for decoder reach, then high profile; level 4.0+ for 1080px+ frames
const AVC_CODECS = ['avc1.420028', 'avc1.42002a', 'avc1.640028', 'avc1.640033'];

const RECORD_SECONDS = 5;
const FPS = 30;
const BITRATE = 6_000_000;
const TARGET_WIDTH = 1080;

// frames waiting in the encoder before the next one is skipped
const MAX_ENCODE_QUEUE = 3;

// Only a video needs it: loaded with a globe that can be recorded, not with the page
const loadMuxer = () => import('mp4-muxer');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Fixed-size mirror of the source canvas: even dimensions (H.264) */
function makeMirror(source) {
  const scale = TARGET_WIDTH / source.width;
  const mirror = document.createElement('canvas');
  mirror.width = Math.floor((source.width * scale) / 2) * 2;
  mirror.height = Math.floor((source.height * scale) / 2) * 2;
  const ctx = mirror.getContext('2d');
  const tick = () => ctx.drawImage(source, 0, 0, mirror.width, mirror.height);
  tick();
  return { mirror, tick };
}

/* What this browser can do — cheap, safe to call anywhere client-side */
function videoSupport() {
  const hasWebCodecs = typeof VideoEncoder !== 'undefined';
  const mediaRecorderType =
    typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported
      ? MEDIA_RECORDER_TYPES.find((t) => MediaRecorder.isTypeSupported(t))
      : undefined;
  return { hasWebCodecs, mediaRecorderType, supported: hasWebCodecs || Boolean(mediaRecorderType) };
}

/* Path 1: exact-timestamp frames through VideoEncoder into a progressive MP4 */
async function recordWebCodecs(source) {
  const { Muxer, ArrayBufferTarget } = await loadMuxer();
  const { mirror, tick } = makeMirror(source);
  let codec = null;
  for (const candidate of AVC_CODECS) {
    const { supported } = await VideoEncoder.isConfigSupported({
      codec: candidate,
      width: mirror.width,
      height: mirror.height,
      bitrate: BITRATE,
      framerate: FPS,
    });
    if (supported) {
      codec = candidate;
      break;
    }
  }
  if (!codec) throw new Error('No supported H.264 encoder config');

  const muxer = new Muxer({
    target: new ArrayBufferTarget(),
    video: { codec: 'avc', width: mirror.width, height: mirror.height },
    fastStart: 'in-memory',
  });
  let encodeError = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => {
      encodeError = e;
    },
  });
  encoder.configure({ codec, width: mirror.width, height: mirror.height, bitrate: BITRATE, framerate: FPS });

  // Frames are stamped with the real time they were captured and paced
  // against the clock, so the clip plays at real speed even on a phone where
  // drawing and encoding a frame takes a good part of its 33 ms
  const frameMs = 1000 / FPS;
  const durationMs = RECORD_SECONDS * 1000;
  let slots = 0; // 1/30 s steps the loop is paced on
  let totalFrames = 0; // frames actually encoded
  try {
    const start = performance.now();
    for (let elapsed = 0; elapsed < durationMs && !encodeError; elapsed = performance.now() - start) {
      // a background tab stops painting the globe: the clip would be a few
      // frozen frames, so stop instead of saving it
      if (document.hidden) throw hiddenTabError();
      // a slow phone's encoder can fall behind: skip this frame rather than
      // pile frames up in memory (timestamps keep the clip at real speed)
      if (encoder.encodeQueueSize <= MAX_ENCODE_QUEUE) {
        tick();
        const frame = new VideoFrame(mirror, { timestamp: Math.round(elapsed * 1000), duration: frameMs * 1000 });
        encoder.encode(frame, { keyFrame: totalFrames % (FPS * 2) === 0 });
        frame.close();
        totalFrames++;
      }
      slots++;
      await sleep(Math.max(0, start + slots * frameMs - performance.now()));
    }
    if (encodeError) throw encodeError;
    await encoder.flush();
    muxer.finalize();
  } finally {
    // a failed recording must not leave the (hardware) encoder open
    if (encoder.state !== 'closed') encoder.close();
  }
  return { blob: new Blob([muxer.target.buffer], { type: 'video/mp4' }) };
}

/* Path 2: MediaRecorder on the mirror canvas (fragmented MP4 in Chrome) */
function recordMediaRecorder(source, mimeType) {
  return new Promise((resolve, reject) => {
    const { mirror, tick } = makeMirror(source);
    const painter = setInterval(tick, 1000 / FPS);
    let recorder;
    try {
      recorder = new MediaRecorder(mirror.captureStream(FPS), { mimeType, videoBitsPerSecond: BITRATE });
    } catch (e) {
      clearInterval(painter);
      reject(new Error(`Recorder setup failed: ${e.message}`));
      return;
    }
    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onerror = (e) => {
      clearInterval(painter);
      reject(new Error(`Recorder error: ${e.error?.message || 'unknown'}`));
    };
    // a background tab stops painting: stop now rather than save frozen frames
    let hiddenStop = false;
    const onVisibility = () => {
      if (!document.hidden || recorder.state === 'inactive') return;
      hiddenStop = true;
      recorder.stop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    recorder.onstop = () => {
      clearInterval(painter);
      document.removeEventListener('visibilitychange', onVisibility);
      if (hiddenStop) {
        reject(hiddenTabError());
        return;
      }
      const blob = new Blob(chunks, { type: mimeType.split(';')[0] });
      if (blob.size === 0) {
        reject(document.hidden ? hiddenTabError() : new Error('Empty file — captureStream delivered no frames'));
        return;
      }
      resolve({ blob });
    };
    // 1s timeslice: Safari has a history of empty single-blob recordings
    recorder.start(1000);
    setTimeout(() => recorder.state !== 'inactive' && recorder.stop(), RECORD_SECONDS * 1000);
  });
}

/* The page went to a background tab mid-recording */
function hiddenTabError() {
  const error = new Error('The page was in a background tab, so the globe stopped painting');
  error.hiddenTab = true;
  return error;
}

/* Records the globe's renderer, picking the best available path. The live
   view renders at the screen's pixel ratio; while recording it renders at
   the video's own width, so the clip is as sharp as its 1080 px frame. */
async function recordGlobeVideo(renderer) {
  const source = renderer.domElement;
  const liveRatio = renderer.getPixelRatio();
  renderer.setPixelRatio(TARGET_WIDTH / source.clientWidth);
  // the resize clears the canvas: wait until a frame has been drawn at the
  // new size, or the first video frame (the preview) would be blank
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  try {
    return await recordWithBestPath(source);
  } finally {
    renderer.setPixelRatio(liveRatio);
  }
}

async function recordWithBestPath(source) {
  const support = videoSupport();
  if (support.hasWebCodecs) {
    try {
      return await recordWebCodecs(source);
    } catch (error) {
      // the other recorder can't do better while the tab is hidden
      if (!support.mediaRecorderType || error.hiddenTab) throw error;
      console.warn('[Snowglobe] WebCodecs recording failed, falling back to MediaRecorder:', error.message);
    }
  }
  if (support.mediaRecorderType) return recordMediaRecorder(source, support.mediaRecorderType);
  throw new Error('Video recording is not supported in this browser');
}

export { RECORD_SECONDS, loadMuxer, videoSupport, recordGlobeVideo };
