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
