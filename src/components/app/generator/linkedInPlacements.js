/**
 * Where LinkedIn draws the profile photo (a page's logo on a company cover) over the banner, border included.
 * `left` and `size` are fractions of the banner's width, `top` of its height. The rest hangs below the banner.
 *
 * Checked on 2026-12-24, without a LinkedIn account, so from what is public:
 * - standard desktop: published measurement of a live profile from October 2026 (152px photo on a 792x198 banner)
 * - standard phone: two published templates of the LinkedIn app that agree, the latest from June 2026
 * - company desktop: published measurement of a live page from October 2026 (128px logo on a 804x134 cover). The size
 *   and the left margin are the same on the signed-out page, measured in the browser; there the logo sits 12px higher
 * - company phone: an estimate, read from a 2023 photo of the LinkedIn app
 */
export const LINKEDIN_PLACEMENTS = {
  standard: {
    desktop: { left: 56 / 1584, top: 212 / 396, size: 304 / 1584 },
    phone: { left: 44 / 1584, top: 132 / 396, size: 524 / 1584 },
  },
  company: {
    desktop: { left: 24 / 804, top: 70 / 134, size: 128 / 804 },
    phone: { left: 0.03, top: 0.62, size: 0.175 },
  },
};
