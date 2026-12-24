/**
 * Where LinkedIn draws the profile photo (a page's logo on a company cover) over the banner, border included.
 * `left` and `size` are fractions of the banner's width, `top` of its height, `border` of the photo's size. The rest
 * hangs below the banner.
 *
 * Checked on 2026-12-24:
 * - standard: a signed-in profile, measured on screenshots, on a computer (792x198 banner) and in the iPhone app
 *   (402x100.5 banner)
 * - company desktop: published measurement of a live page from October 2026 (128px logo on a 804x134 cover). The size
 *   and the left margin are the same on the signed-out page, measured in the browser; there the logo sits 12px higher
 * - company phone: an estimate, read from a 2023 photo of the LinkedIn app
 */
export const LINKEDIN_PLACEMENTS = {
  standard: {
    desktop: { left: 24 / 792, top: 102 / 198, size: 160 / 792, border: 4 / 160 },
    phone: { left: 16 / 402, top: 52.5 / 100.5, size: 104 / 402, border: 4 / 104 },
  },
  company: {
    desktop: { left: 24 / 804, top: 70 / 134, size: 128 / 804, border: 0.025 },
    phone: { left: 0.03, top: 0.62, size: 0.175, border: 0.025 },
  },
};
