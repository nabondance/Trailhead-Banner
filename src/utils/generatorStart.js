import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import examples from '@/data/examples.json';
import { getKeptBackgrounds } from '@/utils/account/keptBackgrounds';
import { getProfile } from '@/utils/account/profile';
import { watermarkPerk } from '@/utils/account/watermarkPerk';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { DEFAULT_SETUP, libraryBackground, readSetup, withKeptBackground } from '@/utils/bannerSetup';

/** What a link to the generator asks for (see `generatorLink` in the gallery). Null for a plain visit or an unknown value. */
function setupFromLink({ bg, procedural, preset }, base) {
  const backgroundLibraryUrl = libraryBackground(bg);
  if (backgroundLibraryUrl) return { ...base, backgroundKind: 'library', backgroundLibraryUrl };
  if (PROCEDURAL_STYLES.some(({ id }) => id === procedural)) {
    return { ...base, backgroundKind: 'procedural', proceduralStyle: procedural };
  }
  const example = examples.examples.find(({ id }) => id === preset);
  return example ? readSetup({ ...examples.defaultOptions, ...example.options }) : null;
}

/** How the generator opens for everyone else: also what the prerendered page shows until the visitor is known. */
export const SIGNED_OUT_START = {
  signedIn: false,
  username: '',
  canSaveUsername: false,
  savedSetup: undefined,
  setup: DEFAULT_SETUP,
  kept: null,
  favorites: null,
  watermark: null,
  customizing: false,
};

/**
 * How the personal generator opens: with the account's username and saved setup when signed in, and with what the link
 * asks for. `savedSetup` is null when the account has none, undefined when it could not be read. `kept`: the account's own
 * background images (see getKeptBackgrounds), null when signed out. `favorites`: its favorite backgrounds. `watermark`: see
 * watermarkPerk, null when signed out.
 */
export async function getGeneratorStart(searchParams) {
  const user = await getCurrentUser();
  const [profile, keptRead] = user
    ? await Promise.all([getProfile(user.id), getKeptBackgrounds(user.id)])
    : [null, null];
  const kept = profile && keptRead;
  const base = withKeptBackground(profile?.setup ?? DEFAULT_SETUP, kept?.images);
  const asked = setupFromLink(searchParams, base);
  return {
    signedIn: Boolean(user),
    username: profile?.username ?? '',
    canSaveUsername: Boolean(profile && !profile.username),
    savedSetup: profile?.setup,
    setup: asked ?? base,
    kept,
    favorites: profile?.favorites,
    watermark: profile && watermarkPerk(profile),
    customizing: Boolean(asked),
  };
}
