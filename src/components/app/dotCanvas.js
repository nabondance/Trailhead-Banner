export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

// Stable per-dot randomness between 0 and 1
export const hash = (x, y) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export function sizeCanvas(canvas, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
}
