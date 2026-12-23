import { useEffect } from 'react';

// Supabase renews a session in its last 90 seconds, not before
const EARLY_MS = 60 * 1000;
const RETRY_MS = 60 * 1000;

/**
 * Renews the session if it is about to expire or just did: the banner API reads it but never renews it, so a page left
 * open would make banners that are not linked to the account.
 */
export async function renewSession() {
  const response = await fetch('/api/account/me').catch(() => null);
  if (!response?.ok) return { ended: response?.status === 401 };
  const { sessionExpiresAt } = await response.json();
  return { ended: false, expiresAt: sessionExpiresAt * 1000 };
}

/** Keeps the session of a signed-in visitor valid while the page is open, away from the generation itself. */
export function useLiveSession(signedIn) {
  useEffect(() => {
    if (!signedIn) return;
    let timer;
    let left = false;
    const renew = async () => {
      const { ended, expiresAt } = await renewSession();
      if (left || ended) return;
      timer = setTimeout(renew, Math.max(RETRY_MS, (expiresAt ?? 0) - Date.now() - EARLY_MS));
    };
    renew();
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [signedIn]);
}
