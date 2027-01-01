# Agent Context - Trailhead Banner

## Quick Start

**IMPORTANT: This project uses `pnpm`, NOT `npm` or `yarn`.**

```bash
pnpm install # Install dependencies
pnpm dev     # Start dev server (uses turbopack)
pnpm build   # Production build
```

## Tech Stack

- **Framework**: Next.js 16 (App Router + Pages API hybrid)
- **React**: v19
- **Styling**: Tailwind CSS v4 + shadcn/ui (Base UI, JS), theme tokens in `src/styles/app.css`, components added with `pnpm dlx shadcn@latest add <name>` (written to src/components/ui), icons from `lucide-react`; charts with the shadcn chart component (Recharts), loaded only on `/account`
- **Canvas**: @napi-rs/canvas (for image generation)
- **Deployment**: Vercel
- **Caching**: Upstash Redis (15min TTL for GraphQL, 30min for company banners, reset on hit up to 30min)
- **Asset Cache**: Vercel Blob (Trailhead logos and custom URL backgrounds cached server-side; also the latest banner, the showcased one and the own background images of each account)
- **Analytics DB**: Supabase (tracks banner/rewind generations and errors)

## Project Purpose

Generates LinkedIn banner images from Trailhead user data (badges, certifications, rank, MVP status).

## Critical Files (Read These First)

| File                                     | Purpose                         |
| ---------------------------------------- | ------------------------------- |
| `src/banner/renderers/standardBanner.js` | Standard banner renderer        |
| `src/banner/api/shared.js`               | Shared API utilities            |
| `src/utils/graphqlUtils.js`              | Trailhead API integration       |
| `src/pages/api/banner/standard.js`       | Standard banner API endpoint    |
| `src/data/banners.json`                  | Background image metadata       |
| `src/components/app/generator/`          | Generator pages (home, company) |

## Architecture Patterns

### Data Flow

```mermaid
graph TB
    A[User Input] --> B[BannerGenerator Component]
    B --> C[GET /api/validate-username]
    C --> D{Valid?}
    D -->|No| E[Show Error]
    D -->|Yes| F[POST /api/banner/standard]
    F --> G[Rate limit + validators.js]
    G --> H[queryBuilder.js → shared.js fetchUserData]
    H --> I{Redis Cache Hit?}
    I -->|Yes| J[Cached Data]
    I -->|No| K[Trailhead GraphQL API]
    K --> L[Cache in Redis<br/>15min TTL, max 30min]
    L --> J
    J --> M[renderers/standardBanner.js]
    M --> N[components: prepare in parallel,<br/>render in order]
    N --> O[PNG as base64 data URL]
    O --> P[Display in Browser]

    style I fill:#e1f5ff
    style L fill:#ffe1e1
    style N fill:#e1ffe1
```

**Key Points:**

- GraphQL answers are cached for 15min (30min for company banners) to reduce Trailhead API load; each cache hit resets the TTL, but an entry never lives past 30min from its first write
- Canvas rendering happens server-side using @napi-rs/canvas
- API responses (`/api/banner/**`) return the generated banner as base64 for direct browser display
- Vercel Blob is used internally as an asset cache for Trailhead logos and custom URL backgrounds (`src/utils/blobUtils.js`, `src/utils/cacheUtils.js`); the only generated banners in it are the latest one of each signed-in account (`account-banners/`) and those shown on the home page (`showcase/`), next to the background images users keep (`account-backgrounds/`, see `docs/accounts.md`)

### GraphQL Queries

- All queries in `src/graphql/queries/`; `src/banner/api/queryBuilder.js` picks which ones a banner needs
- Cached via `redisCacheUtils.js`
- Error handling in `graphqlUtils.js`

### Image Generation

