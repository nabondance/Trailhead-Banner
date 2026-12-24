import { useEffect } from 'react';

const STICKY_TOP = 80;

const isPast = (page) => page.getBoundingClientRect().top < STICKY_TOP;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Opening the options makes the banner stick: scrolled past its top, it would cover the first ones. */
export function scrollBackToBanner(page) {
  if (isPast(page)) page.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' });
}

/**
 * Shows `element` at the bottom of the screen, clear of the banner that sticks at the top. Two frames later: when the card
 * just got shorter, useSteadyScroll first puts the page back where it was, which would cancel this.
 */
export const scrollBelowBanner = (element) =>
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      element.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'end' })
    )
  );

/**
 * Brings the banner to the top of the screen when a generation starts: always on phones, elsewhere when the page is
 * scrolled past it, since the options that fold under it make the page shorter.
 */
export function useScrollToBanner(ref, drawing) {
  useEffect(() => {
    if (!drawing) return;
    const phone = window.matchMedia('(max-width: 639px)').matches;
    const scrolledPast = isPast(ref.current);
    if (phone) document.activeElement?.blur();
    else if (!scrolledPast) return;
    const still = scrolledPast || reducedMotion();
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

/**
 * Marks the sticky `banner` with `data-stuck` once the content of `page` slides under it, and `data-covering` while some
 * of that content is still to come below it.
 */
export function useCovering(page, banner, active) {
  useEffect(() => {
    const card = banner.current;
    if (!active || !card) return;
    const update = () => {
      const { top, bottom } = card.getBoundingClientRect();
      const slid = top - page.current.getBoundingClientRect().top;
      const left = card.parentElement.getBoundingClientRect().bottom - bottom;
      card.toggleAttribute('data-stuck', slid > 8);
      card.toggleAttribute('data-covering', slid > 8 && left > 16);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    // Another tab or option changes how much is left below without a scroll
    const observer = new ResizeObserver(update);
    observer.observe(card.parentElement);
    return () => {
      window.removeEventListener('scroll', update);
      observer.disconnect();
      card.removeAttribute('data-stuck');
      card.removeAttribute('data-covering');
    };
  }, [page, banner, active]);
}
