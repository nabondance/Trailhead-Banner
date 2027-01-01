'use client';

import { memo, useEffect, useRef } from 'react';
import { hash, REDUCED_MOTION, sizeCanvas } from '@/components/app/dotCanvas';
import { Button } from '@/components/ui/button';

const STEP = 7;
const MAX_RADIUS = 2.3;
const LABEL_GAP = 10;
const LABEL_RADIUS = 16;
const BREATH_SECONDS = 4.5;
const POINTER_REACH = 44;
const WAVE_SECONDS = 1.2;

const between = (value) => Math.max(0, Math.min(1, value));
const bump = (distance, width) => Math.exp(-((distance / width) ** 2));

// How far the dots go from each side, in px, by width of the button
const REACHES = [
  { from: 0, reach: 54, className: '@min-[310px]:hidden' },
  { from: 310, reach: 72, className: 'hidden @min-[310px]:block @min-[350px]:hidden' },
  { from: 350, reach: 90, className: 'hidden @min-[350px]:block' },
];
const SIDES = ['left', 'right'];

const closenessOf = (ready) => (ready ? 1.1 : 0.9);
const makeDot = (side, column, row) => ({
  column,
  edge: 5 + column * STEP,
  chance: hash(side === 'left' ? column + 1 : -column - 1, row + 1),
});
// Thinned out at random toward the label
const restSize = ({ edge, chance }, reach, closeness) => {
  const near = between(1 - edge / (reach * closeness));
  return near ** 0.9 * between((near ** 0.6 - chance) * 6);
};

// From 0 near the text to 1 away from it. The dots thin out at random around a rounded shape, as they do from the sides
const clearOf = (text, x, y, width, height, chance) => {
  const beyond = Math.max(0, Math.abs(x - width / 2) - text.offsetWidth / 2 + LABEL_GAP);
  const distance = Math.hypot(beyond, (y - height / 2) * 0.6) - LABEL_RADIUS;
  return between((distance - chance * 14) / 5);
};

// The same grid from both sides, never behind the label
function makeDots(width, height, label) {
  const columns = Math.floor((width - STEP) / STEP);
  const rows = Math.floor((height - STEP) / STEP);
  const left = (width - columns * STEP) / 2;
  const top = (height - rows * STEP) / 2;
  const labelLeft = label.offsetLeft - LABEL_GAP;
  const dots = [];
  for (let i = 0; i <= columns; i++)
    for (let j = 0; j <= rows; j++) {
      const x = left + i * STEP;
      const y = top + j * STEP;
      const dot = i <= columns - i ? makeDot('left', i, j) : makeDot('right', columns - i, j);
      const [clear, clearBusy] = [...label.children].map((text) => clearOf(text, x, y, width, height, dot.chance));
      if (clear || clearBusy) dots.push({ ...dot, x, y, clear, clearBusy });
    }
  return { dots, reach: Math.min(REACHES.findLast(({ from }) => width >= from).reach, labelLeft) };
}

// Where `makeDots` starts its grid, for any size of the button. In a transform: `left` and `top` lose the half pixels
const gridStart = (size) => `(${STEP / 2}px + mod(${size}, ${STEP}px) / 2)`;
const gridFrom = (side) =>
  `translate(calc(${side === 'left' ? 1 : -1} * ${gridStart('100cqw')}), calc(${gridStart('100cqh')}))`;

// One path per size of dot, to keep the page light
function restPaths(side, reach, closeness) {
  const paths = {};
  for (let column = 0; column * STEP < reach * closeness; column++)
    for (let row = 0; row < 8; row++) {
      const radius = (MAX_RADIUS * restSize(makeDot(side, column, row), reach, closeness)).toFixed(1);
      const x = side === 'left' ? column * STEP : 1 - column * STEP;
      if (radius >= 0.3) paths[radius] = `${paths[radius] ?? ''}M${x} ${row * STEP}h.01`;
    }
  return Object.entries(paths);
}

// The dots as the canvas first draws them, in the page itself: the button never shows without them while it loads
const FirstDots = memo(function FirstDots({ ready }) {
  return REACHES.map(({ reach, className }) =>
    SIDES.map((side) => (
      <svg
        key={`${reach}-${side}`}
        stroke='currentColor'
        strokeLinecap='round'
        className={`absolute top-0 size-px overflow-visible ${side === 'left' ? 'left-0' : 'right-0'} ${className}`}
        style={{ transform: gridFrom(side) }}
      >
        {restPaths(side, reach, closenessOf(ready)).map(([radius, d]) => (
          <path key={radius} strokeWidth={2 * radius} d={d} />
        ))}
      </svg>
    ))
  );
});

/**
 * The main action of the generator pages, with the dots of the page margins on both sides of its label. They come closer
 * to it once there is something to generate (`ready`) and again under the mouse, and a wave crosses them each time
 * `input` changes. At rest they breathe. While `busy`, waves keep crossing the button. It submits its form, or calls `onClick`.
 */
