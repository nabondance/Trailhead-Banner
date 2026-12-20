# Trailhead Banner design system

The visual rules for the redesigned pages in `src/app/(app)/` (Tailwind v4 + shadcn/ui). The tokens live in `src/styles/app.css`; this file says how to use them. Pages still in `src/app/(site)/` keep the old look until they move.

## 1. Atmosphere

A free tool first. The home page is a field, a button and the result, like Have I Been Pwned: no marketing hero, no dashboard. Calm and clean, with a little character from the logo colors, the Anta typeface and the coral dots on the edges.

- Light: a cool off-white page, white cards, deep navy text
- Dark: "ink", a near-black with a hint of blue, never pure black
- Both themes are designed separately; neither is the other inverted

## 2. Colors

| Role                | Token                          | Light                 | Dark                 | Use                                                      |
| ------------------- | ------------------------------ | --------------------- | -------------------- | -------------------------------------------------------- |
| Page                | `background`                   | `#f3f7fa`             | `#0a0d12`            | Page background                                          |
| Text                | `foreground`                   | `#0b2a45`             | `#eef2f6`            | Body text, headings, links                               |
| Surface             | `card`, `popover`              | `#fff`                | `#121720`            | Cards, panels, menus, inputs                             |
| Subtle surface      | `muted`, `secondary`, `accent` | `#e7f0f6`             | `#1a202b`            | Tab lists, hovers, selected rows                         |
| Secondary text      | `muted-foreground`             | `#4d6175`             | `#9aa6b4`            | Hints, summaries, captions                               |
| Action (logo blue)  | `primary`                      | `#009edb`             | `#009edb`            | Buttons, switches, selected states                       |
| Text on action      | `primary-foreground`           | `#04131d`             | `#04131d`            | Button labels: ink, never white                          |
| Brand (logo purple) | `brand`, `ring`                | `#8a00c4`             | `#8a00c4`            | Small touches only: focus ring, logo glow, nav underline |
| Third color (coral) | `highlight`                    | `#ff7a59`             | `#ff7a59`            | Decoration (dots, stars, accents); text in dark only     |
| Lines               | `border` / `input`             | `#d6e3ec` / `#c3d5e2` | white 9% / white 16% | Dividers, card and field borders                         |
| Error               | `destructive`                  | `#ba0517`             | `#ff6b6b`            | Errors only; never coral                                 |
| Success, warning    | `success`, `warning`           | `#2e844a`, `#dd7a01`  | same                 | Status messages                                          |

Use the Tailwind names (`bg-primary`, `text-muted-foreground`, `text-highlight`, `ring-ring`...), never raw hex values in components.

### Contrast rules

- Button labels are ink `#04131d` on the logo blue (6.2:1). White on the logo blue is 3.0:1: don't
- Blue text on the light page is 2.8:1: links are `foreground` text with a `primary` underline, not blue text
- Coral text on the light page is 2.4:1: coral is decoration in light. The one exception is the large counter number on the home page
- Purple on ink is 2.7:1: purple is never text in dark

## 3. Typography

- **Inter** (`font-sans`, the default): all body text, forms, buttons
- **Anta** (`font-brand`): the brand name, the header, the home title. The THB typeface, also used on the banners. Never for body text or small labels
- Home title: Anta, `text-5xl`. Section headings: Inter, `font-medium` or `font-semibold`
- Key buttons (Generate banner, Download): `h-11 px-6 text-base font-semibold`. Other buttons: the shadcn default size

## 4. Layout

- **Header** (every page): sticky, compact (`h-16`), translucent background with blur, bottom border, all in Anta. Logo with a purple glow, "Trailhead Banner", nav (Generators menu: Banner, Company, Rewind; How-To; Gallery), theme toggle, account slot on the right
- **Footer** (every page): a brand column (logo, one line, "Star on GitHub" pill with the live star count and a coral star), then Generators, Resources, About columns, then the copyright line in the same block ("by nabondance.me, powered by Think2", both linked, Think2 to `https://think2.ai`)
- **Content width**: `max-w-3xl` for tool pages, `max-w-5xl` for the header and footer
- **Home order**: title, subtitle, counter, field + Generate button, "Customize your banner" link (collapsed), result, sponsors. Nothing below the form before the first Generate

## 5. Components

- **Field + action**: input and primary button on one line, same height (`h-11`)
- **Customize panel**: a card with tabs (Background, Counters, Rank, Superbadges, Stamps, Certifications). Each option is a row: label on the left (with an info tooltip when needed), control on the right
- **Controls**: `Switch` for on/off, segmented `ToggleGroup` for 2 to 5 short choices (selected = `primary` tint and text), `Select` for longer lists, small number inputs for limits. Dependent options are indented with a left border
- **Ordered lists** (counters, stamp categories): sortable rows with a grip handle (dnd-kit, mouse, touch and keyboard), position number, remove button; unused items as "+" chips below
- **Result**: the banner full width, then Download (key button), Copy (outline), "How to set it on LinkedIn" link, then one quiet line "Sign in to keep this setup"
- **Icons**: `lucide-react`

## 6. Decoration

The only decoration is the **side dots**: coral dots coming from the left and right edges of the page and running into the footer. They thin out toward the center at random, and on each row they get smaller and fainter toward the center. Stronger in light (90%) than in dark (60%); behind the footer text they drop to 35%. They are generated with a seeded random function so the server and the browser draw the same dots.

## 7. Do and don't

- Do keep the home page minimal: the tool first, everything else optional
- Do keep auth out of the way: "Sign in" in the header and one quiet line after the result, never a wall or a modal
- Don't use purple for buttons, backgrounds or large areas: it reads as a default "AI site" color
- Don't add gradients, glows (other than the logo), grain or new background patterns
- Don't use coral for errors, or as text on the light theme
- Don't use pure white or pure black as a page background
