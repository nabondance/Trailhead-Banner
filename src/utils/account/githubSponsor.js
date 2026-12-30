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

/** The highest of these amounts, null when there is none. */
const highest = (sponsorships) => (sponsorships.length ? Math.max(...sponsorships.map(({ amount }) => amount)) : null);

async function readSponsorship(username, fresh) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const { sponsorships, totals } = await readSponsors({ fresh, token, signal: AbortSignal.timeout(CHECK_MS) });
    const isUser = ({ login }) => login === username.toLowerCase();
    const own = sponsorships.filter(isUser);
    return {
      sponsor_monthly: highest(own.filter(({ oneTime, active }) => !oneTime && active)),
      sponsor_one_time: highest(
        own.filter(({ oneTime, active, paidAt }) => oneTime && (active || isPaidThisYear(paidAt)))
      ),
      sponsor_total: totals.find(isUser)?.dollars ?? null,
    };
  } catch (error) {
    console.error('[Account] GitHub sponsor check failed:', error.message);
    return null;
  }
}

const { check } = createGithubCheck({
  label: 'GitHub sponsorship',
  checkedAtColumn: 'sponsor_checked_at',
  unknown: { sponsor_monthly: null, sponsor_one_time: null, sponsor_total: null },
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
