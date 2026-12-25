'use client';

import { cloneElement, useEffect, useRef, useState } from 'react';
import { inkBloom, pixelate } from '../utils/revealEffects';

const EFFECT_WEIGHTS = [
  ['ink', 0.8],
  ['pixel', 0.15],
  ['darkroom', 0.05],
];
const CANVAS_EFFECTS = { ink: inkBloom, pixel: pixelate };

const pickEffect = () => {
  let roll = Math.random();
  for (const [name, weight] of EFFECT_WEIGHTS) {
    roll -= weight;
    if (roll < 0) return name;
  }
  return EFFECT_WEIGHTS[0][0];
};

// The image last revealed: it is shown as is when this mounts again around it (options changed, then back)
let lastRevealed = null;
/** Call when a generation starts: its banner is revealed even when it is the same image as the last one. */
export const forgetRevealed = () => {
  lastRevealed = null;
};

// Plays a reveal effect over a generated banner once its image has loaded.
// Callers key this by the image URL, so each new banner mounts it again and starts a new reveal.
const BannerReveal = ({ children }) => {
  const { src } = children.props;
  const [phase, setPhase] = useState(() => (src === lastRevealed ? 'done' : 'waiting'));
  const [effect, setEffect] = useState(null);
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);

  // onLoad, onError and the mount check below can all fire for the same image; the flag on the element keeps one.
  // A failed image also reports `complete`, so an empty one is shown as is rather than animated.
  const start = (img, shown) => {
    if (img.dataset.revealStarted) return;
    img.dataset.revealStarted = 'true';
    const seen = shown === lastRevealed;
    lastRevealed = shown;
    if (seen || !img.naturalWidth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done');
      return;
    }
    setEffect(pickEffect());
    setPhase('playing');
  };
  const finish = () => setPhase('done');

  // A data URL can already be decoded when this runs, and then its load event came before React listened
  useEffect(() => {
    const img = wrapperRef.current?.querySelector('img');
    if (img?.complete) start(img, src);
  }, [src]);

  useEffect(() => {
    const run = CANVAS_EFFECTS[effect];
    if (phase !== 'playing' || !run) return;
    return run(canvasRef.current, wrapperRef.current.querySelector('img'), finish);
  }, [phase, effect]);

  return (
    <div ref={wrapperRef} className={`banner-reveal is-${phase}${effect ? ` effect-${effect}` : ''}`}>
      {cloneElement(children, {
        onLoad: (e) => start(e.currentTarget, src),
        onError: (e) => start(e.currentTarget, src),
        onAnimationEnd: finish,
      })}
      {phase === 'playing' && CANVAS_EFFECTS[effect] && <canvas ref={canvasRef} className='banner-reveal-canvas' />}
    </div>
  );
};

export default BannerReveal;
