// Source of /llms.txt and /llms-full.txt (served by route handlers in src/app/llms*.txt/).
// Edit the text here; `usageLine` injects the live banner count when available.

import { PROCEDURAL_STYLES } from '../banner/procedural/styles';
import bannerBackgrounds from '../data/banners.json';
import { REWIND_YEAR } from '../utils/rewindPeriod';

const backgroundCount = bannerBackgrounds.length;
const proceduralCount = PROCEDURAL_STYLES.length;

const getUsageLine = (formattedCount, prefix) =>
  formattedCount ? `${prefix}${formattedCount} banners generated so far\n` : '';

/** @param {{ formattedCount?: string|null }} options */
export const buildLlmsTxt = ({ formattedCount = null } = {}) => {
  const usageLine = getUsageLine(formattedCount, '- ');
  return `# Trailhead Banner

> A free, open-source web application that generates custom LinkedIn banner images
> from a Salesforce Trailhead user's profile data (badges, certifications, rank,
> MVP status, Agentblazer rank). Available at https://thb.nabondance.me.

## Site Purpose

Trailhead Banner lets Salesforce professionals showcase their Trailhead achievements
on LinkedIn by automatically generating a personalised banner image. Users enter
their Trailhead username and receive a downloadable PNG banner.

## Pages

- [Home](https://thb.nabondance.me): Enter a Trailhead username to generate a banner.
- [How-to](https://thb.nabondance.me/how-to): Step-by-step instructions for using the tool and uploading the banner to LinkedIn, plus an FAQ.
- [Gallery](https://thb.nabondance.me/gallery): Example banners showing different configurations, the ${backgroundCount} available background images and the ${proceduralCount} procedural styles.
- [Company banner](https://thb.nabondance.me/company): Generate a company/team banner aggregating multiple Trailhead profiles.
- [Trailhead Rewind](https://thb.nabondance.me/rewind): Shake a 3D snow globe filled with your ${REWIND_YEAR} achievements and share it as an image or video (active December–January). Each globe gets a personal link, https://thb.nabondance.me/rewind/${REWIND_YEAR}/<username>.
- [Releases](https://thb.nabondance.me/releases): Changelog and release history.
- [Sponsors](https://thb.nabondance.me/sponsors): Sponsors and supporters who help keep the project running.
- [Legal](https://thb.nabondance.me/legal): Terms of use and privacy information.

## Full Reference

- [llms-full.txt](https://thb.nabondance.me/llms-full.txt): A more detailed reference for AI agents (banner content, technical details)

## Key Facts

${usageLine}- Free and open-source (GitHub: nabondance/trailhead-banner)
- Data fetched live from Salesforce Trailhead GraphQL API, with optional verified sfdx-hardis training badges from Cloudity
- Banner generated server-side as a PNG, returned as base64
- No account required; only public Trailhead profile data is used (stored to count banners and improve the tool, deletion on request)
- An optional free account (Google or GitHub) keeps the setup, the latest banner, favorite backgrounds and own background images, says when the banner is out of date, and shows Trailhead progress over time
- The result can show where LinkedIn places the profile photo over the banner, on desktop and in the phone app
- Not an official Salesforce product — an independent community project
- Built with Next.js, deployed on Vercel
- Author: nabondance (https://nabondance.me)
`;
};

