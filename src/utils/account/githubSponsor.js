import RedisCacheUtils from '@/utils/redisCacheUtils';
import { createGithubCheck } from './githubCheck';
import { REPO } from './repo';

const LIST_KEY = 'github:sponsors:v1';
const LIST_SECONDS = 600;
const MAX_PAGES = 20;
const CHECK_MS = 5000;

// Past sponsorships too: GitHub soon drops the one-time ones, which count for a year here
const SPONSORSHIPS = `query Sponsorships($login: String!, $after: String) {
  user(login: $login) {
    sponsorshipsAsMaintainer(first: 100, after: $after, activeOnly: false, includePrivate: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        createdAt
        isActive
        isOneTimePayment
        tierSelectedAt
        tier { monthlyPriceInDollars }
        sponsor: sponsorEntity { ... on User { login } }
      }
    }
  }
}`;

async function readPage(after, { token, signal }) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: SPONSORSHIPS, variables: { login: REPO.split('/')[0], after } }),
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const { data, errors } = await response.json();
  if (errors?.length) throw new Error(errors[0].message);
  return data.user.sponsorshipsAsMaintainer;
}

/** The sponsorships by users, private ones included: never send these to a browser. Null for one GitHub hides. */
async function readSponsorships({ fresh, ...access }) {
  const cached = fresh ? null : await RedisCacheUtils.getCachedQuery(LIST_KEY);
  if (Array.isArray(cached)) return cached;
  const all = [];
  let after = null;
  for (let page = 0; page === 0 || after; page++) {
    if (page === MAX_PAGES) throw new Error('Too many sponsors to read');
    const { nodes, pageInfo } = await readPage(after, access);
    all.push(...nodes);
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  }
  const sponsorships = all
    // GitHub gives null, without an error, for what the token can't see
    .map((node) => (node?.sponsor ? node : null))
    // Organizations have no login here
    .filter((node) => !node || node.sponsor.login)
    .map(
      (node) =>
        node && {
          login: node.sponsor.login.toLowerCase(),
          amount: node.tier?.monthlyPriceInDollars ?? 0,
          oneTime: node.isOneTimePayment,
          active: node.isActive,
          paidAt: node.tierSelectedAt ?? node.createdAt,
        }
    );
  await RedisCacheUtils.setCachedQuery(LIST_KEY, sponsorships, LIST_SECONDS);
  return sponsorships;
}

function isPaidThisYear(paidAt) {
  const end = new Date(paidAt);
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  return end > new Date();
}

/** The highest of these amounts, null when there is none. */
const highest = (sponsorships) => (sponsorships.length ? Math.max(...sponsorships.map(({ amount }) => amount)) : null);

async function readSponsorship(username, fresh) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const sponsorships = await readSponsorships({ fresh, token, signal: AbortSignal.timeout(CHECK_MS) });
    const own = sponsorships.filter((sponsorship) => sponsorship?.login === username.toLowerCase());
    // The user may be the hidden one
    if (!own.length && sponsorships.includes(null)) throw new Error('GITHUB_TOKEN can not see every sponsor');
    return {
      sponsor_monthly: highest(own.filter(({ oneTime, active }) => !oneTime && active)),
      sponsor_one_time: highest(
        own.filter(({ oneTime, active, paidAt }) => oneTime && (active || isPaidThisYear(paidAt)))
      ),
    };
  } catch (error) {
    console.error('[Account] GitHub sponsor check failed:', error.message);
    return null;
  }
}

const { check } = createGithubCheck({
  label: 'GitHub sponsorship',
  checkedAtColumn: 'sponsor_checked_at',
  unknown: { sponsor_monthly: null, sponsor_one_time: null },
  read: readSponsorship,
});

/**
 * The sponsorship in a `profiles` row, null when there is none. In dollars, 0 when GitHub did not tell the tier:
 * `monthly`, and `oneTime` for a payment of the last year. Null for the one that is missing.
 */
export const readSponsor = ({ sponsor_monthly: monthly = null, sponsor_one_time: oneTime = null }) =>
  monthly === null && oneTime === null ? null : { monthly, oneTime };

/**
 * Asks GitHub whether the account's GitHub user sponsors the project, and stores the answer. Without an answer, the
 * stored one stays. `fresh`: don't answer from the cached list.
 * @param {import('@supabase/supabase-js').User} user
 * @returns {Promise<{ sponsor: { monthly: number|null, oneTime: number|null }|null, checked: boolean }>} never rejects;
 *   `checked`: GitHub answered
 */
export async function checkSponsor(user, options) {
  const { answer, checked } = await check(user, options);
  return { sponsor: readSponsor(answer), checked };
}
