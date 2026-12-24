import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';

export default function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is only known in the browser: render no icon on the server, so hydration matches
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const dark = mounted && resolvedTheme === 'dark';
  return { mounted, dark, toggle: () => setTheme(dark ? 'light' : 'dark') };
}