1. The API route (`src/pages/api/banner/*.js`) validates the request (`src/banner/api/validators.js`) and fetches the data (`src/banner/api/shared.js`)
2. A renderer (`src/banner/renderers/standardBanner.js` or `companyBanner.js`) prepares every component in parallel, then renders them in order on one canvas
3. Components (`src/banner/components/`) draw with helpers from `src/utils/drawUtils.js`; user-supplied image URLs go through `urlSafety.js` and `imageSafety.js` (`imageValidation.js` is the browser form's check)
4. The canvas is encoded to a base64 PNG and shown in the browser

Trailhead Rewind is not a banner: it is a 3D snow globe drawn in the browser (`src/components/SnowGlobeScene.js`, `src/components/snowglobe/`, pages in `src/components/app/rewind/`) from `POST /api/snowglobe/data`, open in December and January in production and always elsewhere (`src/utils/rewindPeriod.js`).
The server-drawn poster (`src/utils/generateRewind.js`, `/api/banner/rewind`) is switched off and answers 410.

### Directory Structure

```text
src/
├── app/              # Next.js App Router pages: (app)/ holds the root layout, (app)/(shell)/ the pages with the site header and footer
├── pages/api/        # API routes (Pages Router)
├── banner/           # Banner generation: api/, components/, renderers/, procedural/
├── components/       # React components
├── utils/            # Business logic & helpers
├── graphql/queries/  # GraphQL query definitions
└── data/             # Static data (banners.json)
```

## Code Style & Conventions

- **Formatting**: Prettier + Stylelint (enforced by husky pre-commit)
- **Commits**: Conventional commits `type(scope): description`
  - Common types: `feat, fix, docs, style, refactor, perf, build, chore`
  - Common scopes: `core, deps, ui, config, util, release`
- **Format Code**: Run `bash scripts/agent/format.sh` to check or `bash scripts/agent/format-fix.sh` to auto-fix
- **Claude Code output style**: the repo sets `Lean` (`.claude/output-styles/lean.md`) as the default; set `outputStyle` in `.claude/settings.local.json` to use your own

## Common Tasks

### Create or Edit a Page

When creating a new page or editing an existing one, always add or update its metadata at the top of the `page.js` file with `pageMetadata()` (`src/utils/seoUtils.js`), which builds the canonical URL, the Open Graph and the Twitter card:

- `title`: unique, descriptive, under 60 characters
- `description`: unique, 1–2 sentences summarising the page content
- `path`: the page path (`'/gallery'`, `''` for the home page)
- `imageAlt`: alt text of the sharing image. Every page uses the default `/og-image.png` (1200×630px)
- `noindex: true`: private pages (account, personal Rewind links)

> **Important:** page-level `openGraph` replaces (not merges) the layout default: a hand-written block that leaves out `images` loses the OG image.

See any existing page (e.g. `src/app/(app)/(shell)/gallery/page.js`) as a reference.

Pages are prerendered (Cache Components): read cookies, `searchParams` or uncached data inside `Suspense`, and the clock in a `'use cache'` function. See "Prerendered pages" in `docs/accounts.md`.

When **adding** a new page, also update:

1. `src/app/sitemap.js` — add an entry with appropriate `priority` and `changeFrequency`
2. `src/content/llms.js` → `buildLlmsTxt` (serves `/llms.txt`) — add a line under `## Pages` with the URL and a one-line description
3. `src/content/llms.js` → `buildLlmsFullTxt` (serves `/llms-full.txt`) — add the page under `## Pages` and update any relevant sections (API, features, etc.)

When **removing** a page, remove it from both files as well.

### Add New Background Image

1. Add to `public/assets/background-library/`
2. Update `src/data/banners.json` with metadata (`src`, `alt`, `credit`), plus `focusY` when the subject isn't centered
   - `focusY` sets the vertical crop on the company banner (0 = keep top, 0.5 = center (default), 1 = keep bottom)
3. Run `node scripts/agent/gallery-previews.mjs`: it writes the blurred preview the gallery shows while the image loads (`src/data/galleryPreviews.json`)
4. Verify in the Backgrounds tab of the gallery (`/gallery#backgrounds`), and in the Background tab of the company form (`/company`)

### Update Gallery Examples

The banners on `/gallery` are generated, not hand-made screenshots:

1. Each example in `src/data/examples.json` is a `username` plus the `options` that differ from `defaultOptions` (the website defaults)
2. Add, change, or remove entries there (removing an entry: also delete its `public/assets/examples/<id>.webp`)
3. With this worktree's dev server running (`bash scripts/agent/dev-start.sh`), run `bash scripts/agent/gallery-refresh.sh [id ...]` (no ids = all) to regenerate the WebP images
4. Review the new images in the PR diff

### Modify Banner Layout

- Edit the component in `src/banner/components/` for one element's position and look
- Edit the renderer in `src/banner/renderers/` for overall layout and layering
- Shared drawing helpers live in `src/utils/drawUtils.js`
- Read `docs/banner-components.md` first

### Update Trailhead Data Fetching

- Queries: `src/graphql/queries/`, selected per banner by `src/banner/api/queryBuilder.js`
- Fetching: `src/banner/api/shared.js` → `src/utils/graphqlUtils.js`
- Caching: `src/utils/redisCacheUtils.js` (15min TTL, reset on hit, 30min max)

## Key External Dependencies

- **Trailhead GraphQL API**: Source of user data (cached)
- **@napi-rs/canvas**: Server-side canvas rendering
- **Upstash Redis**: Query result caching, and per-IP rate limits on the API routes (`src/utils/rateLimit.js`, fails open if Redis is down)
- **Vercel Blob**: Server-side asset cache (Trailhead logos and custom URL backgrounds), the latest banner of each account (`account-banners/`), the showcased ones (`showcase/`) and the background images users keep (`account-backgrounds/`)
- **GitHub API**: releases page, footer star count, and the star and sponsor checks of accounts (`src/utils/account/githubStar.js`, `githubSponsor.js`). `GITHUB_TOKEN` is server-only and optional: without it, the star check reads the user's public stars instead of the repository's stargazers, and sponsorships are not checked (they need a classic token of nabondance with the `read:user` scope)
- **Supabase**: Analytics database that tracks every banner/rewind generation (`banners`, `company_banners`, `rewinds` tables) and errors (`errors` table); implemented in `src/utils/supabaseUtils.js`.
  The server writes with `SUPABASE_SERVICE_ROLE_KEY` (server-only, never `NEXT_PUBLIC_`);
  the browser uses `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` for the `announcement` table and the `generation_count` database function behind the generation counters (a 3-argument overload, `generation_count(p_table, p_env, p_year)`, counts one Rewind year).
  The anon key cannot read or write the analytics tables.
  The same anon key, with the signed-in user's session, serves user accounts (Supabase Auth, `src/proxy.js`, `src/utils/auth/`, `profiles` table): read `docs/accounts.md`

## Debugging Quick Tips

- **Canvas errors**: Check `@napi-rs/canvas` compatibility
- **GraphQL failures**: Check cache TTL and Trailhead API status
- **Validation errors**: See `src/utils/usernameValidation.js` rules
- **Build errors**: Ensure using `pnpm`, not `npm`

## Agent Skills and Workflows

Reusable skills and their direct commands:

- **`format`** — `bash scripts/agent/format.sh`; check formatting without modifying files
- **`format-fix`** — `bash scripts/agent/format-fix.sh`; run Prettier and Stylelint fixes
- **`build`** — `bash scripts/agent/build.sh`; validate the production build
- **`dev-start`** — `bash scripts/agent/dev-start.sh`; start the dev server in the background, on the first free port from 3000 (written to `.dev-server.port`, so each worktree tests its own server)
- **`dev-stop`** — `bash scripts/agent/dev-stop.sh`; stop the background dev server
- **`img-test [username]`** — `bash scripts/agent/img-test.sh [username]`; test image generation
- **`gallery-refresh [id...]`** — `bash scripts/agent/gallery-refresh.sh [id...]`; regenerate the `/gallery` example banners
- **`procedural-style`** — add, change or tune a procedural background style (`src/banner/procedural/`), regenerate its form samples and check renders
- **`verify [username...]`** — `bash scripts/agent/verify.sh [username...]`; run the full verification workflow
- **`cold-review [pr]`** — zero-context review of a PR or the current branch by the `code-goldfish` agent, which sees only the diff, the code and the linked issue
- **`check-dep-pins`** — audit the security-pinned `pnpm.overrides` in `package.json` and say which can be removed
- **`context-budget`** — `bash scripts/agent/context-budget.sh`; token cost of the agent setup
- **`harness-audit`** — `bash scripts/agent/harness-audit.sh`; check that skills, agents and the paths they mention all exist (also runs in CI)
- **`ci-fix [pr]`** — watch a PR's checks, fix failures the PR caused, re-run flaky ones once, stop after 3 rounds
- **`full-review [pr]`** — `cold-review` in the background, a review with full project context, and `security-reviewer` when API, auth, account or image download code changes, merged into one report

### Design work (EGM plugin)

The [Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model) plugin (`egm@egm`) is enabled in `.claude/settings.json`.
Codex users install it once: `codex plugin marketplace add google/elephant-goldfish-model && codex plugin add egm@egm`.

Its skills are user-only, so the repo wraps them in skills agents can pick on their own:

- `design-brainstorm` — rough idea → brief
- `design-draft` — brief → design doc
- `design-review` — zero-context review of a design doc
- `design-drift` — design docs vs code

Typing `/egm:egm-brainstorm` etc. still works.

EGM artifact directory: docs/egm

## Verifying Changes

Before committing non-trivial changes, run `bash scripts/agent/verify.sh`. It stops any running dev server (a production build breaks it), runs `pnpm build`, starts a fresh dev server, generates a banner via `POST /api/banner/standard` for each username, stops the server, and prints `Verify: PASS` or `FAIL`.
For a quick iteration loop, use `bash scripts/agent/dev-start.sh` followed by `bash scripts/agent/img-test.sh`.

A pull request that changes UI files (`src/app/`, `src/components/`, `src/styles/`, `public/`, CSS) needs a `## Screenshots` section in its body: screenshots, the pages to check on the Vercel preview, or `n/a — <why>`. A hook refuses `gh pr create` without it.

## THB 2.0 branch

THB 2.0 (accounts + redesign) is built on the long-lived `thb2.0` branch and released with one PR `thb2.0` → `main`.

- 2.0 work: branch from `thb2.0` and open the PR with `gh pr create --base thb2.0`
- Fixes and non-UI work unrelated to 2.0: keep targeting `main`
- Never rebase `thb2.0`: to bring in `main`, branch from `thb2.0`, merge `main` into it, open the PR into `thb2.0` and merge it with a merge commit (a PR with `main` itself as its head can't pass the branch protection)
- The production Supabase database is shared: 2.0 schema changes are additive only (new tables, nullable columns)
- New pages go in `src/app/(app)/` and follow `DESIGN.md` (colors, type, layout, components). Pages with the site header and footer go in `src/app/(app)/(shell)/` and add `<SideDots content={…} />` with their content width; the header, footer, dots and menus live in `src/components/app/`.
  Content pages use `ContentPage` and `PageHeader` (frame, dots, title), long ones also `DocLayout` ("On this page" and the marker on the linked section). Unknown URLs render `src/app/global-not-found.js`

## Token-Saving References

Instead of asking for details, read these directly:

- Username validation rules → `src/utils/usernameValidation.js`
- Image validation logic → `src/utils/imageSafety.js` (server), `src/utils/imageValidation.js` (browser form)
- API endpoint patterns → `src/pages/api/banner/*.js`, `src/pages/api/account/*.js`, `src/pages/api/snowglobe/*.js`
- Component structure → `src/components/app/generator/BannerGenerator.js`
- Background configs → `src/data/banners.json`
- Where LinkedIn draws the photo over a banner → `src/banner/linkedInPlacements.js` (update it when LinkedIn changes its layout)

## Working Docs

The `docs/` folder contains two kinds of documents:

- **Feature notes** — plans, open questions, and migration steps for features currently in progress
- **Reference guides** — e.g. `docs/banner-components.md`, the full guide for banner components

Before starting work on an ongoing feature, look in `docs/` for an existing note about it.

---

## Banner Component Architecture

Banner code lives in `src/banner/`:

- `components/` holds reusable parts (background, counters, certifications, superbadges, stamps, company and sfdx-hardis parts…; list the folder for the full set)
- `renderers/` holds banner implementations (standardBanner.js, companyBanner.js)
- `procedural/` holds the procedural background styles (one file per style, the list shown in the forms in `styles.js`); the `procedural-style` skill explains how to add or change one

Every component exports `prepare*` (async: load assets, compute layout, return the prepared data with its `warnings` and `timings`), `render*` (draw to canvas) and `get*Warnings`; some add a getter the renderer needs (`get*Dimensions`, `get*Counts`, `get*Width`).
Renderers read `prepared.timings` directly and follow 3 phases: **prepare** (components in parallel via `Promise.all`) → **render** (sequential, for correct layering) → **collect** warnings and encode to base64.

> **Before writing banner code, read `docs/banner-components.md`** — full templates for new banner types and components, canvas best practices, and layout patterns.

### Common Pitfalls

1. **Always use default parameters**: `options = {}` prevents undefined errors
2. **Null-safe access**: `prepared?.width ?? 0` when reading dimensions
3. **Validate URLs**: Block private IPs, check protocols (SSRF protection)
4. **Check edge cases**: Division by zero when only 1 item exists
5. **Visual semantics**: expired certifications → grayscale; retired → 50% opacity
6. **Canvas**: new files use ES modules; canvas objects draw directly via `drawImage` at their own size, but go through `loadImage(await encodePng(canvas))` to be drawn smaller (a canvas scales down jagged); use CSS filters (`ctx.filter`) for grayscale, `getImageData`/`putImageData` only for per-pixel work

<!-- markdownlint-disable MD025 -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- markdownlint-enable MD025 -->
