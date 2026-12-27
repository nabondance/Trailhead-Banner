'use client';

import { useRef, useState } from 'react';

async function save(background, favorite) {
  try {
    const response = await fetch('/api/account/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ background, favorite }),
    });
    const { favorites, message, error } = await response.json();
    return { favorites, problem: response.ok ? '' : (message ?? error) };
  } catch {
    return { problem: 'Could not save your favorites. Check your connection and try again.' };
  }
}

/**
 * Favorite backgrounds: a heart changes at once, then the list settles on what the server saved. `initial` may come later.
 */
export default function useFavorites(initial) {
  // null until a heart changes
  const [changed, setChanged] = useState(null);
  const favorites = changed ?? initial ?? [];
  const [error, setError] = useState('');
  // One request at a time: each one rewrites the saved list, so two at once could lose a heart
  const queue = useRef(Promise.resolve());
  const waiting = useRef(0);
  const saved = useRef(null);

  const setFavorite = (background, favorite) => {
    setError('');
    setChanged((list) => {
      const others = (list ?? favorites).filter((src) => src !== background);
      return favorite ? [background, ...others] : others;
    });
    waiting.current += 1;
    queue.current = queue.current.then(async () => {
      const result = await save(background, favorite);
      if (result.problem) setError(result.problem);
      else saved.current = result.favorites;
      waiting.current -= 1;
      if (waiting.current === 0) setChanged(saved.current);
    });
  };

  return { favorites, setFavorite, error };
}
