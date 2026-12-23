# Accounts

Reference guide for user accounts: Supabase Auth with Google and GitHub, cookie sessions through `@supabase/ssr`. Each accounts PR keeps this page up to date.

## Rules

- **Auth never gates the core loop.** Typing a username, generating and downloading a banner stays anonymous.
- **Auth never slows or blocks banner generation.** The proxy skips every API route. `/api/banner/standard` only reads the session after the response is sent, to attribute the banner (see `banners`).
- **OAuth only** (Google, GitHub). No passwords, no email login: the Email provider is disabled in Supabase Auth.
- **The browser never holds the service role key.** Signed-in reads and writes use the anon key with the user's session, under RLS.

## Supabase clients

| Where                             | Helper                                                   | Key          | Runs as                    |
| --------------------------------- | -------------------------------------------------------- | ------------ | -------------------------- |
| Server Components, Route Handlers | `getUser()` / `createSupabaseServerClient()`             | anon         | the signed-in user (RLS)   |
| Pages Router API routes           | `requireApiUser(req, res)` / `createSupabaseApiClient()` | anon         | the signed-in user (RLS)   |
| Client Components (public data)   | `supabaseBrowser` (`src/utils/supabaseBrowserClient.js`) | anon         | always anonymous           |
| Server analytics writes           | `src/utils/supabaseUtils.js`                             | service role | bypasses RLS (server only) |

The auth helpers live in `src/utils/auth/`. `getUser()` and `requireApiUser()` return `{ supabase, user }` and check the session against Supabase Auth: never trust the cookie alone. They return a null client and user when the Supabase env vars are missing. Without a user, `requireApiUser()` has already sent the response (`401`, or `429` over the `auth` limit below).

`supabaseBrowser` stays a separate, anonymous client so the `announcement` and `generation_count` policies keep applying to signed-in users.

## Proxy

`src/proxy.js` (Next 16 renamed Middleware to Proxy) refreshes an expired session before a page renders, because Server Components cannot write cookies.

- Matcher: pages only. API routes, `/auth/signout`, `_next` files and static assets are excluded.
- Visitors without an `sb-<project-ref>-auth-token` cookie return straight away, with no Supabase call.
- With a session, `getClaims()` refreshes it if needed. The project still uses the legacy symmetric JWT secret, so this is a call to Supabase Auth on each page request of a signed-in user. Moving the project to asymmetric JWT signing keys makes it a local check.
- Refreshes, here and in the API routes, share the `auth` rate limit (30/min/IP) with `/auth/callback`: Supabase Auth limits its token endpoint per IP, and every visitor reaches it through Vercel's. Over the limit, the page renders signed out and the browser keeps its cookies.

The session cookies are `HttpOnly` (and `Secure` in production): the session is only read on the server.

An API route that needs the user reads and refreshes the session itself with `requireApiUser(req, res)`.

Work done after the response is sent (`waitUntil`) uses `getRequestUserIdWithoutRefresh(req)` instead: it verifies the access token from the cookie and never refreshes it. A refresh there would use up the single-use refresh token without being able to send the new cookies, signing the user out. An expired access token gives `null`: the banner is then not linked to the account. The browser prevents it by calling `/api/account/me`, which renews the session (`src/components/app/renewSession.js`): shortly before it expires while the generator or "My banner" is open, and before "Regenerate banner".

## Auth routes

