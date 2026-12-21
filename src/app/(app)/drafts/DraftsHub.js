'use client';

import { ArrowUpRight, CheckCircle2, CircleDot } from 'lucide-react';
import Shell from '../home-draft/Shell';
import { PageHeader } from '../home-draft/Content';

// Each page: [title, path, status, switcher rows to try, questions for the review]
const PAGES = [
  ['Home / banner generator', '/home-draft', 'decided', 'State, Announce, Ann. type, Mobile nav', []],
  ['Login and welcome', '/login-draft', 'decided', 'Step', []],
  ['Account (user space)', '/account-draft', 'decided', 'Nav', []],
  ['Company banner', '/company-draft', 'decided', 'Team input, State', []],
  [
    'Generation counters',
    '/counters-draft',
    'review',
    'Real size, State, Pace',
    [
      'Style: a) line, b) live chip, c) odometer, d) large stat under the form',
      'Same style on the home, company and Rewind pages, only the wording changes',
      'Starts at the server count instead of counting up from 0; offline shows "43,000+" and a grey dot',
      'Wording: "still counting" kept? Rewind: "Rewinds of 2026 already shaken"',
    ],
  ],
  [
    'Gallery',
    '/gallery-draft',
    'review',
    'Structure, Cards, User',
    [
      'Tabs (Example banners | Backgrounds) or one long page with two sections',
      'Cards: caption under the image, or image only with the caption on hover',
      'Signed out: the heart stays visible and opens a "Sign in to keep your favorites" popover',
      'New: the 7 procedural styles shown under the backgrounds',
      '"Use this style" / "Use": opens the generator prefilled (planned task)',
    ],
  ],
  [
    'Trailhead Rewind',
    '/rewind-draft',
    'review',
    'Look, State',
    [
      'Look: the site as usual, or a seasonal night with falling snow (colors from the globe)',
      'Entry: two columns with an example globe next to the form',
      'Result: Image, Video, Copy link, Share as one row of equal buttons; personal link shown under it',
      'Visitor view of a personal link, and the off-season page (one CTA: make a banner)',
    ],
  ],
  [
    'How-To',
    '/howto-draft',
    'review',
    '',
    [
      'Four quick-start step cards at the top, linking to the sections',
      'Sticky table of contents that follows the reading position',
      'FAQ as an accordion; "Still stuck?" card with the GitHub issue link',
      'Copy lightly rewritten (shorter steps, new "Common issues" with links)',
    ],
  ],
  [
    'Releases',
    '/releases-draft',
    'review',
    '',
    [
      'Timeline: version and date on the left, highlights grouped on the right',
      'Latest release in a card; 8 shown, then "Show older releases"',
    ],
  ],
  [
    'Terms and privacy',
    '/legal-draft',
    'review',
    '',
    [
      'Four "short version" cards above the full text (wording to validate)',
      'Same document layout as the How-To; the text itself changes with the 2.0 privacy update',
    ],
  ],
  [
    'Sponsors',
    '/sponsors-draft',
    'review',
    '',
    [
      'Hero copy and the "Your name here" card',
      '"What sponsorship covers" block (hosting and data, time, free for everyone): wording to validate',
    ],
  ],
  ['QR code', '/qrcode-draft', 'review', '', ['A card to show at events, with SVG, PNG and Print buttons']],
  [
    '404',
    '/notfound-draft',
    'review',
    '',
    ['"This trail doesn\'t exist" with three ways out: banner, Gallery, How-To'],
  ],
];

const CROSS = [
  'Purple text in dark mode: #b47ff0 (6.7:1) instead of the logo purple (2.7:1), for small labels and counters',
  'Side dots now stay in the free margins of each page and fade out before the content, at every screen width',
  'Footer narrower than the header on every page; header the same width everywhere',
  'DESIGN.md and app.css in the foundation PR still describe coral dots: to sync with the decisions since',
  'Mobile: screenshots exist for every page, a pass on a real phone is still to do',
];

export default function DraftsHub({ brandFont, stars }) {
  return (
    <Shell brandFont={brandFont} stars={stars} content={1024}>
      <main className='mx-auto w-full max-w-5xl px-4 pt-14'>
        <PageHeader
          brandFont={brandFont}
          eyebrow='Redesign review'
          title='Every page, ready to review'
          intro='Each draft has a small panel at the bottom right to switch between options and states. Decided pages are done; the others list what to settle.'
        />

        <ul className='mt-10 grid gap-4 md:grid-cols-2'>
          {PAGES.map(([title, href, status, rows, questions]) => (
            <li key={href} className={`rounded-xl border bg-card p-5 ${status === 'review' ? 'md:col-span-1' : ''}`}>
              <div className='flex items-start justify-between gap-3'>
                <a href={href} className='group flex items-center gap-1.5 font-semibold'>
                  {title}
                  <ArrowUpRight className='size-4 text-muted-foreground group-hover:text-foreground' />
                </a>
                {status === 'decided' ? (
                  <span className='flex items-center gap-1 text-xs text-success'>
                    <CheckCircle2 className='size-3.5' /> Decided
                  </span>
                ) : (
                  <span className='flex items-center gap-1 text-xs font-medium text-brand'>
                    <CircleDot className='size-3.5' /> To review
                  </span>
                )}
              </div>
              <p className='mt-1 font-mono text-xs text-muted-foreground'>{href}</p>
              {rows && <p className='mt-2 text-xs text-muted-foreground'>Panel: {rows}</p>}
              {questions.length > 0 && (
                <ul className='mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground marker:text-brand'>
                  {questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <section className='mt-12 rounded-xl border bg-card p-5'>
          <h2 className='font-semibold'>Across all pages</h2>
          <ul className='mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground marker:text-brand'>
            {CROSS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </main>
    </Shell>
  );
}
