import { useEffect, useRef } from 'react';
import { videoSupport } from '@/components/snowglobe/recording';

/* The phone's motion drives the globe like a real one held in the hand: its
   acceleration (gravity excluded) is passed on continuously, so the globe
   leans with every move and the snow sloshes the other way, with no delay
   and in the right direction. A hard shake also stirs up the full flurry.
   iOS needs a permission tap first; Android and others deliver motion
   events right away. */
const FLURRY_THRESHOLD = 18; // m/s²: a hard shake also tumbles everything
const FLURRY_COOLDOWN_MS = 700;
// m/s²: a phone held normally still reads tremor and sensor noise, which the
// physics turns into sloshing (it reacts to changes in the motion). Readings
// below this count as still; above it, motion starts from 0 (no jump).
const MOTION_DEAD_ZONE = 1.5;
const deadZone = (v) => (Math.abs(v) < MOTION_DEAD_ZONE ? 0 : v - Math.sign(v) * MOTION_DEAD_ZONE);

/* What this browser can do, read once on the client (the server render
   assumes nothing): video export, sharing image files, touch and motion */
export function browserCapabilities(isClient) {
  if (!isClient) return { video: false, share: false, touch: false, motion: 'unknown' };
  let share = false;
  try {
    const probe = new File([new Blob()], 'probe.jpg', { type: 'image/jpeg' });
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

export function useDeviceMotion(phoneMotion, onFlurry, enabled) {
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
      const sx = deadZone(x * Math.cos(angle) + y * Math.sin(angle));
      const sy = deadZone(-x * Math.sin(angle) + y * Math.cos(angle));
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
