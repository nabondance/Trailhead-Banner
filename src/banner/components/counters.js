import { getCountersConfig, formatCounterValue, isCountedCertification } from '../../utils/imageUtils.js';
import { drawBadgeCounter } from '../../utils/drawUtils.js';
import { getHighestFdeLevel, getImplementationReadyCount, getEventStampCount } from '../../utils/stampUtils.js';
import { Timer } from '../../utils/timerUtils.js';
import COUNTERS from '../../data/counters.json';

const COUNTER_COLORS = Object.fromEntries(COUNTERS.map(({ id, color }) => [id, color]));

/**
 * Counter Badges Component
 * Renders badge counters (Badges, Superbadges, Certifications, Trails, Points, Stamps,
 * Answers, Best Answers, Questions, Followers, Following, Groups)
 */

/**
 * Prepare counter badges for rendering
 * @param {Object} data - All data needed for counters
 * @param {Object} data.badgesData - Badges data from API
 * @param {Object} data.superbadgesData - Superbadges data from API
 * @param {Object} data.certificationsData - Certifications data from API
 * @param {Object} data.rankData - Rank data (for trail count and points)
 * @param {Object} data.stampsData - Stamps data from API
 * @param {Object} data.communityData - Community Q&A stats and connections from API
 * @param {Object} options - Component options
 * @param {Array<string>} options.counterOrder - Order of counters to display
 * @param {boolean} options.includeExpiredCertifications - Include expired certs in count
 * @param {boolean} options.includeRetiredCertifications - Include retired certs in count
 * @returns {Promise<Object>} Prepared counter data
 */
async function prepareCounters(data, options = {}) {
  const timer = new Timer();
  timer.start('prepare');
  const warnings = [];

  // Company-specific counters (pre-computed by companyDataUtils)
  // When present, these override the standard calculations for shared counter types.
  const cc = data.companyCounters || {};

  // Extract counts from data (company pre-computed values take precedence)
  const badgeCount = cc.badge ?? data.badgesData?.trailheadStats?.earnedBadgesCount ?? 0;
  const superbadgeCount = cc.superbadge ?? data.superbadgesData?.trailheadStats?.superbadgeCount ?? 0;
  const certificationCount =
    cc.certification ??
    (
      data.certificationsData?.certifications?.filter((cert) =>
        isCountedCertification(cert, {
          includeExpired: options.includeExpiredCertifications,
          includeRetired: options.includeRetiredCertifications,
        })
      ) || []
    ).length;
  const trailCount = data.rankData?.completedTrailCount || 0;
  const pointCount = data.rankData?.earnedPointsSum || 0;
  const stampCount = data.stampsData?.totalCount || 0;
  const fdeLevel = getHighestFdeLevel(data.stampsData?.edges);
  const implementationReadyCount = getImplementationReadyCount(data.stampsData?.edges);
  const eventStampCount = getEventStampCount(data.stampsData?.edges);
  const answerCount = data.communityData?.questionAndAnswersStats?.answersCount || 0;
  const bestAnswerCount = data.communityData?.questionAndAnswersStats?.bestAnswersCount || 0;
  const questionCount = data.communityData?.questionAndAnswersStats?.questionsCount || 0;
  const followerCount = data.communityData?.communityConnections?.followers?.totalCount || 0;
  const followingCount = data.communityData?.communityConnections?.following?.totalCount || 0;
  const groupCount = data.communityData?.communityConnections?.groups?.totalCount || 0;

  // Banner labels; the colors come from counters.json, shared with the forms
  const COUNTER_MAP = {
    badge: { data: badgeCount, label: 'Badge' },
    superbadge: { data: superbadgeCount, label: 'Superbadge' },
    certification: { data: certificationCount, label: 'Certification' },
    trail: { data: trailCount, label: 'Trail' },
    point: { data: pointCount, label: 'Point' },
    stamp: { data: stampCount, label: 'Stamp' },
    'event-stamp': { data: eventStampCount, label: 'Event Stamp' },
    'fde-level': { data: fdeLevel, label: 'FDE Level', pluralize: false },
    'implementation-ready': {
      data: implementationReadyCount,
      label: 'Impl. Ready', // kept short so it stays legible in the fixed-width badge
      pluralize: false,
    },
    answer: { data: answerCount, label: 'Answer' },
    'best-answer': { data: bestAnswerCount, label: 'Best Answer' },
    question: { data: questionCount, label: 'Question' },
    follower: { data: followerCount, label: 'Follower' },
    following: { data: followingCount, label: 'Following' },
    group: { data: groupCount, label: 'Group' },
    // Company-only counters
    people: { data: cc.people || 0, label: 'Trailblazer' },
    ranger: { data: cc.ranger || 0, label: 'Ranger' },
    mvp: { data: cc.mvp || 0, label: 'MVP' },
    cta: { data: cc.cta || 0, label: 'CTA' },
  };

  // Get counter configuration (scale and spacing)
  const counterConfig = getCountersConfig(options);

  // Build list of counters to display
  const countersToDisplay = [];
  const counterOrder = [...new Set(Array.isArray(options.counterOrder) ? options.counterOrder : [])];

  for (const counterId of counterOrder) {
    const counter = COUNTER_MAP[counterId];
    if (!counter) continue;

    const shouldShow = counter.data > 0;
    if (shouldShow) {
      countersToDisplay.push({
        id: counterId,
        // Pluralize from the raw count — the displayed value may be abbreviated
        label: counter.pluralize !== false && counter.data > 1 ? `${counter.label}s` : counter.label,
        // All counters share the same abbreviation rule (exact < 10k, then k/M/B)
        value: formatCounterValue(counter.data),
        color: COUNTER_COLORS[counterId],
      });
    }
  }

  return {
    counters: countersToDisplay,
    config: counterConfig,
    warnings,
    timings: timer.end('prepare').get(),
  };
}

/**
 * Render counter badges to canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} prepared - Prepared counter data from prepareCounters()
 * @param {number} startX - Starting X position
 * @param {number} startY - Starting Y position
 */
async function renderCounters(ctx, prepared, startX, startY) {
  const timer = new Timer();
  timer.start('render');

  if (!prepared.counters || prepared.counters.length === 0) {
    console.debug('No counters to render');
    return timer.end('render').get();
  }

  const { counters, config } = prepared;
  const badgeScale = config.badgeCounterScale;
  const yDelta = config.badgeCounterYDelta;

  let currentY = startY;

  for (const counter of counters) {
    try {
      await drawBadgeCounter(ctx, counter.label, counter.value, startX, currentY, badgeScale, counter.color);
      currentY += yDelta;
    } catch (error) {
      console.error(`Error drawing ${counter.label} counter:`, error);
      prepared.warnings.push(`Error drawing ${counter.label} counter: ${error.message}`);
    }
  }

  return timer.end('render').get();
}

/**
 * Get warnings from counter preparation/rendering
 * @param {Object} prepared - Prepared counter data
 * @returns {Array<string>} Warnings
 */
function getCountersWarnings(prepared) {
  return prepared?.warnings || [];
}

export { prepareCounters, renderCounters, getCountersWarnings };
