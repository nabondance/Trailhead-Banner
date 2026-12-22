// Deterministic, so the server and the browser render the same snow; rounded, because long decimals serialize
// differently on each side
const FLAKES = Array.from({ length: 48 }, (_, i) => {
  const r = (n, k) => Math.round(((((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1) * k);
  return {
    left: `${r(1, 100)}%`,
    width: 2 + r(2, 4),
    height: 2 + r(2, 4),
    opacity: (35 + r(6, 55)) / 100,
    animationDelay: `${-r(3, 14)}s`,
    animationDuration: `${9 + r(4, 9)}s`,
    '--drift': `${r(5, 40) - 20}px`,
  };
});

// Sticky, so the snow keeps filling the screen on a page taller than it
function Snow() {
  return (
    <div aria-hidden='true' className='pointer-events-none absolute inset-0'>
      <div className='sticky top-16 h-[calc(100svh-4rem)] overflow-hidden'>
        {FLAKES.map((style, i) => (
          <span key={i} className='snowflake absolute -top-4 rounded-full' style={style} />
        ))}
      </div>
    </div>
  );
}

/** The Rewind pages' winter sky and column. -mb-16 cancels the shell's bottom padding, so the sky meets the footer. */
export default function RewindFrame({ className = 'pt-8', children }) {
  return (
    <div className='rewind-season relative -mb-16 min-h-[calc(100svh-4rem)] overflow-x-clip pb-24'>
      <Snow />
      <main className={`relative mx-auto w-full max-w-5xl px-4 sm:pt-20 ${className}`}>{children}</main>
    </div>
  );
}
