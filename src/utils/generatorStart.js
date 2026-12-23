import { getLastOwnBanner } from '@/utils/account/accountData';
import { getProfile } from '@/utils/account/profile';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { DEFAULT_SETUP, readSetup } from '@/utils/bannerSetup';

/** What a link to the generator asks for. Null for a plain visit or an unknown value. */
async function setupFromLink({ edit }, user, profile) {
  if (edit === 'latest' && profile) {
    const banner = await getLastOwnBanner(user.id, profile.thUserId);
    if (banner) return readSetup(banner.thb_options);
  }
  return null;
}

/**
 * How the personal generator opens: with the account's username and saved setup when signed in, and with what the link
 * asks for. `savedSetup` is null when the account has none, undefined when it could not be read.
 */
export async function getGeneratorStart(searchParams) {
  const user = await getCurrentUser();
  const profile = user && (await getProfile(user.id));
  const base = profile?.setup ?? DEFAULT_SETUP;
  const asked = await setupFromLink(searchParams, user, profile);
  return {
    signedIn: Boolean(user),
    username: profile?.username ?? '',
    savedSetup: profile?.setup,
    setup: asked ?? base,
    customizing: Boolean(asked),
  };
}
