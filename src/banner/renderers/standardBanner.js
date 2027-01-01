import { createCanvas } from '@napi-rs/canvas';
import crypto from 'crypto';
import {
  Background,
  RankLogo,
  Counters,
  Certifications,
  Superbadges,
  Agentblazer,
  MvpRibbon,
  Watermark,
  Stamps,
  SfdxHardisBadge,
} from '../components/index.js';
import { BANNER_SIZES } from '../bannerSizes.js';
import { clearOfPhotoMargin, devicesCovering } from '../linkedInPlacements.js';
import { encodePng } from '../../utils/pngUtils.js';

/**
 * Standard Banner Renderer
 * Generates the standard Trailhead banner (1584 × 396px)
 */

const {
  width: CANVAS_WIDTH,
  height: CANVAS_HEIGHT,
  fit: BACKGROUND_FIT,
  fadeZones: FADE_ZONES,
} = BANNER_SIZES.standard;
const TOP_PART_RATIO = 1 / 4;
const BOTTOM_PART_RATIO = 3 / 4;
const RIGHT_PART_RATIO = 7 / 10;

// Drawn at full size then scaled down: the drawing itself is fast, and every component keeps its exact layout
function toPreview(canvas) {
  const half = createCanvas(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  half.getContext('2d').drawImage(canvas, 0, 0, half.width, half.height);
  return half.toBuffer('image/webp', 85);
}

/**
 * Generate standard banner
 * @param {Object} data - All data needed for banner generation
 * @param {Object} data.rankData - Rank data from API
 * @param {Object} data.badgesData - Badges data from API
 * @param {Object} data.superbadgesData - Superbadges data from API
 * @param {Object} data.certificationsData - Certifications data from API
 * @param {Object} data.mvpData - MVP data from API
 * @param {Object} data.agentblazerData - Agentblazer data from API
 * @param {Object} data.stampsData - Stamps data from API
 * @param {Object} data.communityData - Community Q&A stats from API
 * @param {Object} data.sfdxHardisBadgeBundle - Public badge metadata and preloaded banner image
 * @param {Object} options - Generation options
 * @param {Object} [output]
 * @param {boolean} [output.preview] - Half-size WebP instead of the full PNG
 * @param {boolean} [output.watermark] - Decided by the server, never read from `options`: those are the request's body
 * @returns {Promise<Object>} Banner result { bannerUrl, warnings, hash, timings, certificationsCoveredOn }: the last one
 *   lists the devices where the LinkedIn photo covers a certification
 */
async function generateStandardBanner(data, options = {}, { preview = false, watermark = true } = {}) {
  const startTime = Date.now();
  const warnings = [];
  const timings = {};

  // Create canvas and context
  const canvas = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT);
  const ctx = canvas.getContext('2d');

  // ============================================================
  // PHASE 1: PREPARE ALL COMPONENTS IN PARALLEL
  // ============================================================
  let prepareStartTime = Date.now();

  const topLogoHeight = CANVAS_HEIGHT * TOP_PART_RATIO * 0.9;

  // Prepare certifications (needs layout constraints)
  const certifYPosition = CANVAS_HEIGHT * TOP_PART_RATIO + 20;
  const certLayout = {
    availableWidth: CANVAS_WIDTH,
    availableHeight: CANVAS_HEIGHT * BOTTOM_PART_RATIO * 0.95,
    spacing: 5,
    startY: certifYPosition,
    clearMargin: options.certificationsClearOfPhoto
      ? (logosFrom) => clearOfPhotoMargin('standard', logosFrom, { width: CANVAS_WIDTH, height: CANVAS_HEIGHT })
      : undefined,
  };
  // Awaited with the superbadges below: their logos are downloaded while the other components load
  const certificationsPromise = Certifications.prepareCertifications(data.certificationsData, options, certLayout);
  // If another component fails first, a later failure here must not be an unhandled rejection
  certificationsPromise.catch(() => {});

  // Same for the superbadge logos: their layout needs the stamps, so it is handed over once known
  let setSuperbadgeLayout;
  const superbadgesPromise = Superbadges.prepareSuperbadges(
    data.superbadgesData,
    options,
    new Promise((resolve) => {
      setSuperbadgeLayout = resolve;
    })
  );
  superbadgesPromise.catch(() => {});

  const [backgroundPrep, rankLogoPrep, agentblazerPrep, mvpRibbonPrep, watermarkPrep, stampsPrep, sfdxHardisPrep] =
    await Promise.all([
      Background.prepareBackground(options, data, { preview }),
      RankLogo.prepareRankLogo(data.rankData, options, CANVAS_HEIGHT),
      Agentblazer.prepareAgentblazer(data.agentblazerData, options),
      MvpRibbon.prepareMvpRibbon(data.mvpData),
      watermark ? Watermark.prepareWatermark() : null,
      Stamps.prepareStamps(data.stampsData, options, { logoHeight: topLogoHeight }),
      SfdxHardisBadge.prepareSfdxHardisBadge(data.sfdxHardisBadgeBundle, options, {
        logoHeight: topLogoHeight,
      }),
    ]);

  timings.background_load_ms = backgroundPrep.timings?.load_ms;
  timings.rank_logo_load_ms = rankLogoPrep.timings?.load_ms;
  timings.agentblazer_load_ms = agentblazerPrep.timings?.load_ms;
  timings.stamps_download_ms = stampsPrep.timings?.download_ms;
  timings.stamps_count = Stamps.getStampsCounts(stampsPrep).displayed;
  timings.sfdx_hardis_badge_load_ms = sfdxHardisPrep.timings?.load_ms;
  timings.sfdx_hardis_badge_level = sfdxHardisPrep.badge?.level;

  // Prepare counters (needs rank logo dimensions)
  const countersPrep = await Counters.prepareCounters(data, options);
  timings.counters_prepare_ms = countersPrep.timings?.prepare_ms;

  // Allocate top-band width between stamps and superbadges.
  // The midpoint is a cap, not a wall: each side is guaranteed min(natural, half)
  // and reclaims whatever the other side doesn't use. When no program badge is
  // shown, superbadges keep their legacy 70% zone.
  const AGENTBLAZER_X = 370;
  const STAMP_ZONE_GAP = 20;
  const SFDX_HARDIS_BADGE_GAP = 10;
  const agentblazerDims = Agentblazer.getAgentblazerDimensions(agentblazerPrep);
  const sfdxHardisDims = SfdxHardisBadge.getSfdxHardisBadgeDimensions(sfdxHardisPrep);
  const sfdxHardisBadgeX = AGENTBLAZER_X + (agentblazerDims.width > 0 ? agentblazerDims.width + 10 : 0);
  const stampZoneStart =
    sfdxHardisBadgeX + (sfdxHardisDims.width > 0 ? sfdxHardisDims.width + SFDX_HARDIS_BADGE_GAP : 0);

  let stampZone = null;
  let superbadgeAvailableWidth = CANVAS_WIDTH * RIGHT_PART_RATIO;

  if (stampsPrep.shouldRender || sfdxHardisPrep.shouldRender) {
    const topBandAvailable = Math.max(CANVAS_WIDTH - stampZoneStart - STAMP_ZONE_GAP, 0);
    const superbadgesNaturalWidth = Superbadges.getSuperbadgesNaturalWidth(
      data.superbadgesData,
      options,
      topLogoHeight
    );
    const stampsAllocatedWidth = stampsPrep.shouldRender
      ? Math.min(stampsPrep.naturalWidth, Math.max(topBandAvailable / 2, topBandAvailable - superbadgesNaturalWidth))
      : 0;
    stampZone = stampsPrep.shouldRender ? { x: stampZoneStart, width: stampsAllocatedWidth } : null;
    superbadgeAvailableWidth = Math.max(topBandAvailable - stampsAllocatedWidth, 0);
  }

  setSuperbadgeLayout({ availableWidth: superbadgeAvailableWidth, logoHeight: topLogoHeight });
  const [certificationsPrep, superbadgesPrep] = await Promise.all([certificationsPromise, superbadgesPromise]);
  timings.certifications_download_ms = certificationsPrep.timings?.download_ms;
  timings.certifications_prep_ms = certificationsPrep.timings?.prep_ms;
  timings.certifications_count = certificationsPrep.counts.displayed;
  timings.certifications_detailed = certificationsPrep.timings?.detailed;
  timings.superbadges_download_ms = superbadgesPrep.timings?.download_ms;
  timings.superbadges_count = Superbadges.getSuperbadgesCounts(superbadgesPrep).displayed;

  timings.preparation_total_ms = Date.now() - prepareStartTime;

  // ============================================================
  // PHASE 2: RENDER ALL COMPONENTS SEQUENTIALLY
  // ============================================================

  // 1. Background (always first)
  await Background.renderBackground(ctx, backgroundPrep, CANVAS_WIDTH, CANVAS_HEIGHT, {
    fit: BACKGROUND_FIT,
    fadeZones: FADE_ZONES,
  });

  // 2. Rank Logo (top-left)
  await RankLogo.renderRankLogo(ctx, rankLogoPrep, 0, 0);

  // 3. Counters (fixed position in top area)
  const counterStartX = 160;
  const counterStartY = 5;
  const countersRenderTiming = await Counters.renderCounters(ctx, countersPrep, counterStartX, counterStartY);
  timings.counters_draw_ms = countersRenderTiming?.render_ms;

  // 4. Agentblazer (top area, fixed position)
  await Agentblazer.renderAgentblazer(ctx, agentblazerPrep, AGENTBLAZER_X, 5);

  // 4b. Highest sfdx-hardis training badge (top area, after Agentblazer)
  await SfdxHardisBadge.renderSfdxHardisBadge(ctx, sfdxHardisPrep, sfdxHardisBadgeX, 10);

  // 4c. Stamps (top area, after program badges)
  if (stampZone) {
    const stampsRenderTiming = await Stamps.renderStamps(ctx, stampsPrep, stampZone.x, 10, stampZone.width);
    timings.stamps_render_ms = stampsRenderTiming?.render_ms;
  }

  // 5. Certifications (bottom area)
  const certificationsRenderTiming = await Certifications.renderCertifications(
    ctx,
    certificationsPrep,
    0,
    certifYPosition
  );
  timings.certifications_render_ms = certificationsRenderTiming?.render_ms;

  // 6. Superbadges (top-right area)
  const superbadgeAbsoluteX = CANVAS_WIDTH - superbadgeAvailableWidth;
  const superbadgeY = 10;
  const superbadgesRenderTiming = await Superbadges.renderSuperbadges(
    ctx,
    superbadgesPrep,
    superbadgeAbsoluteX,
    superbadgeY
  );
  timings.superbadges_render_ms = superbadgesRenderTiming?.render_ms;

  // 7. MVP Ribbon (top-right corner, rotated)
  await MvpRibbon.renderMvpRibbon(ctx, mvpRibbonPrep, CANVAS_WIDTH);

  // 8. Watermark (bottom-right corner)
  if (watermarkPrep) await Watermark.renderWatermark(ctx, watermarkPrep, CANVAS_WIDTH, CANVAS_HEIGHT);
  timings.mvp_ribbon_load_ms = mvpRibbonPrep.timings?.load_ms;
  timings.watermark_load_ms = watermarkPrep?.timings?.load_ms;

  // ============================================================
  // PHASE 3: COLLECT WARNINGS AND ENCODE
  // ============================================================

  // Collect warnings from all components
  warnings.push(...Background.getBackgroundWarnings(backgroundPrep));
  warnings.push(...RankLogo.getRankLogoWarnings(rankLogoPrep));
  warnings.push(...Counters.getCountersWarnings(countersPrep));
  warnings.push(...Certifications.getCertificationsWarnings(certificationsPrep));
  warnings.push(...Superbadges.getSuperbadgesWarnings(superbadgesPrep));
  warnings.push(...Stamps.getStampsWarnings(stampsPrep));
  warnings.push(...SfdxHardisBadge.getSfdxHardisBadgeWarnings(sfdxHardisPrep));
  warnings.push(...Agentblazer.getAgentblazerWarnings(agentblazerPrep));
  warnings.push(...MvpRibbon.getMvpRibbonWarnings(mvpRibbonPrep));
  warnings.push(...Watermark.getWatermarkWarnings(watermarkPrep));

  // Convert canvas to banner
  const encodeStart = Date.now();
  const buffer = preview ? toPreview(canvas) : await encodePng(canvas);
  const bannerUrl = `data:image/${preview ? 'webp' : 'png'};base64,${buffer.toString('base64')}`;
  timings.canvas_encoding_ms = Date.now() - encodeStart;

  // Hash the image
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');

  timings.total_ms = Date.now() - startTime;

  console.log('Standard banner generation complete.');
  console.log('Warnings:', warnings);
  console.log('Image hash:', hash);
  console.log('Timings:', JSON.stringify(timings, null, 2));

  const certificationsCoveredOn = devicesCovering(
    'standard',
    Certifications.getCertificationBoxes(certificationsPrep, 0, certifYPosition),
    canvas
  );

  return { bannerUrl, warnings, hash, timings, certificationsCoveredOn };
}

export { generateStandardBanner };
