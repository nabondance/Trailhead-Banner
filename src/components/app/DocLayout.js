'use client';

import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const MARKER_MS = 2600;

function markSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.classList.remove('section-marked');
  // Restarts the animation when the same section is linked twice in a row
  void target.offsetWidth;
  target.classList.add('section-marked');
  setTimeout(() => target.classList.remove('section-marked'), MARKER_MS);
}

function useActiveSection(sections) {
  const [active, setActive] = useState(sections[0].id);
  useEffect(() => {
    const targets = sections.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
        // Back above the first section: the label must not keep the last one read
        else if (targets[0].getBoundingClientRect().top > 80) setActive(sections[0].id);
      },
      { rootMargin: '-80px 0px -60% 0px' }
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [sections]);
  return [active, setActive];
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
  const [active, setActive] = useActiveSection(sections);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const ids = new Set(sections.map(({ id }) => id));
    const goTo = (id) => {
      setActive(id);
      markSection(id);
    };
    // Any link to a section, not only the table of contents
    const onClick = (event) => {
      const id = event.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1);
      if (!ids.has(id)) return;
      setOpen(false);
      goTo(id);
    };
    // Arriving from another page, once the browser has scrolled to the section
    const linked = location.hash.slice(1);
    const timer = ids.has(linked) ? setTimeout(() => goTo(linked), 300) : null;
    document.addEventListener('click', onClick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', onClick);
    };
  }, [sections, setActive]);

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
