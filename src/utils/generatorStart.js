import { PROCEDURAL_STYLES } from '@/banner/procedural/styles';
import examples from '@/data/examples.json';
import { getProfile } from '@/utils/account/profile';
import { getCurrentUser } from '@/utils/auth/currentUser';
import { DEFAULT_SETUP, libraryBackground, readSetup } from '@/utils/bannerSetup';

/** What a link to the generator asks for (see `generatorLink` in the gallery). Null for a plain visit or an unknown value. */
function setupFromLink({ bg, procedural, preset }, base) {
  const backgroundLibraryUrl = libraryBackground(bg);
  if (backgroundLibraryUrl) return { ...base, backgroundKind: 'library', backgroundLibraryUrl };
  if (PROCEDURAL_STYLES.some(({ id }) => id === procedural)) {
    return { ...base, backgroundKind: 'procedural', proceduralStyle: procedural };
  }
  const example = examples.examples.find(({ id }) => id === preset);
  return example ? readSetup(example.options) : null;
}

/**
 * How the personal generator opens: with the account's username and saved setup when signed in, and with what the link
 * asks for. `savedSetup` is null when the account has none, undefined when it could not be read.
 */
export async function getGeneratorStart(searchParams) {
  const user = await getCurrentUser();
  const profile = user && (await getProfile(user.id));
  const base = profile?.setup ?? DEFAULT_SETUP;
  const asked = setupFromLink(searchParams, base);
  return {
    signedIn: Boolean(user),
    username: profile?.username ?? '',
    canSaveUsername: Boolean(profile && !profile.username),
    savedSetup: profile?.setup,
    setup: asked ?? base,
    customizing: Boolean(asked),
  };
}
