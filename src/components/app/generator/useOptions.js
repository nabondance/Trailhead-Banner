import { useCallback, useState } from 'react';

/** Form options: `set` merges a partial (or a function of the current options returning one) and never changes. */
export default function useOptions(defaults) {
  const [options, setOptions] = useState(defaults);
  const set = useCallback(
    (patch) => setOptions((previous) => ({ ...previous, ...(typeof patch === 'function' ? patch(previous) : patch) })),
    []
  );
  return [options, set];
}
