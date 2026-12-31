'use client';

import { useEffect, useRef } from 'react';
import { REDUCED_MOTION, sizeCanvas } from '@/components/app/dotCanvas';
import { Button } from '@/components/ui/button';

const STEP = 5;
const MOUNTAIN_WIDTH = 132;
const MOUNTAIN_HEIGHT = 46;
const LABEL_GAP = 14;
const CORNER = 10;
const POINTER_REACH = 46;
const PULSE_SECONDS = 1.2;

// The ridge of the logo, both axes from 0 to 1
const RIDGE = [
  [0, 0],
  [0.226, 0.501],
  [0.318, 0.379],
  [0.397, 0.586],
  [0.451, 0.586],
  [0.539, 1],
  [0.708, 0.484],
  [0.786, 0.647],
  [1, 0],
];

function ridgeAt(u) {
  const end = RIDGE.findIndex(([x]) => x >= u);
  if (end < 1) return 0;
  const [[x0, y0], [x1, y1]] = [RIDGE[end - 1], RIDGE[end]];
  return y0 + ((y1 - y0) * (u - x0)) / (x1 - x0);
}

const between = (value) => Math.max(0, Math.min(1, value));
const bump = (distance, width) => Math.exp(-((distance / width) ** 2));

const outsideCorner = (x, y, width, height) =>
  x > width - CORNER && y > height - CORNER && Math.hypot(x - width + CORNER, y - height + CORNER) > CORNER - 2.5;

function makeDots(width, height, labelEnd) {
  const mountain = Math.min(MOUNTAIN_WIDTH, width - labelEnd - LABEL_GAP);
  const left = width - mountain - 1;
  const dots = [];
  for (let x = width - STEP * 0.6; x > left; x -= STEP)
    for (let y = height - STEP * 0.6; y > 0; y -= STEP) {
      const u = (x - left) / mountain;
      const below = y - (height - 3 - ridgeAt(u) * MOUNTAIN_HEIGHT);
      if (below < -1 || outsideCorner(x, y, width, height)) continue;
      const crest = below < STEP;
      // The faces under a downhill stretch are in the shade. They lean left on their way down, as in the logo
      const lean = u + (below / mountain) * 0.42;
      const shaded = ridgeAt(lean + 0.012) < ridgeAt(lean - 0.012);
      const depth = 1 - (height - y) / MOUNTAIN_HEIGHT;
      dots.push({
        x,
        y,
        u,
        crest,
        rest: crest ? 0.8 : shaded ? 0.3 : 0.04,
        full: crest ? 1 : shaded ? 0.78 - 0.25 * depth : 0.26 - 0.12 * depth,
      });
    }
  return dots;
}

/**
 * The main action of the generator pages: the mountains of the logo, in the dots of the page margins. They fill up once
 * there is something to generate (`ready`), a wave crosses them each time `input` changes, and they swell under the
 * mouse. While `busy`, a light runs along the ridge.
 */
