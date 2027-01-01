# Accounts

Reference guide for user accounts: Supabase Auth with Google and GitHub, cookie sessions through `@supabase/ssr`. Each accounts PR keeps this page up to date.

## Rules

- **Auth never gates the core loop.** Typing a username, generating and downloading a banner stays anonymous.
- **Auth never slows or blocks banner generation.** The proxy skips every API route. `/api/banner/standard` only reads the session after the response is sent, to attribute the banner (see `banners`). The one exception: a request that asks for no watermark reads it before drawing, for 2 seconds at most (see [Banner without the watermark](#banner-without-the-watermark)).
- **OAuth only** (Google, GitHub). No passwords, no email login: the Email provider is disabled in Supabase Auth.
- **The browser never holds the service role key.** Signed-in reads and writes use the anon key with the user's session, under RLS.

## Supabase clients

| Where                             | Helper                                                   | Key          | Runs as                    |
| --------------------------------- | -------------------------------------------------------- | ------------ | -------------------------- |
| Server Components, Route Handlers | `getUser()` / `createSupabaseServerClient()`             | anon         | the signed-in user (RLS)   |
| Pages Router API routes           | `requireApiUser(req, res)` / `createSupabaseApiClient()` | anon         | the signed-in user (RLS)   |
| Client Components (public data)   | `supabaseBrowser` (`src/utils/supabaseBrowserClient.js`) | anon         | always anonymous           |
| Server analytics writes           | `src/utils/supabaseUtils.js`                             | service role | bypasses RLS (server only) |

The auth helpers live in `src/utils/auth/`. `getUser()` and `requireApiUser()` return `{ supabase, user }` and check the session against Supabase Auth: never trust the cookie alone. They return a null client and user when the Supabase env vars are missing.
Without a user, `requireApiUser()` has already sent the response: `401`, `429` over the `auth` limit below, or `503` when Supabase Auth is down or rate limiting (that says nothing about the session, so the browser keeps it).

`supabaseBrowser` stays a separate, anonymous client so the `announcement` and `generation_count` policies keep applying to signed-in users.

## Proxy

`src/proxy.js` (Next 16 renamed Middleware to Proxy) refreshes an expired session before a page renders, because Server Components cannot write cookies.

- `/account…` without a session cookie is redirected to `/login` here, and a Rewind link with capitals or an invalid name is redirected or answered 404: a page starts with its prerendered part, so what it finds out itself comes inside a `200` (see [Prerendered pages](#prerendered-pages)).
- Matcher: pages only. API routes, `/auth/signout`, `_next` files and static assets are excluded.
- Visitors without an `sb-<project-ref>-auth-token` cookie return straight away, with no Supabase call.
- With a session, the proxy only contacts Supabase Auth when the access token expires within 90 seconds or already did: `getClaims()` then refreshes it. Otherwise the page checks the user itself (`getUser()`), so a signed-in page load makes one call to Supabase Auth.
- A session revoked elsewhere (signed out on another device, account deleted) therefore keeps its cookies in the browser until the access token is about to expire. The pages show the visitor signed out in the meantime.
- Refreshes, here and in the API routes, share the `auth` rate limit (30/min/IP) with `/auth/callback`: Supabase Auth limits its token endpoint per IP, and every visitor reaches it through Vercel's. Over the limit, the page renders signed out and the browser keeps its cookies.

The session cookies are `HttpOnly` (and `Secure` in production): the session is only read on the server.

An API route that needs the user reads and refreshes the session itself with `requireApiUser(req, res)`. The account routes start with `requireAccountRequest(req, res, methods)` (`src/utils/auth/apiClient.js`), which checks in this order: the method (`405`), JSON for `POST` and `PUT` (`415`), the `account` rate limit, then the session.
The body is checked after, so a signed-out caller with an invalid body gets `401`, not `400`.

Work done after the response is sent (`waitUntil`) uses `getRequestUserIdWithoutRefresh(req)` instead: it verifies the access token from the cookie and never refreshes it. A refresh there would use up the single-use refresh token without being able to send the new cookies, signing the user out.
An expired access token gives `null`: the banner is then not linked to the account. The browser prevents it by calling `/api/account/me`, which renews the session (`src/components/app/renewSession.js`): shortly before it expires while the generator or "My banner" is open, and before "Regenerate banner". Only a `401` stops the renewal; after any other failure it tries again 60 seconds later.

## Auth routes

| Route                                           | What it does                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/login?next=`                                  | The sign-in page (Google and GitHub buttons). A signed-in visitor goes straight on to `next`. The header of the redesigned pages links to it, and shows the account menu (Sign out) once signed in                                                                                                                                                 |
| `GET /auth/login?provider=google\|github&next=` | Starts the OAuth flow (PKCE) and redirects to the provider                                                                                                                                                                                                                                                                                         |
| `GET /auth/callback`                            | Exchanges the code for a session cookie, then redirects to `next`                                                                                                                                                                                                                                                                                  |
| `POST /auth/link`                               | Adds Google or GitHub (form field `provider`) as a sign-in method of the signed-in account ("Connect" in the settings), then goes through `/auth/callback?link=<provider>` like a sign-in                                                                                                                                                          |
| `POST /auth/signout`                            | Signs out and redirects to `/`. The browser's session cookies always go, even when Supabase can't be asked                                                                                                                                                                                                                                         |
| `GET /api/account/me`                           | The signed-in user, what the header shows of them, their `profiles` row and when the session expires (renewed if needed), `401` when signed out. Rate limit `account` (60/min/IP)                                                                                                                                                                  |
| `POST /api/account/trailhead`                   | Claims a Trailhead username (JSON `{ username }`, looked up on Trailhead without cache): `400` bad format, `415` not JSON, `422` unknown or private profile, `503` Trailhead unavailable. Rate limit `account`                                                                                                                                     |
| `/api/account/verification`                     | `POST`: a code to add to the claimed Trailhead profile, `{ code }`. `PUT`: looks for it there, `{ verified }`. `410` code expired, `422` not found or private profile, `429` checked too often, `503` Trailhead unavailable. Rate limit `account`                                                                                                  |
| `POST /api/account/delete`                      | Deletes the signed-in account for good (JSON `{ confirm: 'delete' }`): the auth user, and by cascade its rows in the tables below; its `banners` rows stay, with `user_id` set to null. Its latest banner, its background images and its showcased banner are deleted from Blob in the same call. Clears the session cookies. Rate limit `account` |
| `POST /api/account/favorites`                   | Keeps a library background in the account, or drops it (JSON `{ background, favorite }`, `background` a `src` of `banners.json`). Returns the saved list, newest first. Rate limit `account`                                                                                                                                                       |
| `POST /api/account/setup`                       | Keeps a banner setup in place of the previous one (JSON `{ setup }`), `null` clears it. The other `preferences` stay. Returns the setup as saved. Rate limit `account`                                                                                                                                                                             |
| `GET /api/account/latest-banner`                | The image of the last banner made of the claimed profile (PNG): `404` when none is kept, `502` when Blob does not give it (8 seconds at most). Rate limit `account`                                                                                                                                                                                |
| `POST /api/account/notice`                      | Hides the out of date notice (JSON `{ banner, seen }`: the date of the last banner and the changes shown) until there is more to say. `400` invalid. Rate limit `account`                                                                                                                                                                          |
| `POST /api/account/star`                        | Checks the GitHub star now. Returns `{ starred, checked }`, `checked` false when GitHub gave no answer. `429` within 10 seconds of the previous check. Rate limit `account`                                                                                                                                                                        |
| `POST /api/account/sponsor`                     | Checks the GitHub sponsorship now. Returns `{ sponsor, checked }`, `sponsor` `{ monthly, oneTime }` (dollars or null) or null. The rest is as for the star                                                                                                                                                                                         |
| `GET /api/account/showcase`                     | What the toggle shows: `{ enabled, empty }`, `empty` when it is on with nothing to show yet. Rate limit `account`                                                                                                                                                                                                                                  |
| `POST /api/account/showcase`                    | Shows the last banner of the verified profile on the home page, or stops (JSON `{ enabled }`). Returns the same as `GET`. `400` invalid. To turn it on: `403` not verified, `503` not available. Rate limit `account`, and `standard` to turn it on                                                                                                |
| `POST /api/account/backgrounds`                 | Keeps one more background image (JSON `{ image }`, a data URL of exactly 1584 x 396). `201` `{ image: { id, version } }`, `400` invalid image, `409` at the limit. Rate limit `account`                                                                                                                                                            |
| `/api/account/backgrounds/<id>`                 | One kept image. `GET`: the JPEG, cached by the browser for 30 days when `?v=` is its current version. `PUT` `{ image }`: another image under the same id. `DELETE`. `404` when gone. Rate limit `account`                                                                                                                                          |

The account routes that take a body accept 16 KB at most, except the backgrounds ones: 2 MB, for the image.

The account pages (`/account`, `/account/banner`, `/account/favorites`, `/account/trailhead`, `/account/settings`) live in `src/app/(app)/(shell)/account/`. Each one calls `requireUser(path)`, which sends signed-out visitors to `/login` and back to that page; the layout can't, since it doesn't know the URL. They are `noindex` (`pageMetadata({ noindex: true })`) and stay out of the sitemap.

`next` only accepts a same-site path (`safeNextPath`), so the auth routes cannot become an open redirect. The providers they accept are `PROVIDER_IDS` (`src/utils/auth/providers.js`). A failed or cancelled login lands on `/login?error=1` (with `next` kept), which shows an error above the sign-in buttons.

## Prerendered pages

With Cache Components (`cacheComponents` in `next.config.mjs`), the pages are prerendered and served from the CDN; only what depends on the visitor is rendered on each request:

- **Header**: the account slot (`AccountSlot`, in `Suspense`, in a space as wide as "Sign in")
- **Home**: the form (`PersonalGenerator`), over an inert copy of the signed-out one. The banner strip (`Showcase`) is the same for everyone, so it is prerendered
- **Company, Gallery, Rewind**: favorites or username, as a promise that the client component reads with `useSettled()`
- **Account pages, login, personal Rewind links**: the whole page (`instant = false`)
- **404**: nothing. Vercel serves this page as a file, which Next only makes when all of it is prerendered: the browser fills the account slot from `/api/account/me` (`useAccount`)

Never read the session in a `'use cache'` function: its result is shared between visitors.

Data from another service (GitHub, Supabase) is read in a `'use cache'` function that also caches a failure, for a minute: a page whose data isn't cached can't be prerendered, so one failed request would fail the whole build.
Inside it, the request goes through `unstable_cache` and throws on a failure: a failed refresh then keeps the last good value instead of replacing it.

Next keeps the last pages of a tab with their state. `FreshVisit` makes a page start over on each visit: put it around any page with a form or a generated image.

## Two sign-in methods, one account

Google and GitHub with the same email are linked by Supabase on sign-in. With different emails, signing in with the other one would create a second, empty account: "Connect" in `/account/settings` links the missing one to the current account instead (`linkIdentity()`).
It needs **manual linking** turned on in the Supabase project (Authentication settings). The user comes back to `/account/settings`, with `?link=…&provider=…` when it did not work:

- `taken`: this Google or GitHub account already has a THB account. Nothing is merged
- `cancelled`: refused at the provider
- `failed`: anything else, manual linking turned off included

The trigger on `auth.identities` fills `github_username` as for a sign-in.

A signed-in user without a Trailhead username is offered to save the one of the banner they just made, in one line below it (`KeepUsername`). Nothing shows once a username is saved.

## Tables

### `profiles`

One row per user, created by the `on_auth_user_created` trigger when the user first signs in.

| Column                | Type        | Written by                                                                                                    |
| --------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| `id`                  | uuid, PK    | trigger (FK `auth.users`, cascade on delete)                                                                  |
| `trailhead_username`  | text        | `POST /api/account/trailhead`                                                                                 |
| `th_user_id`          | text        | `POST /api/account/trailhead`, from the profile (see below)                                                   |
| `th_verified_at`      | timestamptz | `PUT /api/account/verification` (see below)                                                                   |
| `github_username`     | text        | trigger on `auth.identities` (GitHub sign-in, link, unlink)                                                   |
| `preferences`         | jsonb       | the user (a JSON object, 16 KB max)                                                                           |
| `favorites`           | text[]      | the user (16 KB max)                                                                                          |
| `email_notifications` | boolean     | the user                                                                                                      |
| `has_starred`         | boolean     | server, after the star check (null: never checked)                                                            |
| `star_checked_at`     | timestamptz | server, after the star check                                                                                  |
| `sponsor_monthly`     | integer     | server, after the sponsor check: dollars a month (null: no monthly sponsorship, 0: tier unknown)              |
| `sponsor_one_time`    | integer     | server, after the sponsor check: dollars of a one-time payment of the last year (null: none, 0: tier unknown) |
| `sponsor_checked_at`  | timestamptz | server, after the sponsor check                                                                               |
| `created_at`          | timestamptz | default                                                                                                       |
| `updated_at`          | timestamptz | `profiles_set_updated_at` trigger                                                                             |

`favorites` holds `src` values of `banners.json`, newest first. Users can write any text there, so read it through `knownFavorites()` (`src/utils/account/favorites.js`).

`preferences.setup` is the saved banner setup: plain options with the field names of `/api/banner/standard`, never an uploaded image: a background kept in the account is saved as its id (`keptBackgroundId`).
Users can write any JSON there, so read it through `readSetup()` (`src/utils/bannerSetup.js`): an option that is missing, unknown or no longer offered takes its default. `getProfile()` (`src/utils/account/profile.js`) reads the whole row once per request, already cleaned.

`preferences.dismissedNotice` is the out of date notice the user closed: `{ banner, seen: { certifications, superbadges, badges, rank } }`. Read it through `readNews()` (`src/utils/account/bannerNews.js`).

Write to `preferences` with `updatePreferences()` (`src/utils/account/preferences.js`), which keeps the other keys.

RLS, owner only: a user can read their own row and update only `preferences`, `favorites` and `email_notifications` (column grants). Every other column is written server-side, so a user cannot mark their own profile as verified. `anon` has no access.

`github_username` comes from the GitHub identity data, which users cannot edit (unlike `user_metadata`), so the star and sponsor checks can trust it.

`th_user_id` is the profile `id` returned by the Trailhead profile API: the user's ID in the Trailblazer identity org. Usernames can change, the ID does not, so a claimed profile is matched on it. Several accounts may claim the same profile until one verifies it: a partial unique index allows only one verified owner per `th_user_id`.

Usernames are never updated automatically: the Trailhead API only looks profiles up by username, so a rename is learned when the user claims the new one. A claim with the same `th_user_id` is the same profile and keeps `th_verified_at`; a claim of another profile clears it.

### `banners`

Analytics row per generated banner (service role writes). `th_user_id` is the Trailhead user ID of the banner's profile. `user_id` (nullable, FK `auth.users`, set null on delete) is the THB account that generated the banner: filled by `/api/banner/standard` when the request carries a valid, unexpired session, null otherwise.

The account overview reads this table with the service role (`src/utils/account/accountData.js`), always filtered on the session's user ID: the total, the days with banners, and the last banner of the claimed profile. Only banners made while signed in, on the same environment (`source_env`), are counted.
The total and the days include banners made for other profiles (a colleague's); the last banner is the one of the claimed profile only.

### `progress_snapshots`

One row per account, Trailhead profile and UTC day: the figures behind "Your progress".

| Column                                                        | Type     | Written by                                                         |
| ------------------------------------------------------------- | -------- | ------------------------------------------------------------------ |
| `user_id`                                                     | uuid, PK | `/api/banner/standard` (FK `auth.users`, cascade on delete)        |
| `th_user_id`                                                  | text, PK | `/api/banner/standard`                                             |
| `taken_on`                                                    | date, PK | `/api/banner/standard`, the UTC day                                |
| `badges`, `superbadges`, `certifications`, `points`, `trails` | integer  | `/api/banner/standard`; certifications neither expired nor retired |
| `rank`, `agentblazer`                                         | text     | `/api/banner/standard`; the level's title                          |

Written after the response with the service role (`src/utils/account/recordProgress.js`), only for the claimed profile, and only the figures that banner loaded: a missing one stays null, or as an earlier banner of the day left it.
Once the account verifies its profile, the banners made for it before, by anyone, are added too (`src/utils/account/pastProgress.js`): live site only, one row per day, and a day that already has a row stays as it is.
`banners` saves a figure that was not loaded as 0, so a 0 is left out. Its older rows have no rank: it is worked out from the points and badges (`rankFor`).
Its rows from before `th_user_id` was stored are matched on the username: they miss the banners made under an earlier username, and include those of someone who had this username before. The table has no environment column, so banners made while signed in on a preview or local site write to the same rows as the live site.

RLS, owner only: a user can read their own rows and write none. `anon` has no access.

### `account_backgrounds`

One row per background image a user keeps.

| Column       | Type        | Written by                                                            |
| ------------ | ----------- | --------------------------------------------------------------------- |
| `id`         | uuid, PK    | `/api/account/backgrounds`; stays the same when the image is replaced |
| `user_id`    | uuid        | `/api/account/backgrounds` (FK `auth.users`, cascade on delete)       |
| `slot`       | smallint    | `/api/account/backgrounds`: 1 to 5, unique per user                   |
| `url`        | text        | `/api/account/backgrounds`: the file in Blob                          |
| `created_at` | timestamptz | default                                                               |
| `updated_at` | timestamptz | `/api/account/backgrounds`; the image's version in the browser        |

RLS, owner only: a user can read their own rows except `url` (column grants), and write none. `anon` has no access.

### `showcased_banners`

One row per account that has "Showcase your banner" on. Turned off, the row goes once its files are deleted.

| Column             | Type        | Written by                                                              |
| ------------------ | ----------- | ----------------------------------------------------------------------- |
| `user_id`          | uuid, PK    | server (FK `profiles`, cascade on delete)                               |
| `th_user_id`       | text        | server: the verified profile when the toggle was turned on              |
| `enabled`          | boolean     | server: the toggle. False: files still to delete                        |
| `folder`           | uuid        | default: the folder of the account's files in Blob                      |
| `image_url`        | text        | server: the file shown, null when there is nothing to show              |
| `image_updated_at` | timestamptz | server: when the last change started (a drawing, a removal, the toggle) |
| `created_at`       | timestamptz | default                                                                 |

### `showcase_blocked`

The Trailhead profiles kept off the home page, whatever account claims them. A row stays when the account is deleted, as the Legal page says.

| Column       | Type        | Written by          |
| ------------ | ----------- | ------------------- |
| `th_user_id` | text, PK    | by hand in Supabase |
| `created_at` | timestamptz | default             |

RLS, server only: users and `anon` have no access to these two tables.
Without them, the site works and turning the toggle on answers with an error.

## Profile verification

Anyone can claim any username. On `/account/trailhead`, a user can prove the profile is theirs: Trailhead has no login for other sites, so they add a code to the company name of their profile, one of the few fields it shows publicly (`VerifyProfile`, `src/utils/account/verification.js`).

- `POST /api/account/verification` gives the code. It is kept in Redis until 15 minutes after it was last shown or checked (`/account/trailhead` page load, "Get a code", "Check"), tied to the account and to `th_user_id`; asking again gives the same one. Without Redis, profiles can't be verified
- `PUT` reads the profile from Trailhead, never from the cache, and checks that its `id` is still `th_user_id` and that the company name contains the code. An edit shows there within seconds. One check at a time per account, 3 seconds apart, on top of the `account` limit
- Then the past banners are added to the progress, `th_verified_at` is set, and the code is deleted. A failure on the way leaves the code valid, to check again
- One verified owner per Trailhead profile: a new proof takes it from the previous account, which keeps the progress it has
- The showcase is off after a verification, for both accounts (see [Showcase](#showcase))

## Generator when signed in

`getGeneratorStart()` (`src/utils/generatorStart.js`) decides how the home page opens: the claimed username and the saved setup, then what the link asks for (`?bg=`, `?procedural=`, `?preset=` from the gallery; unknown values are ignored). A background replaces only the background of the saved setup.

While the page renders, and without delaying it, `warmBannerData()` puts the Trailhead data of that username in the Redis cache, so the first banner is faster. It runs on a visit, at most every 5 minutes, rather than at sign-in: a session lasts for weeks, the cache 15 to 30 minutes.

A visitor who follows "Sign in to keep this setup" leaves with the setup in `sessionStorage`. Back on the generator, it fills the form and is saved if the account has no setup yet.
"Sign in to keep this image", under an uploaded background, brings back the setup without saving it. Both links bring the uploaded image back too, as the cropper showed it, ready for "Keep in my account".

The Rewind page opens with the claimed username in its field.

## Out of date notice

`/account` and the home page say what changed on the claimed profile since its last banner: a new rank, certifications, superbadges, other badges (`bannerNews.js` and `outdatedBanner.js` in `src/utils/account/`).

- Only what that banner shows is compared. Lower counts and expired certifications are not news, nor are retired ones unless that banner includes them
- A certification counts when the banner did not have it and it is dated at most 7 days before the banner: it can reach Trailhead late
- No extra Trailhead call. The home page uses the answers of `warmBannerData()` and the cache, so it shows no notice without Redis. `/account` uses the data its overview reads
- What a new banner would read from the cache comes first, so regenerating always clears the notice. It can then appear up to 30 minutes after the change
- Dismissed, it stays hidden until there is more to say, or a newer banner

"Regenerate banner" makes the last banner again. One made with an uploaded image that is not in the account can't be: the link goes to My banner instead.

## My banner

`/account/banner` (`SetupEditor`) shows the options with a live preview of the banner. "Save and generate" keeps them in `preferences.setup` and generates the banner; "Generate banner" leaves the saved setup alone.
Both go through `/api/banner/standard`, so each counts as a generation and becomes the latest banner. It opens with the saved setup, or with the options of the latest banner (`?edit=latest`, the "Edit" button of the overview). An account without a Trailhead username gets the field to add it instead.

The home page has the same screen (`BannerWorkspace`, `useStandardBanner`) without the live preview: the banner only changes on "Generate banner". Signed in, it has "Save and generate" too.

The preview comes from `POST /api/banner/preview`, for signed-in users only: same body as `/api/banner/standard`, a half-size image back, nothing logged. Its rate limit is `preview` (90/min/IP); a preview that needs Trailhead data not in the cache also uses the `standard` limit.

## Latest banner

When a signed-in user generates a banner of the claimed profile (or has not claimed one yet), its image is kept after the response, in Vercel Blob (`src/utils/account/latestBannerImage.js`): `account-banners/<account>-<environment>-<th_user_id>-<random>.<preview>.png`.
The preview is a copy of about 100 bytes, shown blurred while the image loads.
Each new one deletes the previous, so there is one per account (and per environment). It expires after 90 days. Each step (upload, cleanup) gives up on Blob after 8 seconds. Previews, company banners and banners of someone else's profile are not kept.

The Blob store is public, so the file name has a random part and the URL never leaves the server: the browser gets the image from `/api/account/latest-banner`, which checks the session: the PNG for the download and the full-screen view, or a lighter WebP (`?w=`) for the page.

"Regenerate banner" makes the same banner again with today's Trailhead data, from the options in `banners.thb_options`. It goes through `/api/banner/standard`, so it counts as a generation and becomes the latest banner. A banner made with an uploaded image can't be regenerated, unless that image is kept in the account.

The account pages wait at most 2 seconds for Blob, then show without the image.

Deleting the account in the settings deletes its images first, and once more after, for a banner that was being made meanwhile. A user deleted from the Supabase dashboard leaves theirs until it expires.

## Showcase

"Showcase your banner" on `/account/trailhead`, for verified profiles only, is the one opt-in to have a banner on the home page (`showcase.js` and `showcaseImage.js` in `src/utils/account/`).

- **What is shown**: the newest banner of the verified profile, when its background is from the library, procedural or a solid color. A newest banner with an uploaded, kept or linked image takes the previous one off
- **Never the user's file**: the server draws the banner again from its options cleaned by `readSetup()`, at half size, and checks that the profile drawn is the verified one. No image given in a request can reach the home page
- **When**: when the toggle is turned on, and after each banner of that profile made while signed in, after the response
- **File**: each drawing has its own, `showcase/<folder>/<start time>-<random>.webp`. Once uploaded, it is shown only if the showcase is still on for this profile and nothing newer changed it; then the older files are deleted. Otherwise the drawing deletes its own. Files expire after 90 days
- **Off**: with the toggle, when another profile is claimed, when another account verifies the profile, and when the account is deleted. The files are deleted each time
- **When Blob fails**: the showcase is off all the same, and the row stays with `enabled` false. The files are deleted on the next banner made while signed in, change of the toggle or visit of `/account/trailhead`. Only the deletion of the account stops there, to try again
- **Blocked**: the files are deleted on the next banner or change of the toggle. The user is not told
- A user deleted from the Supabase dashboard leaves the file in Blob, where nothing shows it, until it expires
- The row has no environment, like `progress_snapshots`: a banner made while signed in on a preview site replaces the one on the live site

`getShowcasedMembers()` (`src/utils/showcasedBanners.js`) gives the home page at most 12 members a week, the same for everyone: they are sorted by a hash of the week (from Monday, UTC) and the account. Below 6 members, the strip shows the gallery examples after them. The browser starts the strip at a random banner on each visit, so the last ones are seen too.
It leaves out blocked profiles and images drawn more than 90 days ago, checks again that the profile is verified and the same, and only the username and the image leave the server. It is cached, so a banner can stay listed for a few minutes after it is removed: its image is gone, and the page drops it.

## GitHub star

An account whose linked GitHub user starred the repository can keep 5 background images instead of 2 (`src/utils/account/githubStar.js`). Nobody is asked for a GitHub permission.

- Source: the repository's stargazers, read with `GITHUB_TOKEN` and kept 10 minutes in Redis for all accounts. GitHub only gives that list to people who work on the repository. Without it: the user's public list of stars
- Checked after a sign-in, when GitHub is linked, and with "Check again" (without the cached list), offered until a star is found. Otherwise the stored answer is good for 24 hours, then checked again after the settings page is sent, or when an upload needs it
- Without an answer from GitHub, the last known one stays. Unlinking GitHub, or linking another account, drops it
- The server enforces the limit on each upload. When a star is removed, the images stay, but none can be added past 2

## GitHub Sponsors

The settings show whether the account's linked GitHub user sponsors nabondance, and at which level (`src/utils/account/githubSponsor.js`). Any level gives a [banner without the watermark](#banner-without-the-watermark).

- Source: the sponsorships nabondance receives, past and private ones included, read with `GITHUB_TOKEN` and kept 10 minutes in Redis for all accounts. GitHub only gives them to a classic token of nabondance with the `read:user` scope. Without it, nothing is checked
- A monthly sponsorship counts while GitHub says it is active, a one-time payment for a year. An account can have both; with several of the same kind, the highest amount counts
- The total a user ever paid is not stored: GitHub's own (`lifetimeReceivedSponsorshipValues`) comes back empty, without an error, with `read:user`
- Organizations that sponsor are ignored
- When GitHub hides a sponsorship from the token and the user is not among the others, there is no answer: the stored one stays
- Private sponsors: the list never leaves the server, and only the account itself sees its sponsorship
- Checked at the same times as the star, with the same rules when GitHub doesn't answer or the GitHub account changes (`githubCheck.js`). An answer older than 24 hours is also checked again after a banner or a preview that asked for no watermark
- The Sponsors page does not use it: its list is `src/data/sponsors.json`, by hand

## Banner without the watermark

A sponsor can remove the "thb.nabondance.me" watermark from their own banner: "Remove the watermark", at the end of the Background tab, off by default and kept in the setup (`displayWatermark: false`).

- The server decides for each banner and each preview (`readWatermarkAccess()` in `src/utils/account/watermark.js`): signed in, sponsor, profile verified, and the Trailhead user ID of the banner is the verified one. Otherwise the watermark stays, and `/api/banner/standard` says so in one warning
- `displayWatermark` in the request only asks. The renderer never reads it: the decision reaches it apart from the options, which are the body of the request
- Only a request that asks reads the session before drawing. A failure, or no answer in 2 seconds, keeps the watermark and never fails the banner
- That request refreshes an expired session itself (`findApiUser()`), unlike the others, and its user is reused to attribute the banner: once refreshed, the cookie of the request is out of date
- When the sponsorship ends, the watermark is back after the next check: one banner can still go without it. The option is then locked, and the saved choice stays in the setup without effect
- The company banner and the banners of other profiles always have it
- The pages show the option on My banner and, signed in, on the home page. It is locked, with a link to what is missing, until `watermarkPerk()` says `ready`

## Own background images

"Keep in my account" (Background tab, Upload) saves the image as the cropper shows it. The browser crops it and sends only the result; the server draws it again as a JPEG of 1584 x 396, so nothing else the file holds is stored. For the personal banner only.

The files are in Vercel Blob, like the latest banner: `account-backgrounds/<account>-<random>.jpg`, without expiry. The store is public, so the name has a random part and the URL never leaves the server: the browser gets the image from `/api/account/backgrounds/<id>`, which checks the session.

A setup refers to the image by its id. The browser loads it and sends it to `/api/banner/standard` like any upload, so making a banner never waits for the session. When the image was deleted, the default background takes its place.

After each change, files of the account without a row and older than 10 minutes are deleted. Deleting the account deletes its files and rows before the user, and once more after. A user deleted from the Supabase dashboard leaves the files in Blob, where they never expire: delete `account-backgrounds/<account>-*` by hand.

## LinkedIn photo

"Show LinkedIn photo" draws the provider's photo over the banner, in the browser only. The shell layout gives it as a promise (`LinkedInPhotoContext`), so no page waits for it. The positions are in `src/banner/linkedInPlacements.js`, shared with the banner renderers.

## Profile photo

The header and the account pages show the provider's photo, or the initials when there is none or it fails to load. The URL comes from `user_metadata`, which a user can edit, so `displayUser()` only keeps text values, and photos on the providers' own hosts. The photos are small already and skip the image optimizer.

## Testing locally

1. `bash scripts/agent/dev-start.sh` on port 3000 (`http://localhost:3000/**` is in the Supabase redirect allowlist).
2. Open `/login`, continue with GitHub, accept, and you land back on `/` (or on the page given in `?next=`).
3. Open `/api/account/me`: it returns your user and profile.
4. Sign out from the browser console: `fetch('/auth/signout', { method: 'POST' })`.
