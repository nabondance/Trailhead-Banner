import { DEFAULT_SETUP } from '@/utils/bannerSetup';

const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const PATH = '/api/account/backgrounds';
export const keptBackgroundSrc = ({ id, version }) => `${PATH}/${id}?v=${version}`;

/** An image kept in the account, as a data URL. Null when it was deleted. With its `version`, the browser caches it. */
export async function loadKeptBackground(id, version) {
  const response = await fetch(version ? keptBackgroundSrc({ id, version }) : `${PATH}/${id}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Your background image couldn't be loaded. Please try again.");
  return readAsDataUrl(await response.blob());
}

/**
 * Banner API options with the kept image they refer to. The browser sends it like any upload, so making a banner never
 * waits for the session on the server. The default background replaces a deleted one. `keptVersion` comes from the form
 * (see useStandardBanner) and stays in the browser.
 */
export async function withKeptImage({ keptVersion, ...request }) {
  if (request.backgroundKind !== 'upload' || !request.keptBackgroundId || request.backgroundImageUrl) return request;
  const backgroundImageUrl = await loadKeptBackground(request.keptBackgroundId, keptVersion);
  return backgroundImageUrl
    ? { ...request, backgroundImageUrl }
    : { ...request, backgroundKind: DEFAULT_SETUP.backgroundKind, keptBackgroundId: '' };
}

async function send(path, method, body, failed) {
  try {
    const response = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    const { image, message, error } = await response.json();
    return { image, problem: response.ok ? '' : (message ?? error ?? failed) };
  } catch {
    return { problem: `${failed} Check your connection and try again.` };
  }
}

/** Keeps an image (data URL at banner size) in the account, in place of the one with this id if any. */
export const saveKeptBackground = (image, id) =>
  id
    ? send(`${PATH}/${id}`, 'PUT', { image }, 'Could not replace your image.')
    : send(PATH, 'POST', { image }, 'Could not save your image.');

export const deleteKeptBackground = (id) => send(`${PATH}/${id}`, 'DELETE', null, 'Could not delete your image.');