| Route                                           | What it does                                                                                                                                                                                                                                                       |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/login?next=`                                  | The sign-in page (Google and GitHub buttons). A signed-in visitor goes straight on to `next`. The header of the redesigned pages links to it, and shows the account menu (Sign out) once signed in                                                                 |
| `GET /auth/login?provider=google\|github&next=` | Starts the OAuth flow (PKCE) and redirects to the provider                                                                                                                                                                                                         |
| `GET /auth/callback`                            | Exchanges the code for a session cookie, then redirects to `next`                                                                                                                                                                                                  |
| `POST /auth/link`                               | Adds Google or GitHub (form field `provider`) as a sign-in method of the signed-in account ("Connect" in the settings), then goes through `/auth/callback?link=<provider>` like a sign-in                                                                          |
| `POST /auth/signout`                            | Signs out and redirects to `/`. The browser's session cookies always go, even when Supabase can't be asked                                                                                                                                                         |
| `GET /api/account/me`                           | The signed-in user, their `profiles` row and when the session expires (renewed if needed), `401` when signed out. Rate limit `account` (60/min/IP)                                                                                                                 |
| `POST /api/account/trailhead`                   | Claims a Trailhead username (JSON `{ username }`, looked up on Trailhead without cache): `400` bad format, `415` not JSON, `422` unknown or private profile, `503` Trailhead unavailable. Rate limit `account`                                                     |
| `POST /api/account/delete`                      | Deletes the signed-in account for good (JSON `{ confirm: 'delete' }`): the auth user, and by cascade its `profiles` row; its `banners` rows stay, with `user_id` set to null. Its latest banner image is deleted. Clears the session cookies. Rate limit `account` |
| `POST /api/account/favorites`                   | Keeps a library background in the account, or drops it (JSON `{ background, favorite }`, `background` a `src` of `banners.json`). Returns the saved list, newest first. Rate limit `account`                                                                       |
| `POST /api/account/setup`                       | Keeps a banner setup in place of the previous one (JSON `{ setup }`), `null` clears it. Returns the setup as saved. Rate limit `account`                                                                                                                           |
| `GET /api/account/latest-banner`                | The image of the last banner made of the claimed profile (PNG): `404` when none is kept. Rate limit `account`                                                                                                                                                      |

The account pages (`/account`, `/account/banner`, `/account/favorites`, `/account/trailhead`, `/account/settings`) live in `src/app/(app)/(shell)/account/`. Each one calls `requireUser(path)`, which sends signed-out visitors to `/login` and back to that page; the layout can't, since it doesn't know the URL. They are `noindex` and stay out of the sitemap.

`next` only accepts a same-site path (`safeNextPath`), so the auth routes cannot become an open redirect. A failed or cancelled login lands on `/login?error=1` (with `next` kept), which shows an error above the sign-in buttons.

## Two sign-in methods, one account

Google and GitHub with the same email are linked by Supabase on sign-in. With different emails, signing in with the other one would create a second, empty account: "Connect" in `/account/settings` links the missing one to the current account instead (`linkIdentity()`). It needs **manual linking** turned on in the Supabase project (Authentication settings). The user comes back to `/account/settings`, with `?link=…&provider=…` when it did not work:

- `taken`: this Google or GitHub account already has a THB account. Nothing is merged
- `cancelled`: refused at the provider
- `failed`: anything else, manual linking turned off included

The trigger on `auth.identities` fills `github_username` as for a sign-in.

A signed-in user without a Trailhead username is offered to save the one of the banner they just made, in one line below it (`KeepUsername`). Nothing shows once a username is saved.

## Tables

### `profiles`

One row per user, created by the `on_auth_user_created` trigger when the user first signs in.

| Column                | Type        | Written by                                                  |
| --------------------- | ----------- | ----------------------------------------------------------- |
| `id`                  | uuid, PK    | trigger (FK `auth.users`, cascade on delete)                |
| `trailhead_username`  | text        | `POST /api/account/trailhead`                               |
| `th_user_id`          | text        | `POST /api/account/trailhead`, from the profile (see below) |
| `th_verified_at`      | timestamptz | server, after the ownership check                           |
| `github_username`     | text        | trigger on `auth.identities` (GitHub sign-in, link, unlink) |
| `preferences`         | jsonb       | the user (a JSON object, 16 KB max)                         |
| `favorites`           | text[]      | the user (16 KB max)                                        |
| `email_notifications` | boolean     | the user                                                    |
| `created_at`          | timestamptz | default                                                     |
| `updated_at`          | timestamptz | `profiles_set_updated_at` trigger                           |

`favorites` holds `src` values of `banners.json`, newest first. Users can write any text there, so read it through `knownFavorites()` (`src/utils/account/favorites.js`).

`preferences.setup` is the saved banner setup: plain options with the field names of `/api/banner/standard`, never an uploaded image. Users can write any JSON there, so read it through `readSetup()` (`src/utils/bannerSetup.js`): an option that is missing, unknown or no longer offered takes its default. `getProfile()` (`src/utils/account/profile.js`) reads the whole row once per request, already cleaned.

RLS, owner only: a user can read their own row and update only `preferences`, `favorites` and `email_notifications` (column grants). Every other column is written server-side, so a user cannot mark their own profile as verified. `anon` has no access.

`github_username` comes from the GitHub identity data, which users cannot edit (unlike `user_metadata`), so star-gated perks can trust it.

`th_user_id` is the profile `id` returned by the Trailhead profile API: the user's ID in the Trailblazer identity org. Usernames can change, the ID does not, so a claimed profile is matched on it. Several accounts may claim the same profile until one verifies it: a partial unique index allows only one verified owner per `th_user_id`.

Usernames are never updated automatically: the Trailhead API only looks profiles up by username, so a rename is learned when the user claims the new one. A claim with the same `th_user_id` is the same profile and keeps `th_verified_at`; a claim of another profile clears it.

### `banners`

Analytics row per generated banner (service role writes). `th_user_id` is the Trailhead user ID of the banner's profile. `user_id` (nullable, FK `auth.users`, set null on delete) is the THB account that generated the banner: filled by `/api/banner/standard` when the request carries a valid, unexpired session, null otherwise.

The account overview reads this table with the service role (`src/utils/account/accountData.js`), always filtered on the session's user ID: the total, the days with banners, and the last banner of the claimed profile. Only banners made while signed in are counted. "New since your last banner" lists the certifications dated on or after that banner's day that it did not show; banners of other profiles (a colleague's) are ignored.

## Generator when signed in

`getGeneratorStart()` (`src/utils/generatorStart.js`) decides how the home page opens: the claimed username and the saved setup, then what the link asks for (`?bg=`, `?procedural=`, `?preset=` from the gallery; unknown values are ignored). A background replaces only the background of the saved setup.

After the page is sent, `warmBannerData()` puts the Trailhead data of that username in the Redis cache, so the first banner is faster. It runs on each visit rather than at sign-in: a session lasts for weeks, the cache 15 to 30 minutes.

A visitor who follows "Sign in to keep this setup" leaves with the setup in `sessionStorage`. Back on the generator, it fills the form and is saved if the account has no setup yet.

## My banner

`/account/banner` (`SetupEditor`) shows the options with a live preview of the banner. "Save and generate" keeps them in `preferences.setup` and generates the banner; "Generate banner" leaves the saved setup alone. Both go through `/api/banner/standard`, so each counts as a generation and becomes the latest banner. It opens with the saved setup, or with the options of the latest banner (`?edit=latest`, the "Edit" button of the overview). An account without a Trailhead username gets the field to add it instead.

The home page has the same screen (`BannerWorkspace`, `useStandardBanner`) without the live preview: the banner only changes on "Generate banner". Signed in, it has "Save and generate" too.

The preview comes from `POST /api/banner/preview`, for signed-in users only: same body as `/api/banner/standard`, a half-size image back, nothing logged. Its rate limit is `preview` (90/min/IP); a preview that needs Trailhead data not in the cache also uses the `standard` limit.

## Latest banner

When a signed-in user generates a banner of the claimed profile (or has not claimed one yet), its image is kept after the response, in Vercel Blob (`src/utils/account/latestBannerImage.js`): `account-banners/<account>-<environment>-<th_user_id>-<random>.png`. Each new one deletes the previous, so there is one per account (and per environment). It expires after 90 days. Previews, company banners and banners of someone else's profile are not kept.

The Blob store is public, so the file name has a random part and the URL never leaves the server: the browser gets the image from `/api/account/latest-banner`, which checks the session.

"Regenerate banner" makes the same banner again with today's Trailhead data, from the options in `banners.thb_options`. It goes through `/api/banner/standard`, so it counts as a generation and becomes the latest banner. A banner made with an uploaded image can't be regenerated: that image is not kept on its own.

The account pages wait at most 2 seconds for Blob, then show without the image.

Deleting the account in the settings deletes its images first, and once more after, for a banner that was being made meanwhile. A user deleted from the Supabase dashboard leaves theirs until it expires.

## Profile photo

The header and the account pages show the provider's photo, or the initials when there is none or it fails to load. The URL comes from `user_metadata`, which a user can edit, so `displayUser()` only keeps text values, and photos on the providers' own hosts. The photos are small already and skip the image optimizer.

## Testing locally

1. `bash scripts/agent/dev-start.sh` on port 3000 (`http://localhost:3000/**` is in the Supabase redirect allowlist).
2. Open `/login`, continue with GitHub, accept, and you land back on `/` (or on the page given in `?next=`).
3. Open `/api/account/me`: it returns your user and profile.
4. Sign out from the browser console: `fetch('/auth/signout', { method: 'POST' })`.
