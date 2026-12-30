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
    list: sponsorshipsAsMaintainer(first: 100, after: $after, activeOnly: false, includePrivate: true) {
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

const TOTALS = `query SponsorTotals($login: String!, $after: String) {
  user(login: $login) {
    list: lifetimeReceivedSponsorshipValues(first: 100, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        amountInCents
        sponsor { ... on User { login } }
      }
    }
  }
}`;

async function readPage(query, after, { token, signal }) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, variables: { login: REPO.split('/')[0], after } }),
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const { data, errors } = await response.json();
  if (errors?.length) throw new Error(errors[0].message);
  return data.user.list;
}

async function readAll(query, access) {
  const all = [];
  let after = null;
  for (let page = 0; page === 0 || after; page++) {
    if (page === MAX_PAGES) throw new Error('Too many sponsors to read');
    const { nodes, pageInfo } = await readPage(query, after, access);
    all.push(...nodes);
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  }
  // GitHub leaves out what the token can't see without an error
  if (all.includes(null)) console.warn('[Account] GitHub hides some sponsors from GITHUB_TOKEN');
  // Organizations have no login here
  return all
    .filter((node) => node?.sponsor?.login)
    .map(({ sponsor, ...node }) => ({ ...node, login: sponsor.login.toLowerCase() }));
}

/** The sponsorships by users and what each user paid in all, private ones included: never send these to a browser. */
async function readSponsors({ fresh, ...access }) {
  const cached = fresh ? null : await RedisCacheUtils.getCachedQuery(LIST_KEY);
  if (cached?.sponsorships) return cached;
  const [sponsorships, totals] = await Promise.all([readAll(SPONSORSHIPS, access), readAll(TOTALS, access)]);
  const sponsors = {
    sponsorships: sponsorships.map(({ login, tier, isOneTimePayment, isActive, tierSelectedAt, createdAt }) => ({
      login,
      amount: tier?.monthlyPriceInDollars ?? 0,
      oneTime: isOneTimePayment,
      active: isActive,
      paidAt: tierSelectedAt ?? createdAt,
    })),
    totals: totals.map(({ login, amountInCents }) => ({ login, dollars: Math.floor(amountInCents / 100) })),
  };
  await RedisCacheUtils.setCachedQuery(LIST_KEY, sponsors, LIST_SECONDS);
  return sponsors;
}

function isPaidThisYear(paidAt) {
  const end = new Date(paidAt);
  end.setUTCFullYear(end.getUTCFullYear() + 1);
  return end > new Date();
}

/** The sponsorship that counts for this GitHub user: the highest amount, monthly first. */
function findSponsorship(sponsorships, username) {
  return sponsorships
    .filter(({ login }) => login === username.toLowerCase())
    .filter(({ active, oneTime, paidAt }) => active || (oneTime && isPaidThisYear(paidAt)))
    .sort((a, b) => b.amount - a.amount || a.oneTime - b.oneTime)[0];
}

async function readSponsorship(username, fresh) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const { sponsorships, totals } = await readSponsors({ fresh, token, signal: AbortSignal.timeout(CHECK_MS) });
    const found = findSponsorship(sponsorships, username);
    const total = totals.find(({ login }) => login === username.toLowerCase());
    return {
      sponsor_amount: found?.amount ?? null,
      sponsor_one_time: found?.oneTime ?? null,
      sponsor_total: total?.dollars ?? null,
    };
  } catch (error) {
    console.error('[Account] GitHub sponsor check failed:', error.message);
    return null;
  }
}

const { check } = createGithubCheck({
  label: 'GitHub sponsorship',
  checkedAtColumn: 'sponsor_checked_at',
  unknown: { sponsor_amount: null, sponsor_one_time: null, sponsor_total: null },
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
