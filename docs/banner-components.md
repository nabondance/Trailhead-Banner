# Banner Component Architecture

Full reference for the banner rendering system: component contract, templates for new banner types and components, canvas best practices, and layout patterns.

## Banner Directory Structure

```text
src/banner/
├── api/               # Request validation, query selection and data fetching for the API routes
├── bannerSizes.js     # Canvas size, background fit and fade zones per banner type
├── linkedInPlacements.js  # Where LinkedIn draws the profile photo or page logo over the banner
├── components/        # Reusable components
│   ├── index.js       # The shared components as namespaces (the company ones are imported directly)
│   ├── background.js
│   ├── rankLogo.js
│   ├── counters.js
│   ├── certifications.js
│   ├── superbadges.js
│   ├── stamps.js
│   ├── agentblazer.js
│   ├── sfdxHardisBadge.js
│   ├── mvpRibbon.js
│   ├── watermark.js
│   ├── companyLogo.js
│   ├── companyAgentblazer.js
│   ├── companySfdxHardisBadge.js
│   └── countedIcons.js  # Icon row with a ×N count, shared by the two company components above
├── procedural/        # Procedural background styles (see the `procedural-style` skill)
└── renderers/         # Banner implementations (standard, company)
    ├── standardBanner.js
    └── companyBanner.js
```

Trailhead Rewind is not a banner: it is a 3D snow globe drawn in the browser (`src/components/snowglobe/`).

## Component Contract

All components follow this 3-function pattern:

```javascript
// 1. PREPARE - Load assets, calculate layout (async, runs in parallel)
async function prepare*(data, options = {}, layout) {
  // Load images, process data, calculate positions
  return { /* prepared data, warnings, timings */ };
}

// 2. RENDER - Draw to canvas (sequential for correct layering)
async function render*(ctx, prepared, x, y) {
  ctx.drawImage(...);  // Draw using prepared data
  return { render_ms: timeElapsed };  // Optional: only the components whose drawing is worth timing
}

// 3. WARNINGS - Get any issues encountered
function get*Warnings(prepared) {
  return prepared?.warnings || [];
}

export { prepare*, render*, get*Warnings };
```

There is no timings getter: the renderer reads `prepared.timings` directly (`backgroundPrep.timings?.load_ms`). A component adds a getter only for what the renderer needs to lay out the others, such as `getAgentblazerDimensions`, `getStampsCounts` or `getSuperbadgesNaturalWidth`.

## Creating a New Banner Type

Create `src/banner/renderers/myBanner.js` following the 3-phase pattern:

```javascript
import { createCanvas } from '@napi-rs/canvas';
import * as Background from '../components/background.js';
import * as Certifications from '../components/certifications.js';

import { BANNER_SIZES } from '../bannerSizes.js';
import { encodePng } from '../../utils/pngUtils.js';

// Add an entry to BANNER_SIZES (src/banner/bannerSizes.js) for the new banner type, e.g.
//   myBanner: { width: 1584, height: 396, fit: 'cover', fadeZones: [] },
// The client forms, their previews and the crop editor read the same entry, so they stay in sync.
// fadeZones: where procedural backgrounds fade so the banner content stays readable.
const {
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  fit: BACKGROUND_FIT,
  fadeZones: FADE_ZONES,
} = BANNER_SIZES.myBanner;

async function generateMyBanner(data, options = {}) {
  const canvas = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
  const ctx = canvas.getContext('2d');

  // PHASE 1: PREPARE (parallel when possible)
  const [bgPrep, certsPrep] = await Promise.all([
    Background.prepareBackground(options),
    Certifications.prepareCertifications(data.certificationsData, options, {
      availableWidth: CANVAS_WIDTH,
      availableHeight: CANVAS_HEIGHT * 0.75,
      spacing: 5,
    }),
  ]);

  // PHASE 2: RENDER (sequential for correct layering)
  // fit: 'stretch' fills the canvas; 'cover' keeps the aspect ratio and crops at the background's focusY
  await Background.renderBackground(ctx, bgPrep, CANVAS_WIDTH, CANVAS_HEIGHT, {
    fit: BACKGROUND_FIT,
    fadeZones: FADE_ZONES,
  });
  await Certifications.renderCertifications(ctx, certsPrep, 0, 100);

  // PHASE 3: COLLECT warnings and encode
  const warnings = [
    ...Background.getBackgroundWarnings(bgPrep),
    ...Certifications.getCertificationsWarnings(certsPrep),
  ];

  return {
    bannerUrl: `data:image/png;base64,${(await encodePng(canvas)).toString('base64')}`,
    warnings,
  };
}
```

