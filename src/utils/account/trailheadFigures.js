import { getHighestAgentblazerRankPerYear } from '../dataUtils';

// The figures the account overview shows and the progress snapshots keep: counted the same way in both

export const countCertifications = (certifications) => certifications.filter(({ status }) => !status?.expired).length;

/** As saved with a banner (`th_nb_sb`): Trailhead can list one without its award. Undefined when not loaded. */
export const countSuperbadges = (edges) => edges?.filter((edge) => edge?.node?.award).length;

/** The active Agentblazer level, or the latest one. Undefined without any. */
export function currentAgentblazer(learnerStatusLevels) {
  const levels = getHighestAgentblazerRankPerYear(learnerStatusLevels);
  return (levels.find(({ active }) => active) ?? levels[0])?.title;
}
