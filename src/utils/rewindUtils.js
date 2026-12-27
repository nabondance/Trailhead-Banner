// Utility functions for processing rewind data
import { getHighestAgentblazerRankPerYear } from './dataUtils';
import { padTrailheadDate } from './trailheadDate';

// Trailhead dates have no leading zeros ("2026-1-5"), which JavaScript reads in the host's time zone. Padded, they are
// ISO dates, read as UTC like the year bounds below: the same year and month on any host
export function parseTrailheadDate(value) {
  return new Date(padTrailheadDate(value));
}

// Filter data to only include items from the specified year
export function filterDataByYear(data, year) {
  const yearStart = new Date(`${year}-01-01`);
  const yearEnd = new Date(`${year + 1}-01-01`);

  // Filter stamps by eventDate
  const yearlyStamps =
    data.stampsData.edges?.filter((edge) => {
      const earnedDate = parseTrailheadDate(edge.node.eventDate);
      return earnedDate >= yearStart && earnedDate < yearEnd;
    }) || [];

  // Filter certifications by dateCompleted
  const yearlyCertifications =
    data.certificationsData.certifications?.filter((cert) => {
      if (!cert.dateCompleted) return false;
      const completedDate = parseTrailheadDate(cert.dateCompleted);
      return completedDate >= yearStart && completedDate < yearEnd;
    }) || [];

  return {
    stamps: yearlyStamps,
    certifications: yearlyCertifications,
  };
}

// Generate a summary of the user's year in review
export function generateRewindSummary({
  rankData,
  certificationsData,
  stampsData,
  yearlyData,
  year,
  username,
  agentblazerData,
}) {
  const summary = {
    username,
    year,
    yearlyStamps: yearlyData.stamps.length,
    yearlyCertifications: yearlyData.certifications.length,
    totalStamps: stampsData.totalCount || 0,
    totalCertifications: certificationsData.certifications.length || 0,
    currentRank: rankData.rank?.title || 'Unknown',
    currentPoints: rankData.earnedPointsSum || 0,
    currentBadges: rankData.earnedBadgesCount || 0,
    currentTrails: rankData.completedTrailCount || 0,
    agentblazerRank: getAgentblazerRankForYear(agentblazerData?.learnerStatusLevels, year),
  };

  // Add monthly breakdown for certifications and stamps
  summary.monthlyCertifications = getMonthlyBreakdown(yearlyData.certifications, 'dateCompleted');
  summary.monthlyStamps = getMonthlyBreakdown(yearlyData.stamps, 'eventDate');

  // Add certification products breakdown
  summary.certificationProducts = getCertificationProducts(yearlyData.certifications);

  // Most active month (certifications only)
  summary.mostActiveMonth = getMostActiveMonth(yearlyData.certifications);

  // Add timeline data for monthly activities
  summary.timelineData = getTimelineData(yearlyData);

  // Add combined list of all certifications and stamps for the year
  summary.yearlyAchievements = getCombinedAchievements(yearlyData);

  return summary;
}

// Get monthly breakdown of activities
export function getMonthlyBreakdown(items, dateField) {
  const monthly = Array(12).fill(0);

  items.forEach((item) => {
    const source = item.node ?? item;
    const date = parseTrailheadDate(source[dateField]);

    if (!isNaN(date.getTime())) {
      monthly[date.getUTCMonth()]++;
    }
  });

  return monthly;
}

// Get certification products breakdown
export function getCertificationProducts(certifications) {
  const products = {};

  certifications.forEach((cert) => {
    const product = cert.product || 'Other';
    products[product] = (products[product] || 0) + 1;
  });

  return products;
}

// Get Agentblazer rank achieved in the specified year
export function getAgentblazerRankForYear(learnerStatusLevels, year) {
  if (!learnerStatusLevels || learnerStatusLevels.length === 0) {
    return null;
  }

  // Use the utility function to get the highest rank per year (already filtered for completed ranks)
  const highestRanksPerYear = getHighestAgentblazerRankPerYear(learnerStatusLevels);

  // Find the rank for the specified year
  const rankForYear = highestRanksPerYear.find((rank) => rank.year === year.toString());

  if (!rankForYear) {
    return null;
  }

  return {
    statusName: 'Agentblazer',
    title: rankForYear.title,
    level: rankForYear.level,
    imageUrl: rankForYear.imageUrl,
    completedAt: rankForYear.completedAt,
  };
}

