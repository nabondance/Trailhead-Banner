'use client';

import { useCallback, useState } from 'react';
import { defaultOptions } from './data';

export function useBannerOptions(initial = {}) {
  const [options, setOptions] = useState({ ...defaultOptions, ...initial });

  const set = useCallback((key, value) => setOptions((prev) => ({ ...prev, [key]: value })), []);
  const toggle = useCallback((key) => setOptions((prev) => ({ ...prev, [key]: !prev[key] })), []);
  const toggleInList = useCallback(
    (key, id) =>
      setOptions((prev) => ({
        ...prev,
        [key]: prev[key].includes(id) ? prev[key].filter((v) => v !== id) : [...prev[key], id],
      })),
    []
  );
  const reset = useCallback(() => setOptions((prev) => ({ ...defaultOptions, username: prev.username })), []);

  return { options, set, toggle, toggleInList, reset };
}

// Fake generation: resolves after a short delay, never calls the API.
export function useFakeGeneration(delay = 1400) {
  const [status, setStatus] = useState('idle'); // idle | loading | done

  const generate = useCallback(() => {
    setStatus('loading');
    setTimeout(() => setStatus('done'), delay);
  }, [delay]);
  const clear = useCallback(() => setStatus('idle'), []);

  return { status, generate, clear };
}
