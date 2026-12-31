'use client';

import { useEffect, useRef } from 'react';
import { hash, REDUCED_MOTION, sizeCanvas } from '@/components/app/dotCanvas';
import { Button } from '@/components/ui/button';

const STEP = 7;
const MAX_RADIUS = 2.3;
const LABEL_GAP = 10;
const CORNER = 10;
const POINTER_REACH = 44;
const WAVE_SECONDS = 1.2;

const between = (value) => Math.max(0, Math.min(1, value));
const bump = (distance, width) => Math.exp(-((distance / width) ** 2));

const outsideCorner = (x, y, width, height) => {
  const dx = Math.max(CORNER - x, x - width + CORNER);
  const dy = Math.max(CORNER - y, y - height + CORNER);
  return dx > 0 && dy > 0 && Math.hypot(dx, dy) > CORNER - 2.5;
};

// The same grid on both sides, thinned out at random toward the label and never behind it
function makeDots(width, height, label) {
  const columns = Math.floor((width - STEP) / STEP);
  const rows = Math.floor((height - STEP) / STEP);
  const left = (width - columns * STEP) / 2;
  const top = (height - rows * STEP) / 2;
  const labelLeft = label.offsetLeft - LABEL_GAP;
  const labelRight = label.offsetLeft + label.offsetWidth + LABEL_GAP;
  const dots = [];
  for (let i = 0; i <= columns; i++)
    for (let j = 0; j <= rows; j++) {
      const x = left + i * STEP;
      const y = top + j * STEP;
      const onLabel = x > labelLeft && x < labelRight && Math.abs(y - height / 2) < label.offsetHeight / 2;
      if (onLabel || outsideCorner(x, y, width, height)) continue;
      dots.push({ x, y, edge: Math.min(x, width - x) / labelLeft, chance: hash(i + 1, j + 1) });
    }
  return dots;
}

/**
 * The main action of the generator pages, with the dots of the page margins on both sides of its label. They come closer
 * to it once there is something to generate (`ready`) and again under the mouse, and a wave crosses them each time
 * `input` changes. While `busy`, waves keep crossing the button. It submits its form, or calls `onClick`.
 */
export default function GenerateButton({
  ready = true,
  input,
  busy = false,
  onClick,
  className = 'h-15 w-full text-xl sm:w-72 md:w-80',
}) {
  const canvasRef = useRef(null);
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
    let width = 0;
    let height = 0;
    let hover = 0;
    let filled = null;
    let raf = 0;

    const sizeOf = ({ x, y, edge, chance }, now) => {
      if (state.busy && !reduced.matches) return between(Math.sin(x / 22 - now * 5 + chance * 1.2) * 0.9);
      const near = between(1 - edge / (0.9 + 0.2 * filled + 0.45 * hover));
      let size = near ** 0.9 * between((near ** 0.6 - chance) * 6);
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
      const filledTarget = state.ready ? 1 : 0;
      const towards = (value, target, speed) =>
        reduced.matches || Math.abs(target - value) < 0.01 ? target : value + (target - value) * speed;
      hover = towards(hover, hoverTarget, 0.14);
      filled = filled === null ? filledTarget : towards(filled, filledTarget, 0.1);
      state.pulses = state.pulses.filter((start) => now - start < WAVE_SECONDS);
      if (state.ripple && now - state.ripple.start > WAVE_SECONDS) state.ripple = null;

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = getComputedStyle(button).color;
      for (const dot of dots) {
        const radius = MAX_RADIUS * sizeOf(dot, now);
        if (radius < 0.3) continue;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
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
      dots = makeDots(width, height, label);
      redraw();
    });
    observer.observe(button);
    observer.observe(label);
    return () => {
      observer.disconnect();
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
      className={`relative overflow-hidden rounded-[10px] font-brand font-normal hover:bg-primary aria-disabled:cursor-default ${className}`}
    >
      <canvas ref={canvasRef} aria-hidden='true' className='pointer-events-none absolute top-0 left-0' />
      {/* Both labels take the same space: the dots don't move while busy */}
      <span ref={labelRef} className='relative grid text-center *:col-start-1 *:row-start-1'>
        <span className={busy ? 'invisible' : ''}>Generate banner</span>
        <span className={busy ? '' : 'invisible'}>Generating…</span>
      </span>
    </Button>
  );
}
