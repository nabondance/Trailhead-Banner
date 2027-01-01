import { loadImage } from '@napi-rs/canvas';
import { getLocalCertificationData } from '../../utils/dataUtils.js';
import { calculateCertificationsDesign, sortCertifications, isCountedCertification } from '../../utils/imageUtils.js';
import {
  applyGrayscaleToCanvas,
  cropImage,
  generatePlusXCertificationsSvg,
  generateCountBadgeSvg,
  loadSvgImage,
} from '../../utils/drawUtils.js';
import { getImage, getCertificationFileName } from '../../utils/cacheUtils.js';
import { uploadImage } from '../../utils/blobUtils.js';
import { encodePng } from '../../utils/pngUtils.js';
import { Timer } from '../../utils/timerUtils.js';

/**
 * Certifications Grid Component
 * Handles certification filtering, loading, cropping, grayscale, layout, and rendering
 */

/**
 * Filter certifications based on options
 * @param {Array} certifications - All certifications from API
 * @param {Object} options - Filtering options
 * @returns {Array} Filtered certifications
 */
function filterCertifications(certifications, options = {}) {
  if (!certifications || !Array.isArray(certifications)) {
    return [];
  }

  // Default all display flags to true when undefined
  const includeExpired = options.includeExpiredCertifications ?? false;
  const includeRetired = options.includeRetiredCertifications ?? false;
  const displaySalesforce = options.displaySalesforceCertifications ?? true;
  const displayAccredited = options.displayAccreditedProfessionalCertifications ?? true;

  return certifications.filter(
    (cert) =>
      isCountedCertification(cert, { includeExpired, includeRetired }) &&
      (displaySalesforce || cert.title.includes('Accredited Professional')) &&
      (displayAccredited || !cert.title.includes('Accredited Professional'))
  );
}

/**
 * Prepare certifications for rendering
 * @param {Object} certificationsData - Certifications data from API
 * @param {Object} options - Component options
 * @param {Object} layout - Layout constraints { availableWidth, availableHeight, spacing }, and to keep clear of the
 *   LinkedIn photo { startY, clearMargin }: see clearOfPhotoMargin, `clearMargin` takes its `logosFrom`
 * @returns {Promise<Object>} Prepared certification data
 */
