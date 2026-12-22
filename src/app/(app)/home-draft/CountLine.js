'use client';

const fmt = (n) => n.toLocaleString('en-US');
const rounded = (n) => (n < 1000 ? `${n}` : `${fmt(Math.floor(n / 1000) * 1000)}+`);

function Digit({ d }) {
  return (
    // Anta has no tabular digits: the column takes the width of the digit it shows
    // clip-path instead of overflow: hidden keeps the digit's baseline, so it lines up with the text around it
    <span className='relative inline-block h-[1.15em] leading-[1.15em] transition-[width] [clip-path:inset(0)]'>
      <span className='invisible'>{d}</span>
      <span
        className='odo-strip absolute inset-x-0 top-0 flex flex-col items-center'
        style={{ transform: `translateY(calc(${d} * -1.15em))` }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </span>
  );
}

// `value` is a number, or a figure already formatted by the server
function Odometer({ value }) {
  const text = typeof value === 'number' ? fmt(value) : value;
  const chars = [...text];
  return (
    <span className='inline-flex align-baseline'>
      <span className='sr-only'>{text}</span>
      <span aria-hidden className='inline-flex'>
        {chars.map((ch, i) =>
          /\d/.test(ch) ? <Digit key={chars.length - i} d={Number(ch)} /> : <span key={chars.length - i}>{ch}</span>
        )}
      </span>
    </span>
  );
}

// The counter of the generator pages: "Already 45,130 banners generated, and counting",
// the number rolling in the logo font
export default function CountLine({
  value,
  offline = false,
  words,
  brandFont,
  large,
  tint = 'text-brand',
  className = '',
}) {
  return (
    <p
      className={`flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground max-sm:block max-sm:text-balance ${className}`}
    >
      Already{' '}
      <span className={`${brandFont} ${large ? 'text-2xl' : 'text-xl'} ${tint}`}>
        {offline ? rounded(value) : <Odometer value={value} />}
      </span>{' '}
      {words}
    </p>
  );
}
