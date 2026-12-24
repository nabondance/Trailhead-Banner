import { getHighestAgentblazerRankPerYear } from '../dataUtils';

// The figures the account overview shows and the progress snapshots keep: counted the same way in both

export const countCertifications = (certifications) => certifications.filter(({ status }) => !status?.expired).length;

/** The active Agentblazer level, or the latest one. Undefined without any. */
export function currentAgentblazer(learnerStatusLevels) {
  const levels = getHighestAgentblazerRankPerYear(learnerStatusLevels);
  return (levels.find(({ active }) => active) ?? levels[0])?.title;
}