async function prepareCertifications(certificationsData, options = {}, layout) {
  const timer = new Timer();
  timer.start('total');
  const warnings = [];

  // Validate layout parameters
  if (!layout || !Number.isFinite(layout.availableWidth) || !Number.isFinite(layout.availableHeight)) {
    throw new Error('prepareCertifications: missing or invalid layout.availableWidth/availableHeight');
  }

  // Filter certifications
  let certifications = filterCertifications(certificationsData?.certifications, options);
  const totalCertifications = certifications.length;

  // Category and difficulty only exist in the local data: the sort, and so the limit, need them
  certifications = certifications.map((cert) => {
    const local = getLocalCertificationData(cert);
    return { ...cert, category: local?.category || '', difficulty: local?.difficulty || '' };
  });

  // Sort certifications
  certifications = sortCertifications(certifications, options.certificationSort, options.certificationSortOrder);

  // Limit to X after sorting: the standard banner keeps the last X; the company
  // banner passes 'first' to keep the top of its sort (e.g. most-held)
  if (options.displayLastXCertifications && options.lastXCertifications) {
    certifications =
      options.certificationLimitKeep === 'first'
        ? certifications.slice(0, options.lastXCertifications)
        : certifications.slice(-options.lastXCertifications);
  }

  const displayedCertifications = certifications.length;
  const hiddenCertifications = totalCertifications - displayedCertifications;

  // Track detailed timing
  const certTimings = {
    getImage_times: [],
    loadImage_times: [],
    cropImage_times: [],
    grayscale_times: [],
    blob_cache_hits: 0,
    blob_cache_misses: 0,
    cropped_cache_hits: 0,
    cropped_cache_misses: 0,
  };

  // Download all certification logos in parallel
  timer.start('download');
  const logoPromises = certifications.map(async (cert) => {
    if (!cert.logoUrl) {
      return null;
    }

    try {
      console.debug('Loading certification logo from URL:', cert.logoUrl);

      let logo;
      let getImageTime = 0;
      let loadImageTime = 0;
      let cropTime = 0;

      // Try to get pre-cropped version first
      const getImageStart = Date.now();
      try {
        const croppedLogoResult = await getImage(cert.logoUrl, 'certifications_cropped');
        getImageTime = Date.now() - getImageStart;
        certTimings.getImage_times.push(getImageTime);
        certTimings.cropped_cache_hits++;

        // Track original blob cache status
        if (croppedLogoResult.cacheHit) {
          certTimings.blob_cache_hits++;
        } else {
          certTimings.blob_cache_misses++;
        }

        const croppedLogoBuffer = croppedLogoResult.buffer || croppedLogoResult;

        // Load the already-cropped image
        const loadImageStart = Date.now();
        logo = await loadImage(croppedLogoBuffer);
        loadImageTime = Date.now() - loadImageStart;
        certTimings.loadImage_times.push(loadImageTime);

        // No cropping needed!
        cropTime = 0;
        certTimings.cropImage_times.push(cropTime);
      } catch (error) {
        // Cropped version not cached - do full processing
        console.debug(`Cropped cache miss for ${cert.title}, processing now...`);
        certTimings.cropped_cache_misses++;

        const certificationLogoResult = await getImage(cert.logoUrl, 'certifications');
        getImageTime = Date.now() - getImageStart;
        certTimings.getImage_times.push(getImageTime);

        // Track cache hits/misses
        if (certificationLogoResult.cacheHit) {
          certTimings.blob_cache_hits++;
        } else {
          certTimings.blob_cache_misses++;
        }

        const certificationLogoBuffer = certificationLogoResult.buffer || certificationLogoResult;

        // Time loadImage
        const loadImageStart = Date.now();
        logo = await loadImage(certificationLogoBuffer);
        loadImageTime = Date.now() - loadImageStart;
        certTimings.loadImage_times.push(loadImageTime);

        // Time cropImage
        const cropStart = Date.now();
        const croppedBuffer = await encodePng(cropImage(logo)); // Crop the logo to remove extra space
        // Drawn from an image, never a canvas: only images are scaled down smoothly
        logo = await loadImage(croppedBuffer);
        cropTime = Date.now() - cropStart;
        certTimings.cropImage_times.push(cropTime);

        // Cache the cropped version for next time (non-blocking)
        uploadImage(croppedBuffer, getCertificationFileName(cert.logoUrl), 'certifications_cropped').catch((err) =>
          console.error(`Failed to cache cropped image for ${cert.title}:`, err)
        );
      }

      // Grayscale if needed
      if (cert.status.expired) {
        const grayscaleStart = Date.now();

        logo = await loadImage(await encodePng(applyGrayscaleToCanvas(logo)));

        const grayscaleTime = Date.now() - grayscaleStart;
        certTimings.grayscale_times.push(grayscaleTime);
      }

      return {
        logo,
        expired: cert.status.expired,
        retired: cert.status.title == 'Retired',
        dateCompleted: cert.dateCompleted,
        title: cert.title,
        product: cert.product,
        category: cert.category,
        difficulty: cert.difficulty,
        count: cert.count ?? 1,
      };
    } catch (error) {
      console.error(`Error loading logo for ${cert.title}:`, error);
      warnings.push(`Error loading logo for ${cert.title}: ${error.message}`);
      return null;
    }
  });

  // Wait for all logos to be downloaded and preserve order
  const logoResults = await Promise.all(logoPromises);
  timer.end('download');
  let certificationsLogos = logoResults.filter(Boolean);

  // Calculate statistics
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const avg = (arr) => (arr.length > 0 ? sum(arr) / arr.length : 0);

  const totalCerts = certTimings.getImage_times.length;
  const cacheHitRate = totalCerts > 0 ? certTimings.blob_cache_hits / totalCerts : 0;
  const croppedCacheHitRate = totalCerts > 0 ? certTimings.cropped_cache_hits / totalCerts : 0;

  const detailedTimings = {
    count: totalCerts,
    avg_getImage_ms: Math.round(avg(certTimings.getImage_times)),
    avg_loadImage_ms: Math.round(avg(certTimings.loadImage_times)),
    avg_cropImage_ms: Math.round(avg(certTimings.cropImage_times)),
    avg_grayscale_ms: Math.round(avg(certTimings.grayscale_times)),
    total_getImage_ms: Math.round(sum(certTimings.getImage_times)),
    total_loadImage_ms: Math.round(sum(certTimings.loadImage_times)),
    total_cropImage_ms: Math.round(sum(certTimings.cropImage_times)),
    total_grayscale_ms: Math.round(sum(certTimings.grayscale_times)),
    blob_cache_hits: certTimings.blob_cache_hits,
    blob_cache_misses: certTimings.blob_cache_misses,
    blob_cache_hit_rate: Math.round(cacheHitRate * 100) / 100,
    cropped_cache_hits: certTimings.cropped_cache_hits,
    cropped_cache_misses: certTimings.cropped_cache_misses,
    cropped_cache_hit_rate: Math.round(croppedCacheHitRate * 100) / 100,
  };

  console.log('Certification Processing Breakdown:', JSON.stringify(detailedTimings, null, 2));

  // Sort certification logos
  certificationsLogos = sortCertifications(
    certificationsLogos,
    options.certificationSort,
    options.certificationSortOrder
  );

  // Pre-load count badge SVG images for sharp rendering (company banner only)
  if (options.showCertCount) {
    await Promise.all(
      certificationsLogos.map(async (entry) => {
        if (entry && entry.count > 1) {
          entry.countBadgeImage = await loadSvgImage(generateCountBadgeSvg(entry.count, '#009edb'));
        }
      })
    );
  }

  // Add "+X" badge if certifications are hidden
  if (hiddenCertifications > 0) {
    const plusXBadgeImage = await loadSvgImage(generatePlusXCertificationsSvg(hiddenCertifications));
    certificationsLogos.push({ logo: plusXBadgeImage });
  }

  // Calculate layout
  let certifDesign = null;
  if (certificationsLogos.length > 0) {
    const designFrom = (margin) => {
      const design = calculateCertificationsDesign(
        certificationsLogos.map(({ logo }) => logo),
        layout.availableWidth - margin,
        layout.availableHeight,
        layout.spacing ?? 5,
        options.certificationAlignment
      );
      return { ...design, logoLineStartX: design.logoLineStartX.map((x) => x + margin) };
    };
    const boxesFrom = (margin) =>
      getCertificationBoxes({ logos: certificationsLogos, layout: designFrom(margin) }, 0, layout.startY);
    certifDesign = designFrom(layout.clearMargin?.(boxesFrom) ?? 0);
  }

  timer.end('total');
  timer.set('prep_ms', timer.timings.total_ms - timer.timings.download_ms);
  timer.set('detailed', detailedTimings);

  return {
    logos: certificationsLogos,
    layout: certifDesign,
    counts: {
      total: totalCertifications,
      displayed: displayedCertifications,
      hidden: hiddenCertifications,
    },
    showCertCount: options.showCertCount ?? false,
    warnings,
    timings: timer.get(),
  };
}

