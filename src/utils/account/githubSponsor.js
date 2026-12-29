import RedisCacheUtils from '@/utils/redisCacheUtils';
import { createGithubCheck } from './githubCheck';
import { REPO } from './repo';

const LIST_KEY = 'github:sponsors:v1';
const LIST_SECONDS = 600;
const MAX_PAGES = 20;
const CHECK_MS = 5000;

// Past sponsorships too: GitHub soon drops the one-time ones, which count for a year here
const QUERY = `query Sponsors($login: String!, $after: String) {
  user(login: $login) {
    sponsorshipsAsMaintainer(first: 100, after: $after, activeOnly: false, includePrivate: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        createdAt
        isActive
        isOneTimePayment
        tierSelectedAt
        tier { monthlyPriceInDollars }
        sponsorEntity { ... on User { login } }
      }
    }
  }
}`;

async function readPage(after, { token, signal }) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query: QUERY, variables: { login: REPO.split('/')[0], after } }),
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const { data, errors } = await response.json();
  if (errors?.length) throw new Error(errors[0].message);
  return data.user.sponsorshipsAsMaintainer;
}

/** Every sponsorship by a user, private ones included: never send this list to a browser. Organizations are left out. */
async function readSponsorships({ fresh, ...access }) {
  const cached = fresh ? null : await RedisCacheUtils.getCachedQuery(LIST_KEY);
  if (Array.isArray(cached)) return cached;
  const sponsorships = [];
  let after = null;
  for (let page = 0; page === 0 || after; page++) {
    if (page === MAX_PAGES) throw new Error('Too many sponsorships to read');
    const { nodes, pageInfo } = await readPage(after, access);
    for (const node of nodes) {
      if (!node?.sponsorEntity?.login) continue;
      sponsorships.push({
        login: node.sponsorEntity.login.toLowerCase(),
        amount: node.tier?.monthlyPriceInDollars ?? 0,
        oneTime: node.isOneTimePayment,
        active: node.isActive,
        paidAt: node.tierSelectedAt ?? node.createdAt,
      });
    }
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  }
  await RedisCacheUtils.setCachedQuery(LIST_KEY, sponsorships, LIST_SECONDS);
  return sponsorships;
}

function isPaidThisYear(paidAt) {
  const end = new Date(paidAt);
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  return end > new Date();
}

/** The sponsorship that counts for this GitHub user: the highest amount, monthly first. */
export function findSponsorship(sponsorships, username) {
  return sponsorships
    .filter(({ login }) => login === username.toLowerCase())
    .filter(({ active, oneTime, paidAt }) => active || (oneTime && isPaidThisYear(paidAt)))
    .sort((a, b) => b.amount - a.amount || a.oneTime - b.oneTime)[0];
}

async function readSponsorship(username, fresh) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const sponsorships = await readSponsorships({ fresh, token, signal: AbortSignal.timeout(CHECK_MS) });
    const found = findSponsorship(sponsorships, username);
    return { sponsor_amount: found?.amount ?? null, sponsor_one_time: found?.oneTime ?? null };
  } catch (error) {
    console.error('[Account] GitHub sponsor check failed:', error.message);
    return null;
  }
}

const { check } = createGithubCheck({
  label: 'GitHub sponsorship',
  checkedAtColumn: 'sponsor_checked_at',
  unknown: { sponsor_amount: null, sponsor_one_time: null },
  read: readSponsorship,
});

/**
 * The sponsorship in a `profiles` row, null when there is none. `amount`: the dollars of the tier, per month unless
 * `oneTime`, 0 when GitHub did not tell.
 */
export const readSponsor = ({ sponsor_amount: amount, sponsor_one_time: oneTime }) =>
  Number.isInteger(amount) ? { amount, oneTime: Boolean(oneTime) } : null;

/**
 * Asks GitHub whether the account's GitHub user sponsors the project, and stores the answer. Without an answer, the
 * stored one stays. `fresh`: don't answer from the cached list.
 * @param {import('@supabase/supabase-js').User} user
 * @returns {Promise<{ sponsor: { amount: number, oneTime: boolean }|null, checked: boolean }>} never rejects;
 *   `checked`: GitHub answered
 */
export async function checkSponsor(user, options) {
  const { answer, checked } = await check(user, options);
  return { sponsor: readSponsor(answer), checked };
}
