# Trailhead Banner design system

The visual rules for the pages in `src/app/(app)/` (Tailwind v4 + shadcn/ui). The tokens live in `src/styles/app.css`; this file says how to use them.

## 1. Atmosphere

A free tool first. The home page is a field, a button and the result, like Have I Been Pwned: no marketing hero, no dashboard. Calm and clean, with a little character from the logo colors, the Anta typeface and the purple dots in the page margins.

- Light: a cool off-white page, white cards, deep navy text
- Dark: "ink", a near-black with a hint of blue, never pure black
- Both themes are designed separately; neither is the other inverted

## 2. Colors

| Role                | Token                          | Light                 | Dark                 | Use                                                                           |
| ------------------- | ------------------------------ | --------------------- | -------------------- | ----------------------------------------------------------------------------- |
| Page                | `background`                   | `#f3f7fa`             | `#0a0d12`            | Page background                                                               |
| Text                | `foreground`                   | `#0b2a45`             | `#eef2f6`            | Body text, headings, links                                                    |
| Surface             | `card`, `popover`              | `#fff`                | `#121720`            | Cards, panels, menus, inputs                                                  |
| Subtle surface      | `muted`, `secondary`, `accent` | `#e7f0f6`             | `#1a202b`            | Tab lists, hovers, selected rows                                              |
| Secondary text      | `muted-foreground`             | `#4d6175`             | `#9aa6b4`            | Hints, summaries, captions                                                    |
| Action (logo blue)  | `primary`                      | `#009edb`             | `#009edb`            | Buttons, switches, selected states                                            |
| Text on action      | `primary-foreground`           | `#04131d`             | `#04131d`            | Button labels: ink, never white                                               |
| Purple, text        | `brand`, `ring`                | `#8a00c4`             | `#bf49f0`            | Purple text and icons, the focus ring                                         |
| Purple, decoration  | `logo`                         | `#8a00c4`             | `#8a00c4`            | Dots, logo glow                                                               |
| Third color (coral) | `highlight`                    | `#ff7a59`             | `#ff7a59`            | Small accents only: "New" chip, icon tiles, the GitHub star and sponsor heart |
| Rewind accent       | `rewind`                       | `#247b47`             | `#2e9e5b`            | The Rewind page only (the green of the globe's "2026")                        |
| Lines               | `border` / `input`             | `#d6e3ec` / `#c3d5e2` | white 9% / white 16% | Dividers, card and field borders                                              |
| Error               | `destructive`                  | `#ba0517`             | `#ff6b6b`            | Errors only; never coral                                                      |
| Success, warning    | `success`, `warning`           | `#2e844a`, `#dd7a01`  | same                 | Status messages                                                               |

Use the Tailwind names (`bg-primary`, `text-brand`, `bg-logo`, `text-muted-foreground`...), never raw hex values in components.

### Contrast rules

- Button labels are ink `#04131d` on the logo blue (6.2:1). White on the logo blue is 3.0:1: don't
- Blue text on the light page is 2.8:1: links are `foreground` text with a `primary` underline, not blue text
- Purple text: `text-brand` reads in both themes (6.8:1 in light; the lighter `#bf49f0` in dark, 5:1 on the page, 4.6:1 on cards). The logo purple is 2.7:1 on ink: in dark it is decoration only (`logo`); the focus ring takes the lighter shade (3:1 at least for focus indicators)
- Coral is 2.4:1 on the light page: never text in light. A darker coral (`#d9482a`) if text is ever needed there

## 3. Typography

- **Inter** (`font-sans`, the default): all body text, forms, buttons
- **Anta** (`font-brand`): the brand name, the whole header, page titles, the counter number, release versions (the 404 is the same font, drawn in dots). Never for body text or small labels
- Page titles: Anta, `text-4xl` on phones, `text-5xl` from `sm`, `text-balance` (no lone last word). Section headings: Inter, `font-medium` or `font-semibold`
- Key buttons (Download): `h-11 px-6 text-base font-semibold`. The Generate button has its own look (see Generator pages). Other buttons: the shadcn default size

## 4. Layout

- **Header** (every page): sticky, compact (`h-16`), `max-w-7xl` on every page so it never shifts between pages; translucent background with blur, bottom border, all in Anta. Logo with a purple glow, "Trailhead Banner", nav, theme toggle, account slot on the right
  - Nav: a Generators menu that opens on hover, click or keyboard (Banner, Company, Rewind: a compact list, each with a `brand` line icon, green for Rewind, an Anta name and a one-line description, Rewind with a year badge; the current page on a grey row), How-To, Gallery. Releases, Sponsors, Terms and Trailhead Stats live in the footer
  - Phones: logo, "Sign in" and a menu button opening a side panel (Generators, Learn, theme at the bottom). The current page sits on a grey row (`bg-muted`, `foreground` text), the others in `muted-foreground`: Anta has one weight, so darker text alone did not show where you are. No colored bar
- **Footer** (every page): `max-w-5xl`. A brand column (logo, one line, "Star on GitHub" pill with the live star count and a coral star), then Generators, Resources, About columns, then the copyright line ("by nabondance.me, powered by Think2", both linked, Think2 to `https://think2.ai`)
- **Content width**, per page: tool pages (home, company) `max-w-3xl`, content pages and Rewind `max-w-5xl`, the gallery and the account space `max-w-7xl`
- **First screen**: the content always fills at least the first screen, so the footer starts below the fold
- **Home order**: title, subtitle, counter, field + Generate button, a row of backgrounds ending with "Customize", then the banner and its options, the banner strip, sponsors. The first screen holds only the tool: the strip and the sponsors start below the fold, and nothing else sits below that row before the first Generate

## 5. Components

### Generator pages (home, company, Rewind)

- **Field + action**: input and primary button on one line, same height (`h-15` on the home page, `h-11` on Rewind, stacked on phones), both with the usual `rounded-lg`. On the company page, the button is under the field. The field takes a username or a profile URL
- **Generate button** (`GenerateButton`, in the forms, and at `h-11` next to a banner that is out of date): logo blue, the label in Anta in the center, the dots of the page margins on both sides in ink, as close to its edges as to each other. They thin out toward the label, around a rounded shape and never above, below or behind it, and come closer once there is something to generate.
  At rest they breathe, one slow breath going from the sides to the label. A wave crosses them at each key, they swell under the mouse, and waves keep crossing the button while it is busy. Still with reduced motion. The dots are in the page before the script, so the button never shows without them. The one button with dots, the others stay plain
- **Quick backgrounds** (`QuickBackgrounds`, home and company): five backgrounds, one click each, four from the library (the current one and favorites first) and one procedural, then an outlined "Customize" button that opens every option. Three per row on phones. Plain grey until the visitor's favorites are known, so the pictures never change after they show.
  Once the options are open, only the button stays, full width
- **Username check**: an icon inside the field (check, lock for private, alert for not found) and a message below; a private profile gets a "Make it public" link to `/how-to#make-profile-public`
- **Counter**: one line above the form, "Already **45,130** banners generated, and counting". The number in Anta and `text-brand` (Rewind: `text-rewind`), its digits rolling like an odometer when it changes; the words in muted Inter.
  It starts at the count rendered by the server (no count-up from 0), shows the rounded figure ("45,000+") when live updates are lost, and is hidden when the count is unknown, never "0". Screen readers get the number once. Other pages change only the words ("company banners generated", "globes shaken this year")
- **Banner and options**: the same screen on the home page, the company page and My banner (`BannerWorkspace`).
  The banner in a card that sticks under the header while the options are open (a light blur under it shows that they slide below, and nothing shows between it and the header), its buttons in the same card, then "Customize your banner", which opens the options in a card below, then the warnings and certification maintenance.
  Generate folds the options. The first time, the form's button gives way at once to the place of the banner, the only thing that says what is going on, with Download and Copy off until it comes
- **Options card**: tabs as a column on the left from `sm`, a grid of three on phones (Background, Counters, Rank, Superbadges, Stamps, Certifications; the company page adds Company logo and Export).
  Each option is a row: label on the left (info tooltip when needed), control on the right. The card follows the height of the open tab, and the page never scrolls by itself when it gets shorter (`useSteadyScroll`)
- **Controls**: `Switch` for on/off, segmented `ToggleGroup` for 2 to 5 short choices (selected = `primary` tint, `foreground` text), `Select` for longer lists, small number inputs for limits. Dependent options are indented with a left border
- **Image upload**: a large dashed zone while there is no image, then one line (file name, "Replace") above the image itself. A file dropped on the image replaces it
- **Ordered lists** (counters, stamp categories): sortable rows with a grip handle (dnd-kit, mouse, touch and keyboard), position number, remove button; unused items as "+" chips below
- **Team input** (company): chips. Each username becomes a tag checked as soon as it is added (found, private, not found), with a summary line that says how many will be left out; a pasted list splits into tags. Past the limit of checks per minute, the rest is checked when the banner is generated
- **Loading**: a placeholder the size of the banner, with one status line centered inside it ("Reading your Trailhead profile…", "Drawing your banner…"); the company page shows real progress ("5 of 8"). When the banner is ready the line fades out and the reveal effect plays in the same box. No fake checklists
- **Result**: the banner, then Download (key button), Copy (outline), "How to set it on LinkedIn" link (the steps open below). Signed out, one quiet line on the home page: "Sign in to keep this setup". The same line under an uploaded image: "Sign in to keep this image for your next banners"
- **LinkedIn photo**: one switch row under the banner, "Show LinkedIn photo", aligned right from `sm`, between the banner and the buttons on phones. While it is on, a Desktop / Phone choice shows next to it, and a tag on the banner moves to the top left.
  From `sm` the photo hangs over the free left side of that row and fades before the buttons; on phones and full screen it is cut at the banner's edge. It never takes the pointer and is never in the image. On the company page: "Show page logo", a square with the banner's own logo or a neutral building icon, never a personal photo.
  While the photo of the chosen position covers a certification, an outline button, "Move certifications clear of it", shows on the left of that choice, or under it when there is no room, full width on phones. It turns on "Keep clear of my photo" ("Keep clear of the page logo"), under Alignment in the Certifications tab, and makes the banner again
- **Own images** (Background tab, Upload, signed in): "Your images" with a count ("1 of 2"), thumbnails in two columns on phones and three from `sm`, each with "Replace" and a delete button that confirms in a popover, then the usual upload zone. Under the cropper, "Keep in my account" or "Replace image N"
- **Remove the watermark** (end of the Background tab, under a rule, signed in): a switch row. Locked: the switch is off and disabled next to a small grey lock, with one line under it that links to what is missing. Hidden when signed out
- **After a change**: "Generate banner" takes the place of "Download". Without a live preview, the banner stays as generated with a small "Before your changes" tag
- **Live preview**: on My banner only, so the account is where the most features are. Each change redraws the banner in place, without the reveal, with a small "Preview" tag on it, and the background tab has no sample of its own.
- **Warnings and errors**: warnings closed by default as one summary line, details on click. A failed generation is a red card with "Report an issue on GitHub"; certification maintenance is a blue info card

### My banner (`/account/banner`)

The generator without its form: the account's profile, open on the saved setup with the live preview.

- **Save**: "Save and generate" does both in one click ("Save setup" when the banner is already generated), then turns into "Setup saved" while the options are the saved ones. Also on the home page when signed in

### Account overview

- **Out of date notice**: one line in a light blue box (thin `primary` border, `Sparkles` icon) under "Your Trailhead" in the right column of the overview, first on smaller screens: what changed, a text link action and a dismiss cross. On the home page it sits under the row of backgrounds and hides once the options or the banner show
- **Charts**: one figure per chart, each on its own scale, never two y-axes. A 2px `chart-1` line, only the lowest and highest values on the axis, the first and last dates below, and dots up to 12 points then only the last one. No bubble on hover: the day pointed at shows above the chart, in place of the latest figure
- **Showcase your banner** (Trailhead profile): a card whose title is the label of its switch, one line on what is shown, then one more only when there is nothing to show yet. Before the verification, the switch is locked with a grey `Lock` icon
- **GitHub star** (Settings): a star icon filled in `highlight` when starred, the link to the project, one status line, then "Check again" or "Connect GitHub" (neither once starred). Under a rule, what a star gives, with a grey gift icon, or a green check once starred
- **GitHub Sponsors** (Settings): same layout under the star, with a heart filled in `highlight` for a sponsor. The line gives the level ("$5 a month", "$25 one time"). Under the rule, the perk, "Your own banner without the watermark": grey gift until the account can use it, then a green check. A sponsor gets one small link under it to the next step (verify the profile, then My banner)

### Shared

- **Buttons that open another site** (sign-in, Connect): on click the logo becomes a spinner and the label "Opening Google…", and further clicks do nothing until the page changes
- **Announcements**: three displays, chosen per announcement: a **bar** under the header (outages, anything that must be seen), a **chip** above the title (launches), a **card** above the title (longer text, its first line as the title). Stored in the nullable `display` column of the `announcement` table; when empty, chip for `info` and `success`, bar for `warning` and `error`
- **Page header** (content pages): the Anta title alone. No eyebrow (the small purple line above a title) unless it says something the title and the menu don't: the year on Rewind ("Trailhead Rewind 2026"). No intro sentence when the title says enough: explanatory lines under titles read as filler. Keep a line only when it carries a fact ("Last updated …")
- **Content pages** (How-To, Legal): a sticky "On this page" table of contents (on phones, a bar that sticks under the header). A link to a section lands it below the header (`scroll-margin-top`), and its heading gets a **marker**: a highlighter stroke in the `brand` purple that sweeps under it, then fades in about 2.5 s
  - How-To: the four main steps as one line of numbered links under the title (number in Anta, `text-brand`; a vertical list on phones), no cards. "Set it on LinkedIn" covers the LinkedIn app and the computer, the reader's device first
  - Legal: the summary as a plain list (title on the left, text on the right, thin lines between rows), no icons or boxes
- **Banner strip** (home, `BannerStrip`): banners sliding slowly in a loop, `max-w-7xl`, fading at both ends, 480px wide each (280px on phones), one every 11 seconds. Each visit starts at a random banner.
  "Banners of the week" with each member's username under their banner. While fewer than 6 members showcase theirs, it is "Example banners" (a link to the gallery): the members first, then the examples, without usernames.
  An info tooltip next to both titles says how to have yours there. The banners are not links.
  It starts once the page is loaded, and stops on hover, on keyboard focus and while pressed. With reduced motion it stands still and is swiped by hand
- **Powered-by card** (home sponsors, Sponsors page): the sponsor image fills the card edge to edge, "Powered by" is a tab cut out of the top-left corner (page background color, inverted corners, no card border), hover = blue ring
- **Icons**: `lucide-react`

### Pages with their own pattern

- **Gallery**: two tabs, Example banners and Backgrounds, with the tab in the URL hash (`#examples`, `#backgrounds`, `#procedural`). A caption under each image (name, credit), never a hover-only overlay.
  Signed out, the favorite heart stays visible and opens a sign-in popover. Signed in, it fills in `brand` and an All / Favorites filter shows up; a card whose heart is removed stays until the filter is used again
- **Releases**: the newest release sits in the timeline like the others, with its version larger in Anta and a "Latest" pill (`text-brand`, thin purple border) to its right; no card or band. Grey bullets. Releases without new features as one compact line; year pills on the timeline
- **Login**: the sign-in card alone, centered (`max-w-sm`): logo, "Sign in to Trailhead Banner", one line on what an account keeps, the Google and GitHub buttons, the privacy line. No slogan, list of benefits or example banner
- **Account**: a user space at `max-w-7xl` with its own sidebar (on phones, a row of five icons with labels), no side dots. The sidebar holds the links and "Sign out": the name, the Trailhead username and the email are in the header's account menu.
  It marks the current page like the phone menu: a grey row with dark text, no bar. Deleting the account is a full-width row at the bottom with type-to-confirm
- **Rewind**: a seasonal look in both themes between the usual header and footer: a night sky with snow in dark, a plain pale winter sky with snow in light (no colored patches). Accent `rewind`; the legend icons are lucide icons in `text-rewind`
- **QR code**: event mode, without the site header and footer: the centered card and a small "← Trailhead Banner" link. The QR grows with the screen; printing keeps only the card (QR 12 cm wide, white page, one page)
- **404**: a big "404" drawn in `text-brand` dots (the Anta glyphs on a grid, each dot twinkling), the title "Page not found", one "Make a banner" button.
  The dots twinkle over the whole page instead of the side dots; the button has no drawn edge, only a cloud of dots that snaps onto its outline on hover and bursts on click. It still shows a focus ring, and Ctrl, Cmd or middle click opens a new tab without the burst

## 6. Decoration

The only decoration is the **dots**, in the logo purple, on a 26px grid (the Generate button has its own, in ink):

- **Side dots**: coming from the left and right edges, in the free margin beside the content column only. They fade out 16px before the content, so they never sit behind text; no margin, no dots. They thin out toward the center at random, and on each row they get smaller and fainter toward the center
- **Footer U**: the side bands run down and join along the bottom edge of the page, under the footer, in one grid with the page dots. The footer text sits low enough that the faint top of the band reaches the copyright line, never on a word
- Any page height: the dots are a background that repeats vertically, anchored to the bottom so they always join the footer
- Stronger in light than in dark. No dots on phones (they start at `sm`)
- Seeded random, so they never change. The side dots are two SVG files (`/dots/left.svg`, `/dots/right.svg`), not inline: phones show none and must not download them
- Exceptions: the account space has none; the 404 twinkles them over the whole page

## 7. Phones

Below `sm` (640px), checked at 360 and 390px in both themes. Phone-only changes use `max-sm:` so the desktop never moves.

### Everywhere

- **Tap areas**: 44px high for buttons, fields, rows and menu items. A small icon keeps its size and gets a larger hit area (`after:absolute after:-inset-*`). Accepted exceptions: segmented controls and team chips 40px, footer links 36px, links inside a sentence
- **Width**: nothing scrolls sideways except on purpose (full-screen banner, background picker). Give grids `minmax(0,1fr)` columns so long content can't push the page
- **Text**: names and captions wrap to two lines instead of being cut. Page titles start 32px under the header
- **Username fields**: no auto-capital, autocorrect or spellcheck, and "Go" on the keyboard
- **Info tooltips** open on tap; a whole option row toggles its switch
- **Footer**: the brand on its own row, then two columns

### Banners

A 4:1 banner is about 90px high on a phone, too small to judge. Tapping it opens it **full screen**, 250px high, swiped sideways (a centered dialog from `sm`). The tap is on the image wrapper, never on a layer above it, so a long press still offers "Save to Photos".

### Saving

- iPhone: **"Save image"** opens the share sheet, which saves to Photos. A download goes to Files, and LinkedIn only picks from Photos. The PNG file is ready before the tap: Safari refuses to share an image prepared after it
- Everywhere else: "Download"
- Copy stays next to it

### Generator pages

- Generate scrolls to the progress, then the result
- **Options**: tabs in a grid of three columns, backgrounds in three rows swiped sideways. Only the banner sticks, not its buttons. Generate is repeated at the foot of the card, next to Reset
- **Company, long team**: after 8 teammates the list folds behind "Show N more"; private and not-found teammates always stay visible

### Pages

- **Account**: no profile card, "New banner" button or "Coming to your space" block; "Download" on the latest banner is the one blue button of the overview. Sign out sits at the top of Settings, next to the name and email, and in the menu
- **Gallery**: examples in one column. Backgrounds in two columns with the name and the heart; "Use" and the credit are in the full-screen view
- **Rewind result**: the globe follows the screen height, so it fits with Share, Video and Link on the first screen. The globe must let the page scroll (`touch-action: pan-y`)
- **Releases**: the year pill starts at the page edge, never cut

## 8. Do and don't

- Do keep the home page minimal: the tool first, everything else optional
- Do keep auth out of the way: "Sign in" in the header and one quiet line after the result, never a wall or a modal
- Do write short: titles and labels, no filler sentences, no em dashes in site copy
- Don't use purple for buttons, backgrounds or large areas: it reads as a default "AI site" color
- Don't add gradients, glows (other than the logo), grain or new background patterns
- Don't line up rows of identical cards (an icon, a short title, a grey line): use a numbered line, a plain list or a sentence. The Sponsors page keeps its three "what it pays for" items (icon and label, no card)
- Don't use emoji as icons: lucide only
- Don't use coral for errors, or as text on the light theme
- Don't use pure white or pure black as a page background
- Don't hide information behind hover only: it does not exist on phones
