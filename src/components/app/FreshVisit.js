'use client';

import { Fragment, useLayoutEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Next keeps a page that is left, state included, and shows it again on the next visit. Under this, it starts over each
 * time: a form opens with the account's current setup, and nothing generated for an earlier visit comes back.
 */
export default function FreshVisit({ children }) {
  // Changes when a link opens the page again; `left` covers Back and Forward
  const { bfcacheId } = useRouter();
  const [left, setLeft] = useState(0);
  useLayoutEffect(() => () => setLeft((n) => n + 1), []);
  return <Fragment key={`${bfcacheId} ${left}`}>{children}</Fragment>;
}
