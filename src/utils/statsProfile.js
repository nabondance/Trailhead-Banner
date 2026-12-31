import { QUERY_MAP } from '../banner/api/queryBuilder.js';
import { fetchUserData } from '../banner/api/shared.js';
import { isUnusableErrorBody } from './graphqlUtils.js';
import { fetchSfdxHardisBadges, getHighestSfdxHardisBadge } from './sfdxHardisBadgeUtils.js';

/**
 * The public profile data that a Trailhead Stats card shows, for the preview of
 * its configurator: https://nabondance.github.io/Trailhead-Stats/
 *
 * Only what the card draws is returned: no name, picture, company or country.
 */

// Trailhead fills at most 50 awards per request, the others come back empty
const AWARDS_PER_PAGE = 50;
const STAMPS_PER_PAGE = 100;
// superbadges and event badges: 500 of each, far above the largest profiles seen
const MAX_PAGES = 10;

/** Trailhead answered, but without the data the card needs. */
export class IncompleteProfileError extends Error {}

const pick = (object, keys) => Object.fromEntries(keys.map((key) => [key, object?.[key] ?? null]));

async function runQuery(username, name, params, extraVariables = {}) {
  const { query, url, optional, buildVariables } = QUERY_MAP[name];
  const variables = { ...buildVariables(username, params), ...extraVariables };
  const { responseMap } = await fetchUserData([{ name, query, url, optional: optional === true, variables }], username);
  const body = responseMap[name]?.data;
  if (!optional && (!body || isUnusableErrorBody(body))) throw new IncompleteProfileError(name);
  return body?.data ?? null;
}

/** Every node of a paginated list. A missing page fails the list: its count would be wrong. */
async function fetchAllNodes(readPage) {
  const nodes = [];
  let after = null;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const connection = await readPage(after);
    if (!Array.isArray(connection?.edges) || !connection.pageInfo) throw new IncompleteProfileError('page');
    nodes.push(...connection.edges.map((edge) => edge.node));
    const { hasNextPage, endCursor } = connection.pageInfo;
    if (!hasNextPage || !endCursor || endCursor === after) break;
    after = endCursor;
  }
  return nodes;
}

const toAward = (node) => pick(node?.award, ['title', 'icon']);

async function fetchAwards(username, filter) {
  const readPage = async (after) => {
    const data = await runQuery(username, 'GET_TRAILHEAD_BADGES', { count: AWARDS_PER_PAGE, filter }, { after });
    return data?.profile?.earnedAwards;
  };
  return (await fetchAllNodes(readPage)).map(toAward);
}

// The latest ones are enough for a preview: all of them can take 20 requests
async function fetchLatestBadges(username) {
  const data = await runQuery(username, 'GET_TRAILHEAD_BADGES', { count: AWARDS_PER_PAGE });
  const profile = data?.profile;
  if (!Array.isArray(profile?.earnedAwards?.edges)) throw new IncompleteProfileError('badges');
  return {
    badges: profile.earnedAwards.edges.map((edge) => toAward(edge.node)),
    superbadgeCount: profile.trailheadStats?.superbadgeCount ?? 0,
  };
}

async function fetchStamps(username) {
  const readPage = async (after) => {
    const data = await runQuery(username, 'GET_STAMPS', { first: STAMPS_PER_PAGE }, { after });
    return data?.earnedStamps;
  };
  const keys = ['kind', 'apiName', 'name', 'eventDate', 'eventLocation', 'iconUrl'];
  return (await fetchAllNodes(readPage)).map((node) => pick(node, keys));
}

async function fetchRank(username) {
  const [rankData, levelsData] = await Promise.all([
    runQuery(username, 'GET_TRAILBLAZER_RANK', {}),
    runQuery(username, 'GET_AGENTBLAZER_RANK', {}),
  ]);
  const stats = rankData?.profile?.trailheadStats;
  if (!stats?.rank?.title) throw new IncompleteProfileError('rank');
  const rankKeys = ['title', 'requiredPointsSum', 'requiredBadgesCount', 'imageUrl'];
  const levels = levelsData?.profile?.trailheadStats?.learnerStatusLevels ?? [];
  return {
    ...pick(stats, ['earnedPointsSum', 'earnedBadgesCount', 'completedTrailCount']),
    rank: pick(stats.rank, rankKeys),
    nextRank: stats.nextRank ? pick(stats.nextRank, rankKeys) : null,
    learnerStatusLevels: levels.map((level) =>
      pick(level, ['statusName', 'title', 'level', 'completedAt', 'progress', 'edition', 'medalImageUrl', 'active'])
    ),
  };
}

async function fetchCertifications(username) {
  const data = await runQuery(username, 'GET_USER_CERTIFICATIONS', {});
  const certifications = data?.profile?.credential?.certifications;
  if (!Array.isArray(certifications)) throw new IncompleteProfileError('certifications');
  const keys = ['title', 'product', 'dateCompleted', 'dateExpired', 'maintenanceDueDate', 'logoUrl'];
  return certifications.map((cert) => ({
    ...pick(cert, keys),
    status: pick(cert.status, ['title', 'expired']),
  }));
}

async function fetchSkills(username) {
  const data = await runQuery(username, 'GET_EARNED_SKILLS', {});
  const skills = data?.profile?.earnedSkills;
  if (!Array.isArray(skills)) throw new IncompleteProfileError('skills');
  return skills.map(({ skill, earnedPointsSum }) => ({ name: skill?.name ?? null, points: earnedPointsSum }));
}

// Both come from services other than Trailhead and never fail the preview
async function fetchMvp(username) {
  const data = await runQuery(username, 'GET_MVP_STATUS', {});
  return data?.profileData?.isMvp === true;
}

async function fetchSfdxHardis(username) {
  const badge = getHighestSfdxHardisBadge(await fetchSfdxHardisBadges(username));
  return badge ? { name: badge.name, level: badge.level, imageUrl: badge.bannerImage } : null;
}

/**
 * @param {string} username - a validated Trailhead username, with a public profile
 * @returns {Promise<Object>} the data of the card, see the keys below
 * @throws {IncompleteProfileError} when Trailhead leaves out something the card needs
 */
export async function fetchStatsProfile(username) {
  const [stats, latest, superbadges, eventBadges, certifications, skills, stamps, isMvp, sfdxHardis] =
    await Promise.all([
      fetchRank(username),
      fetchLatestBadges(username),
      fetchAwards(username, 'SUPERBADGE'),
      fetchAwards(username, 'EVENT'),
      fetchCertifications(username),
      fetchSkills(username),
      fetchStamps(username),
      fetchMvp(username),
      fetchSfdxHardis(username),
    ]);
  return { stats, ...latest, superbadges, eventBadges, certifications, skills, stamps, isMvp, sfdxHardis };
}
