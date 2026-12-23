import { useEffect } from 'react';

const STICKY_TOP = 80;

/**
 * Brings the banner to the top of the screen when a generation starts: always on phones, elsewhere when the page is
 * scrolled past it, since the options that fold under it make the page shorter.
 */
export function useScrollToBanner(ref, drawing) {
  useEffect(() => {
    if (!drawing) return;
    const phone = window.matchMedia('(max-width: 639px)').matches;
    const scrolledPast = ref.current.getBoundingClientRect().top < STICKY_TOP;
    if (phone) document.activeElement?.blur();
    else if (!scrolledPast) return;
    const still = scrolledPast || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'start' });
  }, [ref, drawing]);
}

/**
 * Lets `card` get shorter near the bottom of the page without the browser pulling the scroll back: `page` gets just
 * the missing height as bottom padding, and gives it back when the visitor scrolls up.
 */
export function useSteadyScroll(page, card, active) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const { style } = page.current;
    let top = window.scrollY;
    let reserve = 0;
    const setReserve = (height) => {
      reserve = height;
      style.paddingBottom = height ? `${height}px` : '';
    };
    const missing = () => Math.max(0, Math.ceil(top + root.clientHeight - (root.scrollHeight - reserve)));

    const onScroll = () => {
      top = window.scrollY;
      if (reserve) setReserve(Math.min(reserve, missing()));
    };
    // Runs before the paint, and before the scroll event of a page that got shorter: `top` is still the old position
    const observer = new ResizeObserver(() => {
      const before = top;
      setReserve(missing());
      if (window.scrollY !== before) window.scrollTo({ top: before, behavior: 'instant' });
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    observer.observe(card.current);
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
      setReserve(0);
    };
  }, [page, card, active]);
}
