import { useEffect, useState } from 'react';
import { afterPageLoad } from '@/utils/afterPageLoad';

/** False until the page and its first images are loaded, or until the visitor scrolls: for what is further down. */
export default function usePageLoaded() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const show = () => setLoaded(true);
    const cancel = afterPageLoad(show);
    window.addEventListener('scroll', show, { once: true, passive: true });
    return () => {
      cancel();
      window.removeEventListener('scroll', show);
    };
  }, []);
  return loaded;
}
