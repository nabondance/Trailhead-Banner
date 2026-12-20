'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { MOCK_USER } from './mock-data';

// Fake auth for the mockup: a flag in localStorage stands in for the Supabase session.
const STORAGE_KEY = 'thb-mock-auth';
const FAVORITES_KEY = 'thb-mock-favorites';
const DEFAULT_FAVORITES = [
  '/assets/background-library/NYC_dreamforce_1.png',
  '/assets/background-library/highland-waterfalls.png',
  '/assets/background-library/golden-sun.png',
];

const MockAuthContext = createContext(null);

export function MockAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [favorites, setFavorites] = useState(DEFAULT_FAVORITES);

  useEffect(() => {
    // ?auth=1 signs in directly, so a demo state can be opened from a link
    const params = new URLSearchParams(window.location.search);
    if (params.get('auth') === '1') localStorage.setItem(STORAGE_KEY, '1');
    if (localStorage.getItem(STORAGE_KEY) === '1') setUser(MOCK_USER);
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) setFavorites(JSON.parse(stored));
    setReady(true);
  }, []);

  const signIn = () => {
    localStorage.setItem(STORAGE_KEY, '1');
    setUser(MOCK_USER);
  };

  const signOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const toggleFavorite = (src) => {
    setFavorites((current) => {
      const next = current.includes(src) ? current.filter((s) => s !== src) : [...current, src];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <MockAuthContext.Provider value={{ user, ready, signIn, signOut, favorites, toggleFavorite }}>
      {children}
    </MockAuthContext.Provider>
  );
}

export const useMockAuth = () => useContext(MockAuthContext);
