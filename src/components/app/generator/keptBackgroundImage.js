import { DEFAULT_SETUP } from '@/utils/bannerSetup';

const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/** An image kept in the account, as a data URL. Null when it was deleted. */
export async function loadKeptBackground(id) {
  const response = await fetch(`/api/account/backgrounds/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Your background image couldn't be loaded. Please try again.");
  return readAsDataUrl(await response.blob());
}

/**
 * Banner API options with the kept image they refer to. The browser sends it like any upload, so making a banner never
 * waits for the session on the server. The default background replaces a deleted one.
 */
export async function withKeptImage(request) {
  if (request.backgroundKind !== 'upload' || !request.keptBackgroundId || request.backgroundImageUrl) return request;
  const backgroundImageUrl = await loadKeptBackground(request.keptBackgroundId);
  return backgroundImageUrl
    ? { ...request, backgroundImageUrl }
    : { ...request, backgroundKind: DEFAULT_SETUP.backgroundKind, keptBackgroundId: '' };
}
