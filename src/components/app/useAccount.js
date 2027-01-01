import { useIsClient } from '@/utils/useIsClient';

let asked;
// Once, for the header and the phone's menu
const askAccount = () =>
  (asked ??= fetch('/api/account/me')
    .then((response) => (response.ok ? response.json() : null))
    .then((me) => me && { ...me.display, username: Promise.resolve(me.profile?.trailhead_username ?? null) })
    .catch(() => null));

/** The header's `account` promise. null on a page that can't know the visitor: then asked from the browser. */
export default function useAccount(account) {
  const isClient = useIsClient();
  return account ?? (isClient ? askAccount() : null);
}
