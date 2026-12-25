import { useTheme } from 'next-themes';
import { useIsClient } from '@/utils/useIsClient';

export default function useThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is only known in the browser: render no icon on the server, so hydration matches
  const mounted = useIsClient();
  const dark = mounted && resolvedTheme === 'dark';
  return { mounted, dark, toggle: () => setTheme(dark ? 'light' : 'dark') };
}
