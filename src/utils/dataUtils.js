const certificationsDataJson = require('../data/certifications.json');
import { waitUntil } from '@vercel/functions';
import SupabaseUtils from './supabaseUtils';

// One report per title per warm instance is enough to learn that certifications.json misses an entry
const reportedCertifications = new Set();

export const getLocalCertificationData = (certification) => {
  const certificationData = certificationsDataJson[certification.title];
  if (!certificationData && !reportedCertifications.has(certification.title)) {
    reportedCertifications.add(certification.title);
    console.error(`No data found for certification: ${certification.title}:`, certification);
    waitUntil(
      SupabaseUtils.updateErrors({
        type: 'certification',
        error: `No data found for certification: ${certification.title}`,
        error_data: certification,
      })
    );
  }
  return certificationData;
};

/**
 * Extract the highest Agentblazer rank per year from learner status levels
 * @param {Array} learnerStatusLevels - Array of learner status level objects from GraphQL
 * @returns {Array} Array of highest rank per year, sorted by year descending (most recent first)
 *
 * @example
 * const agentblazerData = { learnerStatusLevels: [...] };
 * const highestRanks = getHighestAgentblazerRankPerYear(agentblazerData.learnerStatusLevels);
 * // Returns:
 * // [
 * //   { year: "2026", title: "Champion", level: 1, active: true, ... },
 * //   { year: "2025", title: "Legend", level: 3, active: false, ... }
 * // ]
 */
export const getHighestAgentblazerRankPerYear = (learnerStatusLevels) => {
  if (!learnerStatusLevels || !Array.isArray(learnerStatusLevels)) {
    return [];
  }

  // Filter only Agentblazer status levels that are completed (progress === 100 or has completedAt date)
  const agentblazerLevels = learnerStatusLevels.filter(
    (level) => level.statusName === 'Agentblazer' && (level.progress === 100 || level.completedAt)
  );

  // Group by edition (year) and get the highest level for each year
  const highestByYear = {};
  agentblazerLevels.forEach((level) => {
    const year = level.edition;
    if (!highestByYear[year] || level.level > highestByYear[year].level) {
      highestByYear[year] = {
        year: year,
        title: level.title,
        level: level.level,
        imageUrl: level.imageUrl,
        completedAt: level.completedAt,
        progress: level.progress,
        medalImageUrl: level.medalImageUrl,
        active: level.active,
      };
    }
  });

  // Convert to array sorted by year descending (most recent first)
  return Object.values(highestByYear).sort((a, b) => b.year.localeCompare(a.year));
};