/**
 * Where each certification goes on the canvas
 * @param {Object} prepared - Prepared certification data from prepareCertifications()
 * @param {number} startX - Starting X position
 * @param {number} startY - Starting Y position
 * @returns {Array<{x: number, y: number, width: number, height: number}>} One box per logo, in order
 */
function getCertificationBoxes({ logos, layout }, startX, startY) {
  if (!layout) return [];

  const certifSpacing = layout.spacing ?? 5;
  let currentY = startY;
  let currentLine = 0;
  let currentX = startX + (layout.logoLineStartX[currentLine] ?? 0);

  return logos.map((_, i) => {
    const box = { x: currentX, y: currentY, width: layout.logoWidth, height: layout.logoHeight };
    currentX += layout.logoWidth + certifSpacing;

    // Move to the next row if the current row is full
    if ((i + 1) % layout.maxLogosPerLine === 0) {
      currentLine++;
      currentX = startX + (layout.logoLineStartX[currentLine] ?? 0);
      currentY += layout.logoHeight + certifSpacing;
    }
    return box;
  });
}

/**
 * Render certifications to canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} prepared - Prepared certification data from prepareCertifications()
 * @param {number} startX - Starting X position
 * @param {number} startY - Starting Y position
 */
async function renderCertifications(ctx, prepared, startX, startY) {
  const timer = new Timer();
  timer.start('render');

  if (!prepared.logos || prepared.logos.length === 0) {
    console.debug('No certifications to render');
    return timer.end('render').get();
  }

  const { logos, layout } = prepared;

  // Guard against missing layout
  if (!layout) {
    console.warn('No layout data available for certifications rendering');
    return timer.end('render').get();
  }

  const showCertCount = prepared.showCertCount ?? false;
  const boxes = getCertificationBoxes(prepared, startX, startY);

  for (let i = 0; i < logos.length; i++) {
    const { logo, retired, count, countBadgeImage } = logos[i];
    const { x: currentX, y: currentY } = boxes[i];

    // Set transparency for retired certifications
    if (retired) {
      ctx.globalAlpha = 0.5;
    } else {
      ctx.globalAlpha = 1.0;
    }

    ctx.drawImage(logo, currentX, currentY, layout.logoWidth, layout.logoHeight);

    // Draw ×N badge at bottom-right of the cert icon (company banner only)
    if (showCertCount && count > 1 && countBadgeImage) {
      const badgeRadius = layout.logoHeight * 0.14;
      const badgeCX = currentX + layout.logoWidth - badgeRadius * 1.8;
      const badgeCY = currentY + layout.logoHeight - badgeRadius * 0.9;
      ctx.globalAlpha = 1.0;
      ctx.drawImage(countBadgeImage, badgeCX - badgeRadius, badgeCY - badgeRadius, badgeRadius * 2, badgeRadius * 2);
    }
  }

  // Reset transparency
  ctx.globalAlpha = 1.0;

  return timer.end('render').get();
}

/**
 * Get warnings from certification preparation
 * @param {Object} prepared - Prepared certification data
 * @returns {Array<string>} Warnings
 */
function getCertificationsWarnings(prepared) {
  return prepared?.warnings || [];
}

export { prepareCertifications, renderCertifications, getCertificationBoxes, getCertificationsWarnings };
