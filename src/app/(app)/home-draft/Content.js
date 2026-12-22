'use client';

import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function PageHeader({ brandFont, eyebrow, title, intro, children }) {
  return (
    <header className='max-w-3xl'>
      {eyebrow && <p className='text-sm font-medium text-brand'>{eyebrow}</p>}
      <h1 className={`${brandFont} mt-2 text-4xl text-balance sm:text-5xl`}>{title}</h1>
      {intro && <p className='mt-4 text-lg text-muted-foreground'>{intro}</p>}
      {children}
    </header>
  );
}

// Long pages: a sticky table of contents on wide screens that follows the reading position
export function DocLayout({ sections, children }) {
  const [active, setActive] = useState(sections[0]?.[0]);
  const [tocOpen, setTocOpen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
        // Back above the first section: the label must not keep the last one read
        else if (document.getElementById(sections[0][0])?.getBoundingClientRect().top > 80) setActive(sections[0][0]);
      },
      { rootMargin: '-80px 0px -60% 0px' }
    );
    sections.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  // Any link to a section (table of contents, quick-start cards) briefly lights up the section it lands on
  useEffect(() => {
    const ids = new Set(sections.map(([id]) => id));
    const flash = (id) => {
      const el = document.getElementById(id);
      setActive(id);
      el.classList.remove('section-flash');
      void el.offsetWidth;
      el.classList.add('section-flash');
      clearTimeout(el.flashTimer);
      el.flashTimer = setTimeout(() => el.classList.remove('section-flash'), 3000);
    };
    const onClick = (e) => {
      const id = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1);
      if (!ids.has(id)) return;
      setTocOpen(false);
      flash(id);
    };
    // Arriving from another page (e.g. "Make it public" under the generator field) lights up the target too
    const fromLink = location.hash.slice(1);
    const timer = ids.has(fromLink) ? setTimeout(() => flash(fromLink), 300) : null;
    document.addEventListener('click', onClick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', onClick);
    };
  }, [sections]);

  const activeLabel = sections.find(([id]) => id === active)?.[1];
  return (
    <>
      {/* Phones and tablets: the table of contents folds into a bar that sticks under the header */}
      <nav
        aria-label='On this page (compact)'
        className='sticky top-16 z-30 -mx-4 mt-8 border-b bg-background/90 px-4 backdrop-blur lg:hidden'
      >
        <button
          type='button'
          onClick={() => setTocOpen(!tocOpen)}
          aria-expanded={tocOpen}
          className='flex min-h-11 w-full items-center gap-2 py-3 text-left text-sm'
        >
          <span className='shrink-0 text-muted-foreground'>On this page</span>
          <span className='truncate font-medium'>{activeLabel}</span>
          <ChevronDown className={`ml-auto size-4 shrink-0 transition ${tocOpen ? 'rotate-180' : ''}`} />
        </button>
        {tocOpen && (
          <ul className='max-h-[60svh] overflow-y-auto overscroll-contain border-l pb-3 text-sm'>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`-ml-px block border-l-2 py-3 pl-3 ${
                    active === id ? 'border-brand font-medium' : 'border-transparent text-muted-foreground'
                  }`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </nav>
      <div className='mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[220px_minmax(0,1fr)]'>
        <nav aria-label='On this page' className='hidden lg:block'>
          <div className='sticky top-24'>
            <p className='mb-3 text-xs tracking-widest text-muted-foreground uppercase'>On this page</p>
            <ul className='space-y-1 border-l text-sm'>
              {sections.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className={`-ml-px block border-l-2 py-1 pl-3 ${
                      active === id
                        ? 'border-brand font-medium text-foreground'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className='prose-thb max-w-3xl'>{children}</div>
      </div>
    </>
  );
}
