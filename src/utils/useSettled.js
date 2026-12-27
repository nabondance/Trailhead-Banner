import { useEffect, useState } from 'react';

/**
 * What a promise sent by the server resolved to, undefined until then. For account data that a prerendered page shows
 * a moment later without a Suspense fallback.
 */
export function useSettled(promise) {
  const [value, setValue] = useState();
  useEffect(() => {
    if (!promise) return;
    let stale = false;
    promise.then((settled) => {
      if (!stale) setValue(settled);
    });
    return () => {
      stale = true;
    };
  }, [promise]);
  return value;
}
