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

// Plays a reveal effect over a generated banner once its image has loaded.
// Callers clear the image URL before each generation, which remounts this and starts a new reveal.
const BannerReveal = ({ children }) => {
  const [phase, setPhase] = useState('waiting');
  const [effect, setEffect] = useState(null);
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);

  // onLoad, onError and the mount check below can all fire for the same image; the flag on the element keeps one.
  // A failed image also reports `complete`, so an empty one is shown as is rather than animated.
  const start = (img) => {
    if (img.dataset.revealStarted) return;
    img.dataset.revealStarted = 'true';
    if (!img.naturalWidth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
    if (img?.complete) start(img);
  }, []);

  useEffect(() => {
    const run = CANVAS_EFFECTS[effect];
    if (phase !== 'playing' || !run) return;
    return run(canvasRef.current, wrapperRef.current.querySelector('img'), finish);
  }, [phase, effect]);

  return (
    <div ref={wrapperRef} className={`banner-reveal is-${phase}${effect ? ` effect-${effect}` : ''}`}>
      {cloneElement(children, {
        onLoad: (e) => start(e.currentTarget),
        onError: (e) => start(e.currentTarget),
        onAnimationEnd: finish,
      })}
      {phase === 'playing' && CANVAS_EFFECTS[effect] && <canvas ref={canvasRef} className='banner-reveal-canvas' />}
    </div>
  );
};

export default BannerReveal;