// Find the most active month (certifications only)
export function getMostActiveMonth(certifications) {
  const monthly = Array(12).fill(0);
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  certifications.forEach((cert) => {
    const date = parseTrailheadDate(cert.dateCompleted);
    if (!isNaN(date.getTime())) {
      monthly[date.getUTCMonth()]++;
    }
  });

  const maxActivity = Math.max(...monthly);
  const mostActiveMonthIndex = monthly.indexOf(maxActivity);

  return {
    month: maxActivity > 0 ? monthNames[mostActiveMonthIndex] : null,
    count: maxActivity,
  };
}

// Get timeline data grouped by month with activities sorted properly
export function getTimelineData(yearlyData) {
  const activitiesByMonth = {};

  // Add certifications to monthly data
  yearlyData.certifications.forEach((cert) => {
    const date = parseTrailheadDate(cert.dateCompleted);
    const monthIndex = date.getUTCMonth();

    if (!activitiesByMonth[monthIndex]) {
      activitiesByMonth[monthIndex] = { certifications: [], stamps: [] };
    }
    activitiesByMonth[monthIndex].certifications.push(cert);
  });

  // Add stamps to monthly data
  yearlyData.stamps.forEach((stamp) => {
    const date = parseTrailheadDate(stamp.node.eventDate);
    const monthIndex = date.getUTCMonth();

    if (!activitiesByMonth[monthIndex]) {
      activitiesByMonth[monthIndex] = { certifications: [], stamps: [] };
    }
    activitiesByMonth[monthIndex].stamps.push(stamp.node);
  });

  // Process each month to create sorted activity arrays
  Object.keys(activitiesByMonth).forEach((monthIndex) => {
    const monthData = activitiesByMonth[monthIndex];
    const monthActivities = [];

    // Add certifications with type and date
    monthData.certifications.forEach((cert) => {
      monthActivities.push({
        type: 'certification',
        data: cert,
        date: parseTrailheadDate(cert.dateCompleted),
        logoUrl: cert.logoUrl,
        folder: 'certifications',
      });
    });

    // Add stamps with type and date
    monthData.stamps.forEach((stamp) => {
      monthActivities.push({
        type: 'stamp',
        data: stamp,
        date: parseTrailheadDate(stamp.eventDate),
        logoUrl: stamp.iconUrl,
        folder: 'stamps',
      });
    });

    // Sort by date (earliest first), but prioritize certifications
    monthActivities.sort((a, b) => {
      if (a.type === 'certification' && b.type === 'stamp') return -1;
      if (a.type === 'stamp' && b.type === 'certification') return 1;
      return a.date - b.date;
    });

    // Store the sorted activities for this month
    activitiesByMonth[monthIndex].sortedActivities = monthActivities;
  });

  return activitiesByMonth;
}

// Get combined list of certifications and stamps for the year
export function getCombinedAchievements(yearlyData) {
  const achievements = [];

  // Add certifications
  yearlyData.certifications.forEach((cert) => {
    achievements.push({
      type: 'certification',
      logoUrl: cert.logoUrl,
      name: cert.title,
      folder: 'certifications',
      date: parseTrailheadDate(cert.dateCompleted),
      data: cert,
    });
  });

  // Add stamps
  yearlyData.stamps.forEach((stamp) => {
    achievements.push({
      type: 'stamp',
      logoUrl: stamp.node.iconUrl,
      name: stamp.node.name,
      folder: 'stamps',
      date: parseTrailheadDate(stamp.node.eventDate),
      data: stamp.node,
    });
  });

  // Sort by date (earliest first), but prioritize certifications over stamps
  achievements.sort((a, b) => {
    if (a.type === 'certification' && b.type === 'stamp') return -1;
    if (a.type === 'stamp' && b.type === 'certification') return 1;
    return a.date - b.date;
  });

  return achievements;
}