## Creating a New Component

Create `src/banner/components/myComponent.js`:

```javascript
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { Timer } from '../../utils/timerUtils.js';

async function prepareMyComponent(data, options = {}, layout) {
  const timer = new Timer();
  timer.start('load');
  const warnings = [];

  // Load assets, process data, calculate layout
  // ...

  return {
    // Your data for rendering
    warnings,
    timings: timer.end('load').get(), // { load_ms }
  };
}

async function renderMyComponent(ctx, prepared, x, y) {
  // Use ctx.drawImage(), ctx.fillRect(), etc. to draw
  // ...
}

function getMyComponentWarnings(prepared) {
  return prepared?.warnings || [];
}

export { prepareMyComponent, renderMyComponent, getMyComponentWarnings };
```

## Canvas & Drawing Best Practices

**Module System:** New files use ES modules (`import`/`export`). A few older utilities are still CommonJS (`imageUtils.js`, `fonts.js`, `fontUtils.js`)

**Canvas objects draw directly at their own size**. To draw one smaller, turn it into an image first: only images are scaled down smoothly, a canvas comes out jagged (`encodePng` is in `src/utils/pngUtils.js`):

```javascript
const canvas = createCanvas(width, height);
// Same size
ctx.drawImage(canvas, x, y);

// Smaller: a canvas scaled down directly comes out jagged
const image = await loadImage(await encodePng(canvas));
ctx.drawImage(image, x, y, width / 4, height / 4);
```

**Use CSS filters for effects**:

```javascript
const grayCtx = canvas.getContext('2d');
grayCtx.filter = 'grayscale(100%)';
grayCtx.drawImage(sourceImage, 0, 0);
```

`getImageData`/`putImageData` is fine for per-pixel work that no filter can do (see `whiteKeyStampImage` in `src/utils/stampUtils.js`).

SVGs (counters, +N badges) are turned into images with `loadSvgImage` from `src/utils/drawUtils.js`.

**Visual effects semantics**:

- Expired certifications → Grayscale (action required)
- Retired certifications → 50% opacity (not user's fault)

**External achievement data:** The sfdx-hardis component receives normalized badge
metadata from the API layer. Badge records are fetched from the official Cloudity
training endpoint, matched to the requested Trailblazer username, and rendered only
when every published check has passed. The endpoint's banner-specific image is
preloaded within a 2.5-second total budget so this optional integration cannot delay
the main banner indefinitely. After 3 failures in a row the badge site is skipped for
60 seconds per server instance (badges already in the cache are still shown). Treat
these as training achievements, not Salesforce certifications.

## Layout Patterns

**Fixed positions** for predictable elements:

```javascript
const counterX = 160;
const agentblazerX = 370;
```

**Ratio-based positions** for responsive areas:

```javascript
const bottomAreaY = CANVAS_HEIGHT * TOP_PART_RATIO + 20;
```

**Layout constraints** passed to components:

```javascript
const layout = {
  availableWidth: CANVAS_WIDTH,
  availableHeight: CANVAS_HEIGHT * 0.75,
  spacing: 5,
};
```

**Clear of the LinkedIn photo**: with `certificationsClearOfPhoto` (off by default), `clearOfPhotoMargin()` looks for the smallest space to leave on the left so that the photo covers no logo, with the alignment applied to what is left. The photo is round and low, so logos above it can stay over its side.
One setting covers the computer and the phone: the photo of both is avoided. Only the certifications move: the top bar is above the photo.
The renderers also return `certificationsCoveredOn`, the devices (`desktop`, `phone`) where the photo covers a certification logo. The banner and preview APIs pass it on, and the page offers to move the certifications.

## Common Pitfalls

1. **Always use default parameters**: `options = {}` prevents undefined errors
2. **Null-safe access**: `prepared?.width ?? 0` when reading dimensions
3. **Validate URLs**: Block private IPs, check protocols (SSRF protection)
4. **Check edge cases**: Division by zero when only 1 item exists
5. **Module system**: New files use ES modules (`import`/`export`)
