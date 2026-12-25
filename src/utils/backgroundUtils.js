import { limitNumber } from './bannerSetup';
import { getCroppedImage, resizeImageForPayload } from './cropUtils';

const backgroundSrc = (options) => {
  if (options.backgroundKind === 'library') {
    return options.backgroundLibraryUrl;
  } else if (options.backgroundKind === 'customUrl') {
    return options.customBackgroundImageUrl;
  } else if (options.backgroundKind === 'upload') {
    return options.backgroundImageUrl;
  }
  return null;
};

/**
 * Crop of an uploaded background, before the user touches it (see BannerCropper). `upload` changes with each file, even the
 * same one. `replaces`: the id of the image kept in the account that the file was chosen to replace.
 */
export const NO_CROP = { upload: 0, area: null, skipped: false, position: { x: 0, y: 0 }, zoom: 1 };

/** True for an "Upload" or "URL" background with no image yet: the banner would have no background at all. */
export const missingBackground = ({ backgroundKind, backgroundImageUrl, keptBackgroundId, customBackgroundImageUrl }) =>
  (backgroundKind === 'upload' && !backgroundImageUrl && !keptBackgroundId) ||
  (backgroundKind === 'customUrl' && !customBackgroundImageUrl);

/**
 * The form's options as the banner APIs expect them: absolute library URL, uploaded image cropped and resized, ids
 * instead of whole counters.
 */
export const optionsForApi = async ({ crop, selectedCounters, ...options }, size) => {
  const backgroundLibraryUrl = new URL(options.backgroundLibraryUrl, window.location.origin).href;
  let backgroundImageUrl = backgroundSrc({ ...options, backgroundLibraryUrl });
  if (options.backgroundKind === 'upload' && options.backgroundImageUrl) {
    backgroundImageUrl =
      !crop.skipped && crop.area
        ? await getCroppedImage(options.backgroundImageUrl, crop.area, size)
        : await resizeImageForPayload(options.backgroundImageUrl, size);
  }
  return {
    ...options,
    backgroundLibraryUrl,
    backgroundImageUrl,
    customBackgroundImageUrl: options.backgroundKind === 'customUrl' ? options.customBackgroundImageUrl : '',
    counterOrder: selectedCounters.map((c) => c.id),
    lastXCertifications: limitNumber(options.lastXCertifications),
    lastXSuperbadges: limitNumber(options.lastXSuperbadges),
  };
};
