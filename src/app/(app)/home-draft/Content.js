'use client';

import { useEffect, useState } from 'react';

export function PageHeader({ brandFont, eyebrow, title, intro, children }) {
  return (
    <header className='max-w-3xl'>
      {eyebrow && <p className='text-sm font-medium text-brand'>{eyebrow}</p>}
      <h1 className={`${brandFont} mt-2 text-4xl sm:text-5xl`}>{title}</h1>
      {intro && <p className='mt-4 text-lg text-muted-foreground'>{intro}</p>}
      {children}
    </header>
  );
}

// Long pages: a sticky table of contents on wide screens that follows the reading position
export function DocLayout({ sections, children }) {
  const [active, setActive] = useState(sections[0]?.[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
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
    const onClick = (e) => {
      const id = e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1);
      if (!ids.has(id)) return;
      const el = document.getElementById(id);
      setActive(id);
      el.classList.remove('section-flash');
      void el.offsetWidth;
      el.classList.add('section-flash');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [sections]);

  return (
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
  );
}
