'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const MARKER_MS = 2600;
let markerTimer;

function markSection(id) {
  clearTimeout(markerTimer);
  document.querySelectorAll('.section-marked').forEach((el) => el.classList.remove('section-marked'));
  const target = document.getElementById(id);
  // Restarts the animation when the same section is linked twice in a row
  void target.offsetWidth;
  target.classList.add('section-marked');
  markerTimer = setTimeout(() => target.classList.remove('section-marked'), MARKER_MS);
}

/** The section being read, and what to call when a link to a section was followed. */
function useActiveSection(sections) {
  const [active, setActive] = useState(sections[0].id);
  // A linked section stays active until the reader scrolls: near the end of the page it can't reach the top
  const landedAt = useRef(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (landedAt.current !== null && Math.abs(scrollY - landedAt.current) < 4) return;
      landedAt.current = null;
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const read = sections.filter(
        ({ id }) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight * 0.4
      );
      if (scrollY <= 0 || !read.length) setActive(sections[0].id);
      else setActive((atBottom ? sections : read).at(-1).id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  }, [sections]);

  const land = useCallback((id) => {
    landedAt.current = scrollY;
    setActive(id);
    markSection(id);
  }, []);
  return [active, land];
}

function TocLinks({ sections, active, linkClassName }) {
  return sections.map(({ id, label }) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={active === id ? 'location' : undefined}
        className={`-ml-px block border-l-2 pl-3 ${linkClassName} ${
          active === id
            ? 'border-brand font-medium text-foreground'
            : 'border-transparent text-muted-foreground hover:text-foreground'
        }`}
      >
        {label}
      </a>
    </li>
  ));
}

/**
 * Long pages: a table of contents that follows the reading position (a bar under the header below `lg`), next to
 * the text. Every `sections` id is a `<section>` starting with its h2, or a heading, in `children`.
 */
export default function DocLayout({ sections, children }) {
  const [active, land] = useActiveSection(sections);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const landOnHash = () => {
      const id = location.hash.slice(1);
      if (sections.some((section) => section.id === id)) land(id);
    };
    // Any link to a section, not only the table of contents. A new hash also fires hashchange (as do Back and
    // Forward), after the browser has scrolled; the same hash again only fires the click
    const onClick = (event) => {
      const link = event.target.closest?.('a[href*="#"]');
      if (!link || link.pathname !== location.pathname) return;
      setOpen(false);
      if (link.hash === location.hash) requestAnimationFrame(landOnHash);
    };
    // Arriving from another page, once the browser has scrolled to the section
    const timer = setTimeout(landOnHash, 300);
    addEventListener('hashchange', landOnHash);
    document.addEventListener('click', onClick);
    return () => {
      clearTimeout(timer);
      removeEventListener('hashchange', landOnHash);
      document.removeEventListener('click', onClick);
    };
  }, [sections, land]);

  return (
    <>
      <nav
        aria-label='On this page'
        className='sticky top-16 z-30 -mx-4 mt-8 border-b bg-background/90 px-4 backdrop-blur lg:hidden'
      >
        <button
          type='button'
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className='flex min-h-11 w-full items-center gap-2 py-3 text-left text-sm'
        >
          <span className='shrink-0 text-muted-foreground'>On this page</span>
          <span className='truncate font-medium'>{sections.find(({ id }) => id === active)?.label}</span>
          <ChevronDown className={`ml-auto size-4 shrink-0 transition ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <ul className='mb-3 max-h-[60svh] overflow-y-auto overscroll-contain border-l text-sm'>
            <TocLinks sections={sections} active={active} linkClassName='py-3' />
          </ul>
        )}
      </nav>
      <div className='mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 lg:mt-12 lg:grid-cols-[220px_minmax(0,1fr)]'>
        <nav aria-label='On this page' className='hidden lg:block'>
          <div className='sticky top-24'>
            <p className='mb-3 text-xs tracking-widest text-muted-foreground uppercase'>On this page</p>
            <ul className='space-y-1 border-l text-sm'>
              <TocLinks sections={sections} active={active} linkClassName='py-1' />
            </ul>
          </div>
        </nav>
        <div className='prose-thb max-w-3xl'>{children}</div>
      </div>
    </>
  );
}
