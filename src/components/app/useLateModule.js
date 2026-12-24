import { useCallback, useEffect, useState } from 'react';
import { afterPageLoad } from '@/utils/afterPageLoad';

/**
 * [module, want]: a module loaded after the page, null until then, for what only a click or a hover shows. Its code
 * doesn't compete with the first images; `want()` asks for it at once. `load` must be declared outside the component.
 */
export default function useLateModule(load) {
  const [loaded, setLoaded] = useState(null);
  const want = useCallback(() => {
    load().then(setLoaded, () => {});
  }, [load]);
  useEffect(() => afterPageLoad(want), [want]);
  return [loaded, want];
}