/** @param {{ formattedCount?: string|null }} options */
export const buildLlmsFullTxt = ({ formattedCount = null } = {}) => {
  const usageLine = getUsageLine(formattedCount, '- **Usage:** ');
  return `# Trailhead Banner — Full Reference for AI Agents

> A free, open-source web application that generates custom LinkedIn banner images
> from a Salesforce Trailhead user's profile data (badges, certifications, rank,
> MVP status, Agentblazer rank). Available at https://thb.nabondance.me.

## Site Purpose

Trailhead Banner lets Salesforce professionals showcase their Trailhead achievements
on LinkedIn by automatically generating a personalised banner image (1584×396px PNG).
Users enter their Trailhead username and receive a downloadable banner image showing
their rank, certifications, superbadges, badge counts, and more.

## Pages

- [Home](https://thb.nabondance.me): Enter a Trailhead username to generate a banner.
- [How-to](https://thb.nabondance.me/how-to): Step-by-step instructions for using the tool and uploading the banner to LinkedIn, plus an FAQ.
- [Gallery](https://thb.nabondance.me/gallery): Example banners showing different configurations, all ${backgroundCount} available background images with their credits, and the ${proceduralCount} procedural styles.
- [Company banner](https://thb.nabondance.me/company): Generate a company/team banner aggregating multiple Trailhead profiles into a single banner with collective certifications, badges, Agentblazer levels, and optional CSV team data export (skills matrix, certifications per product, upcoming maintenance).
- [Trailhead Rewind](https://thb.nabondance.me/rewind): Shake a 3D snow globe filled with your ${REWIND_YEAR} achievements and share it as an image or video (active December–January). Each globe gets a personal link, https://thb.nabondance.me/rewind/${REWIND_YEAR}/<username>.
- [Releases](https://thb.nabondance.me/releases): Changelog and release history.
- [Sponsors](https://thb.nabondance.me/sponsors): Sponsors and supporters who help keep the project running.
- [Legal](https://thb.nabondance.me/legal): Terms of use and privacy information.

## Banner Content

A generated banner (1584×396px) includes the following elements:

- **Rank logo**: Trailblazer rank (e.g. Ranger, Mountaineer, Expeditioner, Double Star Ranger)
- **Counters**: Badges, superbadges and certifications by default; optionally trails, points, stamps, event stamps, FDE level, Implementation Ready, and Trailblazer Community activity (best answers, answers, questions, followers, following, groups)
- **Agentblazer rank**: Agentblazer status if the user has one
- **Certifications**: Logos for all earned Salesforce certifications (expired shown in greyscale, retired at 50% opacity)
- **Superbadges**: Logos for earned superbadges
- **Stamps**: Optional row of Agentforce FDE Ready (highest level), Implementation Ready and event stamps
- **sfdx-hardis training badge**: Highest verified Cloudity course badge, when earned (not a certification)
- **MVP ribbon**: Top-right corner ribbon for Salesforce MVP/All-Star MVP holders
- **Background**: One of ${backgroundCount} Salesforce/Trailblazer themed library images, an uploaded image or image URL, a solid colour, or one of ${proceduralCount} procedural styles generated from the username and Trailhead data
- **Watermark**: Trailhead Banner branding (bottom-right corner). Sponsors can remove it from their own banner

## How To Use

1. Go to https://thb.nabondance.me
2. Enter a Trailhead username (e.g. \`nabondance\`) or paste the profile URL — not an email
3. Optionally customise: background (library image, own image by upload or URL, procedural style or solid colour), counters, rank, superbadges, stamps and certifications
4. Click Generate — the banner appears within ~1 second
5. Download the PNG and upload it to LinkedIn as your profile banner

### Username Rules

- The plain username (e.g. \`nabondance\`) or the profile URL (e.g. \`https://www.salesforce.com/trailblazer/nabondance\`), not an email
- The Trailhead profile must be public
- Certifications must be set to public in Trailhead settings

### LinkedIn Photo Preview

Under the banner, "Show LinkedIn photo" draws the profile photo where LinkedIn places it, with a Desktop and a Phone position ("Show page logo" on the company banner). It works without an account, with a neutral silhouette. It is a preview in the browser: the downloaded PNG does not include it, and the positions are approximate.

The option "Keep clear of my photo" ("Keep clear of the page logo" on the company banner), in the Certifications tab, keeps the certifications to the right of the photo. It is off by default. When the photo shown covers a certification, the button "Move certifications clear of it" turns the option on.

## Optional Account

Signing in with Google or GitHub is free and never required to make or download a banner. An account:

- Fills in the username (also on Trailhead Rewind) and the saved setup
- Keeps the latest banner, says when it is out of date (new rank, certifications, superbadges or badges on Trailhead) and regenerates it in one click
- Shows progress over time (badges, superbadges, certifications, rank): one point per day with a banner of the user's own profile made while signed in, charts from two days on. Users who verify that the Trailhead profile is theirs (a temporary code in its company name) also get the days of the banners made for it before
- Keeps 2 own background images for the personal banner, or 5 when the user connects GitHub and stars the project
- Can show the latest banner on the home page, with the Trailhead username: opt-in ("Showcase your banner"), for verified Trailhead profiles, never with the user's own image
- Shows in Settings whether the connected GitHub account sponsors the project, and at which level. Sponsors who verified their Trailhead profile can remove the watermark from their own banner
- Keeps favorite backgrounds, picked with the heart in the Gallery
- Shows the banner changing live with the options in My banner
- Can be deleted at any time in Settings, with everything saved in it

## Background Library

${backgroundCount} backgrounds are available, themed around Salesforce events, locations, and Trailblazer.me imagery.
Examples: Australia, Japan, France, Highland Waterfalls, Tropical Beach, and more.
Full list visible at https://thb.nabondance.me/gallery#backgrounds.

Users can also upload an image or give its URL (1584×396px works best), pick a solid colour, or use one of ${proceduralCount} procedural styles generated from the username and Trailhead data: the same profile always gets the same background (see https://thb.nabondance.me/gallery#procedural). Signed-in users can keep their own images in their account.

## Technical Details

${usageLine}- **Output format:** PNG, returned as base64 data URL
- **Canvas size:** 1584×396px (standard LinkedIn banner dimensions)
- **Data source:** Salesforce Trailhead GraphQL API (cached up to 30 minutes via Upstash Redis)
- **Rendering:** Server-side canvas via @napi-rs/canvas
- **Generation time:** ~300–800ms end-to-end
- **Framework:** Next.js 16, deployed on Vercel
- **No account required.** Only public Trailhead profile data is used; it is stored to count banners and improve the tool, and can be deleted on request (contact@nabondance.me)
- **Open-source:** https://github.com/nabondance/trailhead-banner

## FAQ

**What size is the banner?** 1584×396px PNG, LinkedIn's recommended background photo size.

**Why are my certifications missing?** They must be public: Trailhead Academy profile → Certification Privacy → "Make my certifications public to all". See https://thb.nabondance.me/how-to#make-certifications-public

**Why does it say my profile is private?** The Trailhead profile must be public (Trailhead settings → Your Profile Privacy → Public), and the input must be the username, not an email. See https://thb.nabondance.me/how-to#make-profile-public

**How do I put it on LinkedIn?** Download the PNG → LinkedIn profile → pencil icon on the background photo → Change photo → upload → Save.

**Is it free / official?** Free, open source, no account needed. It is an independent community project, not an official Salesforce product.

## Author

nabondance — https://nabondance.me
`;
};