export default function GenerateButton({
  ready = true,
  input,
  busy = false,
  onClick,
  className = 'h-15 w-full text-xl sm:w-72 md:w-80',
}) {
  const canvasRef = useRef(null);
  const firstDotsRef = useRef(null);
  const labelRef = useRef(null);
  const field = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = canvas.parentElement;
    const label = labelRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia(REDUCED_MOTION);
    const state = { ready: false, busy: false, pointer: null, pulses: [], ripple: null };
    let dots = [];
    let reach = 0;
    let width = 0;
    let height = 0;
    let hover = 0;
    let closeness = null;
    let breath = 0;
    let visible = false;
    let raf = 0;

    const sizeOf = (dot, now) => {
      const { x, y, column, chance } = dot;
      if (state.busy && !reduced.matches) return between(Math.sin(x / 22 - now * 5 + chance * 1.2) * 0.9);
      // Each breath starts at the sides and travels to the label
      const air = breath * Math.sin((now * 2 * Math.PI) / BREATH_SECONDS - column * 0.14);
      let size = restSize(dot, reach, closeness + 0.45 * hover + 0.2 * air) * (1 + 0.18 * air);
      for (const start of state.pulses) size = Math.max(size, bump(x - (now - start) * 420, 24) * 0.7);
      if (state.ripple) {
        const travelled = (now - state.ripple.start) * 420;
        size = Math.max(size, bump(Math.hypot(x - state.ripple.x, y - state.ripple.y) - travelled, 20));
      }
      if (state.pointer) {
        const distance = Math.hypot(x - state.pointer.x, y - state.pointer.y);
        size = Math.max(size, hover * (1 - distance / POINTER_REACH));
      }
      return size;
    };

    const draw = (ms) => {
      const now = ms / 1000;
      const hoverTarget = button.matches(':hover, :focus-visible') ? 1 : 0;
      const closenessTarget = closenessOf(state.ready);
      const towards = (value, target, speed) =>
        reduced.matches || Math.abs(target - value) < 0.01 ? target : value + (target - value) * speed;
      hover = towards(hover, hoverTarget, 0.14);
      closeness = closeness === null ? closenessTarget : towards(closeness, closenessTarget, 0.1);
      breath = reduced.matches ? 0 : towards(breath, 1, 0.03);
      state.pulses = state.pulses.filter((start) => now - start < WAVE_SECONDS);
      if (state.ripple && now - state.ripple.start > WAVE_SECONDS) state.ripple = null;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(button).color;
      for (const dot of dots) {
        const radius = MAX_RADIUS * sizeOf(dot, now) * (state.busy ? dot.clearBusy : dot.clear);
        if (radius < 0.3) continue;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      firstDotsRef.current.hidden = true;
      const settling = hover !== hoverTarget || closeness !== closenessTarget;
      raf = visible && (settling || !reduced.matches) ? requestAnimationFrame(draw) : 0;
    };
    const redraw = () => {
      raf ||= requestAnimationFrame(draw);
    };
    const wave = (change) => {
      if (!reduced.matches) change(performance.now() / 1000);
      redraw();
    };
    field.current = {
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
      ({ dots, reach } = makeDots(width, height, label));
      redraw();
    });
    observer.observe(button);
    observer.observe(label);
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) redraw();
    });
    onScreen.observe(button);
    return () => {
      observer.disconnect();
      onScreen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => field.current.update({ ready, busy }), [ready, busy]);

  const lastInput = useRef(input);
  useEffect(() => {
    if (lastInput.current === input) return;
    lastInput.current = input;
    field.current.pulse();
  }, [input]);

  const place = ({ clientX, clientY, currentTarget }) => {
    const box = currentTarget.getBoundingClientRect();
    return { x: clientX - box.left, y: clientY - box.top };
  };
  const redraw = () => field.current?.update({});
  return (
    <Button
      type={onClick ? 'button' : 'submit'}
      // Keeps the focus in the field: leaving it adds a line above, which would move the button from under the click
      onMouseDown={onClick ? undefined : (e) => e.preventDefault()}
      onPointerEnter={redraw}
      onPointerMove={(e) => e.pointerType === 'mouse' && field.current?.update({ pointer: place(e) })}
      onPointerLeave={redraw}
      onFocus={redraw}
      onBlur={redraw}
      onClick={(e) => {
        const { x, y } = place(e);
        // `detail` is 0 for the keyboard, which has no position
        if (!busy) field.current?.ripple(...(e.detail ? [x, y] : [0, e.currentTarget.clientHeight / 2]));
        onClick?.();
      }}
      aria-disabled={busy}
      className={`relative overflow-hidden font-brand font-normal hover:bg-primary aria-disabled:cursor-default ${className}`}
    >
      <span ref={firstDotsRef} aria-hidden='true' className='pointer-events-none absolute inset-0 @container-size'>
        <FirstDots ready={ready} />
      </span>
      <canvas ref={canvasRef} aria-hidden='true' className='pointer-events-none absolute top-0 left-0' />
      {/* Both labels take the same space: the dots don't move while busy */}
      <span ref={labelRef} className='relative grid justify-items-center *:col-start-1 *:row-start-1'>
        <span className={busy ? 'invisible' : ''}>Generate banner</span>
        <span className={busy ? '' : 'invisible'}>Generating…</span>
      </span>
    </Button>
  );
}
