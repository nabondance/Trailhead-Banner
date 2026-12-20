'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Fake session for the 2.0 mockup. Mirrors the planned `profiles` / `favorites` tables;
// persisted in localStorage so the state survives navigation between mock pages.
const STORAGE_KEY = 'thb-mock-session';

const signedOut = {
  signedIn: false,
  onboarded: false,
  name: 'Nathan Abondance',
  avatar: 'https://github.com/nabondance.png',
  email: 'nathan@example.com',
  providers: [], // 'github' | 'google'
  hasStarred: false,
  trailheadUsername: '',
  emailNotifications: false,
  favorites: [],
  savedConfig: null, // { name, savedAt, options }
  bannersGenerated: 0,
  lastGeneratedAt: null,
};

const AuthContext = createContext(null);

export function MockAuthProvider({ children }) {
  const [session, setSession] = useState(signedOut);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
      if (stored) setSession({ ...signedOut, ...stored });
    } catch {
      // ignore a corrupt mock session
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }, [session, ready]);

  const update = useCallback((patch) => setSession((s) => ({ ...s, ...patch })), []);

  const signIn = useCallback(
    (provider) =>
      setSession((s) => ({
        ...s,
        signedIn: true,
        providers: s.providers.includes(provider) ? s.providers : [...s.providers, provider],
        bannersGenerated: s.bannersGenerated || 14,
        lastGeneratedAt: s.lastGeneratedAt || '2026-09-28',
      })),
    []
  );
  const signOut = useCallback(() => setSession((s) => ({ ...s, signedIn: false })), []);
  const deleteAccount = useCallback(() => setSession(signedOut), []);
  const toggleFavorite = useCallback(
    (src) =>
      setSession((s) => ({
        ...s,
        favorites: s.favorites.includes(src) ? s.favorites.filter((f) => f !== src) : [...s.favorites, src],
      })),
    []
  );

  const value = useMemo(
    () => ({ session, ready, update, signIn, signOut, deleteAccount, toggleFavorite }),
    [session, ready, update, signIn, signOut, deleteAccount, toggleFavorite]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useMockAuth = () => useContext(AuthContext);