export default function GenerateButton({ ready, input, busy = false }) {
  const canvasRef = useRef(null);
  const labelRef = useRef(null);
  const mountains = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = canvas.parentElement;
    const label = labelRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia(REDUCED_MOTION);
    const state = { ready: false, busy: false, pointer: null, pulses: [], ripple: null };
    let dots = [];
    let width = 0;
    let height = 0;
    let hover = 0;
    let filled = null;
    let raf = 0;

    const strengthOf = (dot, now) => {
      if (state.busy && !reduced.matches) {
        const light = bump(dot.u - (((now * 0.8) % 1.5) - 0.25), 0.17);
        return dot.crest ? 0.5 + light * 0.5 : Math.min(1, dot.full * 0.55 + light * 0.75);
      }
      let strength = dot.rest + (dot.full - dot.rest) * between(filled + hover * 0.6);
      for (const start of state.pulses)
        strength = Math.max(strength, bump(dot.x - (now - start) * 420, 26) * (dot.crest ? 0.8 : 0.55));
      if (state.ripple) {
        const travelled = (now - state.ripple.start) * 520;
        strength = Math.max(strength, bump(Math.hypot(dot.x - state.ripple.x, dot.y - state.ripple.y) - travelled, 24));
      }
      if (state.pointer) {
        const distance = Math.hypot(dot.x - state.pointer.x, dot.y - state.pointer.y);
        strength = Math.max(strength, hover * (1 - distance / POINTER_REACH));
      }
      return strength;
    };

    const draw = (ms) => {
      const now = ms / 1000;
      const hoverTarget = button.matches(':hover, :focus-visible') ? 1 : 0;
      const filledTarget = state.ready ? 1 : 0;
      const towards = (value, target, speed) =>
        reduced.matches || Math.abs(target - value) < 0.01 ? target : value + (target - value) * speed;
      hover = towards(hover, hoverTarget, 0.14);
      filled = filled === null ? filledTarget : towards(filled, filledTarget, 0.1);
      state.pulses = state.pulses.filter((start) => now - start < PULSE_SECONDS);
      if (state.ripple && now - state.ripple.start > PULSE_SECONDS) state.ripple = null;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(button).color;
      for (const dot of dots) {
        const strength = strengthOf(dot, now);
        if (strength < 0.08) continue;
        ctx.globalAlpha = 0.35 + 0.65 * strength;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 0.4 + 1.75 * strength, 0, Math.PI * 2);
        ctx.fill();
      }
      // Nothing runs at rest
      const moving =
        hover !== hoverTarget ||
        filled !== filledTarget ||
        state.pulses.length > 0 ||
        state.ripple ||
        (state.busy && !reduced.matches);
      raf = moving ? requestAnimationFrame(draw) : 0;
    };
    const redraw = () => {
      raf ||= requestAnimationFrame(draw);
    };
    const wave = (change) => {
      if (!reduced.matches) change(performance.now() / 1000);
      redraw();
    };
    mountains.current = {
      update(changes) {
        Object.assign(state, changes);
        redraw();
      },
      pulse: () => wave((start) => state.pulses.push(start)),
      ripple: (x, y) =>
        wave((start) => {
          state.ripple = { x, y, start };
        }),
    };

    const observer = new ResizeObserver(() => {
      width = button.clientWidth;
      height = button.clientHeight;
      sizeCanvas(canvas, width, height);
      dots = makeDots(width, height, label.offsetLeft + label.offsetWidth);
      redraw();
    });
    observer.observe(button);
    observer.observe(label);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => mountains.current.update({ ready, busy }), [ready, busy]);

  const lastInput = useRef(input);
  useEffect(() => {
    if (lastInput.current === input) return;
    lastInput.current = input;
    mountains.current.pulse();
  }, [input]);

  const place = ({ clientX, clientY, currentTarget }) => {
    const box = currentTarget.getBoundingClientRect();
    return { x: clientX - box.left, y: clientY - box.top };
  };
  const redraw = () => mountains.current?.update({});
  return (
    <Button
      type='submit'
      // Keeps the focus in the field: leaving it adds a line above, which would move the button from under the click
      onMouseDown={(e) => e.preventDefault()}
      onPointerEnter={redraw}
      onPointerMove={(e) => e.pointerType === 'mouse' && mountains.current?.update({ pointer: place(e) })}
      onPointerLeave={redraw}
      onFocus={redraw}
      onBlur={redraw}
      onClick={(e) => {
        const { x, y } = place(e);
        // `detail` is 0 for the keyboard, which has no position
        if (!busy) mountains.current?.ripple(...(e.detail ? [x, y] : [0, e.currentTarget.clientHeight / 2]));
      }}
      aria-disabled={busy}
      className='relative h-15 w-full justify-start overflow-hidden rounded-[10px] px-5 font-brand text-xl font-normal hover:bg-primary aria-disabled:cursor-default sm:w-72 md:w-80'
    >
      <canvas ref={canvasRef} aria-hidden='true' className='pointer-events-none absolute top-0 left-0' />
      {/* Both labels take the same space: the mountains don't change size while busy */}
      <span ref={labelRef} className='relative grid text-left *:col-start-1 *:row-start-1'>
        <span className={busy ? 'invisible' : ''}>Generate banner</span>
        <span className={busy ? '' : 'invisible'}>Generating…</span>
      </span>
    </Button>
  );
}
