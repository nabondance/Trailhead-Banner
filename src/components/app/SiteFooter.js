import { cacheLife, unstable_cache } from 'next/cache';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { REPO, REPO_URL } from '@/utils/account/repo';
import { GitHubMark } from './BrandMarks';
import { FooterDots } from './Dots';

const COLUMNS = [
  [
    'Generators',
    [
      ['Banner generator', '/'],
      ['Company banner', '/company'],
      ['Trailhead Rewind', '/rewind'],
    ],
  ],
  [
    'Resources',
    [
      ['How-To', '/how-to'],
      ['Gallery', '/gallery'],
      ['Releases', '/releases'],
      ['Trailhead Stats', 'https://github.com/nabondance/Trailhead-Stats'],
    ],
  ],
  [
    'About',
    [
      ['Sponsors', '/sponsors'],
      ['Terms and privacy', '/legal'],
      ['Source code', REPO_URL],
      ['Follow @nabondance', 'https://github.com/nabondance'],
    ],
  ],
];

// A failed refresh throws: unstable_cache then keeps the last good answer, fetch's own cache wouldn't
const fetchStars = unstable_cache(
  async () => {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) },
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    return (await res.json()).stargazers_count ?? null;
  },
  ['github-stars'],
  { revalidate: 3600 }
);

// With no answer yet, the failure is cached, briefly: Next can't prerender a page whose data isn't cached, and the build would fail
async function getStars() {
  'use cache';
  try {
    const stars = await fetchStars();
    cacheLife({ revalidate: 3600 });
    return stars;
  } catch {
    cacheLife({ revalidate: 60 });
    return null;
  }
}

// Cached, so the pages can be prerendered with it
async function currentYear() {
  'use cache';
  return new Date().getUTCFullYear();
}

function StarButton({ stars }) {
  return (
    <a
      href={REPO_URL}
      target='_blank'
      rel='noopener noreferrer'
      className='group inline-flex items-stretch overflow-hidden rounded-full border bg-card text-sm shadow-xs transition hover:-translate-y-px hover:border-highlight hover:shadow-md'
    >
      <span className='flex items-center gap-2 px-3 py-1.5 max-sm:min-h-11'>
        <GitHubMark className='size-4' />
        <span className='font-medium'>Star on GitHub</span>
      </span>
      {stars != null && (
        <span className='flex items-center gap-1 border-l bg-muted/60 px-3 tabular-nums'>
          <Star className='size-3.5 text-highlight transition group-hover:scale-110 group-hover:fill-highlight' />
          {stars}
        </span>
      )}
    </a>
  );
}

// `dots={false}` for a page that draws its own dots behind the footer (the 404)
export default async function SiteFooter({ dots = true }) {
  const [stars, year] = await Promise.all([getStars(), currentYear()]);
  return (
    <footer className='relative isolate border-t'>
      {dots && <FooterDots content={1024} />}
      <div
        data-dots-avoid
        className='mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 pt-10 pb-8 text-sm sm:pt-14 md:grid-cols-4'
      >
        <div className='space-y-3 max-sm:col-span-2'>
          <div className='flex items-center gap-2'>
            <Image src='/assets/logos/trailhead-banner-logo.svg' alt='' width={28} height={28} />
            <span className='font-brand'>Trailhead Banner</span>
          </div>
          <p className='text-balance text-muted-foreground'>
            Free and open-source LinkedIn banner generator for Trailblazers.
          </p>
          <StarButton stars={stars} />
        </div>
        {COLUMNS.map(([title, links]) => (
          <div key={title} className='space-y-2'>
            <div className='font-medium'>{title}</div>
            <ul className='text-muted-foreground sm:space-y-1.5'>
              {links.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className='hover:text-foreground max-sm:block max-sm:py-2'>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div data-dots-avoid className='mx-auto max-w-5xl px-4 pb-8 text-xs text-muted-foreground sm:pb-20'>
        © 2025-{year} Trailhead Banner by{' '}
        <a href='https://nabondance.me' className='hover:text-foreground'>
          nabondance.me
        </a>
        , powered by{' '}
        <a href='https://think2.ai' target='_blank' rel='noopener noreferrer' className='hover:text-foreground'>
          Think2
        </a>
      </div>
    </footer>
  );
}
