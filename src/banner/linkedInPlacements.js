/**
 * Where LinkedIn draws the profile photo (a page's logo on a company cover) over the banner, border included.
 * `left` and `size` are fractions of the banner's width, `top` of its height, `border` and `radius` (outer corner)
 * of the photo's size. The rest hangs below the banner.
 *
 * Checked on 2026-12-24:
 * - standard: a signed-in profile, measured on screenshots, on a computer (792x198 banner) and in the iPhone app
 *   (402x100.5 banner)
 * - company: a page seen signed in, measured on screenshots, on a computer (792x132 cover) and in the iPhone app
 *   (402x67 cover)
 *
 * Shared by the server renderers and the "Show LinkedIn photo" preview (no server-only or client-only imports here).
 */
export const LINKEDIN_PLACEMENTS = {
  standard: {
    desktop: { left: 24 / 792, top: 102 / 198, size: 160 / 792, border: 4 / 160, radius: 0.5 },
    phone: { left: 16 / 402, top: 52.5 / 100.5, size: 104 / 402, border: 4 / 104, radius: 0.5 },
  },
  company: {
    desktop: { left: 24 / 792, top: 48 / 132, size: 160 / 792, border: 4 / 160, radius: 24 / 160 },
    phone: { left: 16 / 402, top: 35 / 67, size: 96 / 402, border: 4 / 96, radius: 16 / 96 },
  },
};

// Between the photo and what is kept clear of it, as a fraction of the banner's width
const GAP = 0.01;

/**
 * The devices ('desktop', 'phone') on which the photo covers one of these logos ({ x, y, width, height }). They count as
 * round: the corners of a certification logo are empty. `gap`: space to keep around the photo, as a fraction of the
 * banner's width.
 */
export function devicesCovering(type, logos, { width: bannerWidth, height: bannerHeight }, gap = 0) {
  const isCovered = ({ left, top, size, radius }, logo) => {
    // A square with rounded corners is all that is within `corner` of the smaller square between their centers
    const corner = size * radius * bannerWidth;
    const inner = size * bannerWidth - 2 * corner;
    const x = left * bannerWidth + corner;
    const y = top * bannerHeight + corner;
    const centerX = logo.x + logo.width / 2;
    const centerY = logo.y + logo.height / 2;
    const dx = Math.max(x - centerX, centerX - (x + inner), 0);
    const dy = Math.max(y - centerY, centerY - (y + inner), 0);
    return Math.hypot(dx, dy) < corner + gap * bannerWidth + Math.min(logo.width, logo.height) / 2;
  };
  return Object.entries(LINKEDIN_PLACEMENTS[type])
    .filter(([, placement]) => logos.some((logo) => isCovered(placement, logo)))
    .map(([device]) => device);
}

/**
 * The smallest space to leave on the left of the banner so that the photo covers no logo, whatever the device.
 * `logosFrom(margin)` gives the logos laid out to the right of that space.
 */
export function clearOfPhotoMargin(type, logosFrom, banner) {
  const besidePhoto = Math.max(...Object.values(LINKEDIN_PLACEMENTS[type]).map(({ left, size }) => left + size)) + GAP;
  for (let margin = 0; margin < besidePhoto; margin += 0.005) {
    const logos = logosFrom(margin * banner.width);
    if (devicesCovering(type, logos, banner, GAP).length === 0) return margin * banner.width;
  }
  return besidePhoto * banner.width;
}
