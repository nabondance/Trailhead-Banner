import { getHighestAgentblazerRankPerYear } from '../dataUtils';
import { isCountedCertification } from '../imageUtils';

// The figures the account overview shows and the progress snapshots keep: counted the same way in both

/** Neither expired nor retired, like a banner with the default options. */
export const countCertifications = (certifications) =>
  certifications.filter((certification) => isCountedCertification(certification)).length;

/** Same for the certifications saved with a banner (`th_certif`), which only keep the title of their status. */
export const countSavedCertifications = (certifications) =>
  countCertifications(
    certifications.map(({ status }) => ({ status: { title: status, expired: status === 'Expired' } }))
  );

/** As saved with a banner (`th_nb_sb`): Trailhead can list one without its award. Undefined when not loaded. */
export const countSuperbadges = (edges) => edges?.filter((edge) => edge?.node?.award).length;

/** The active Agentblazer level, or the latest one. Undefined without any. */
export function currentAgentblazer(learnerStatusLevels) {
  const levels = getHighestAgentblazerRankPerYear(learnerStatusLevels);
  return (levels.find(({ active }) => active) ?? levels[0])?.title;
}

// What Trailhead asks for each rank (`requiredPointsSum`, `requiredBadgesCount`), read on 2026-12-24
const RANKS = [
  ['All Star Ranger', 300000, 600],
  ['Five Star Ranger', 250000, 500],
  ['Four Star Ranger', 200000, 400],
  ['Triple Star Ranger', 150000, 300],
  ['Double Star Ranger', 100000, 200],
  ['Ranger', 50000, 100],
  ['Expeditioner', 35000, 50],
  ['Mountaineer', 18000, 25],
  ['Adventurer', 9000, 10],
  ['Explorer', 3000, 5],
  ['Hiker', 200, 1],
  ['Scout', 0, 0],
];

/** The rank these figures give, for banners saved without it. Null when one is missing. */
export const rankFor = ({ points, badges }) =>
  points && badges ? RANKS.find(([, minPoints, minBadges]) => points >= minPoints && badges >= minBadges)[0] : null;
