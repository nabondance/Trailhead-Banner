import { waitUntil } from '@vercel/functions';
import SupabaseUtils from '../../../utils/supabaseUtils';
import { getMaintenanceInfoMessages } from '../../../utils/certificationMaintenanceUtils';
import { normalizeStandardOptions } from '../../../banner/api/validators';
import { createTimingTracker, handleBannerError, sendInvalidUsername } from '../../../banner/api/shared';
import { drawStandardBanner } from '../../../banner/api/standardBanner';
import { enforceRateLimit } from '../../../utils/rateLimit';
import { keepLatestBanner } from '../../../utils/account/latestBannerImage';
import { tinyPreview } from '../../../utils/tinyPreview';
import { recordProgress } from '../../../utils/account/recordProgress';
import { checkSponsor } from '../../../utils/account/githubSponsor';
import { readWatermarkAccess, refusalOf } from '../../../utils/account/watermark';
import { findApiUser } from '../../../utils/auth/apiClient';
import { refreshShowcase } from '../../../utils/account/showcaseImage';
import { getRequestUserIdWithoutRefresh } from '../../../utils/auth/requestUserId';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '5mb',
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!(await enforceRateLimit(req, res, 'standard'))) return;

  const startTime = Date.now();
  const timings = createTimingTracker();
  const options = normalizeStandardOptions(req.body);

  try {
    // Validate required fields
    if (!options.username) {
      return res.status(400).json({
        error: 'Username is required',
        validationError: true,
      });
    }

    // The only banners that read the session before they are drawn
    const access = options.displayWatermark === false ? await readWatermarkAccess(() => findApiUser(req, res)) : null;

    const {
      invalid,
      unavailable,
      imageUrl,
      imageHash,
      certificationsCoveredOn,
      warnings,
      watermark,
      failedQueries,
      cacheSummary,
      profileData,
      ...data
    } = await drawStandardBanner(options, { timings, unmarkedFor: access?.thUserId });
    if (invalid) return sendInvalidUsername(res, { invalid, unavailable });

    // Collect info messages
    const infoMessages = getMaintenanceInfoMessages(data.certificationsData.certifications || []);

    // Calculate total timing
    const allTimings = timings.get();
    allTimings.total_ms = Date.now() - startTime;
    allTimings.other_ms =
      allTimings.total_ms -
      (allTimings.username_validation_ms || 0) -
      allTimings.graphql_queries_ms -
      allTimings.image_generation_ms;

    // Log timing breakdown
    console.log('[Banner] Full Timings:', JSON.stringify(allTimings, null, 2));
    console.log(
      `[Banner] Total: ${allTimings.total_ms}ms | GraphQL: ${allTimings.graphql_queries_ms}ms (${cacheSummary.cache_hits}/${cacheSummary.total_queries} cached) | Image: ${allTimings.image_generation_ms}ms | Other: ${allTimings.other_ms}ms`
    );

    // Update Supabase counter (non-blocking)
    const thb_data = {
      th_username: options.username,
      thb_processing_time: allTimings.total_ms,
      options,
      bannerHash: imageHash,
      ...data,
      profileData,
      mvpUnavailable: failedQueries.includes('GET_MVP_STATUS'),
      timings: allTimings,
    };
    // waitUntil keeps the function alive after the response so the insert can finish.
    // The signed-in user (if any) is looked up there too, so auth never delays the banner. One already known is reused:
    // its session may have been refreshed, and the request's cookie is then out of date
    waitUntil(
      Promise.resolve(access?.user?.id ?? getRequestUserIdWithoutRefresh(req))
        .then((userId) =>
          Promise.all([
            SupabaseUtils.updateBannerCounter({ ...thb_data, userId }),
            keepLatestBanner({ userId, thUserId: profileData.id, imageUrl, makePreview: tinyPreview }).catch(
              (error) => {
                console.error('[Account] Latest banner not kept:', error.message);
              }
            ),
            recordProgress({ userId, thUserId: profileData.id, data }).catch((error) => {
              console.error('[Account] Progress not recorded:', error.message);
            }),
            refreshShowcase({ userId, thUserId: profileData.id, options }).catch((error) => {
              console.error('[Account] Showcase not refreshed:', error.message);
            }),
          ])
        )
        .catch((error) => {
          console.error('Error updating banner counter:', error.message);
        })
    );

    if (access?.outdated) waitUntil(checkSponsor(access.user));

    // Send response
    return res.status(200).json({
      imageUrl,
      certificationsCoveredOn,
      warnings: access && watermark ? [...warnings, refusalOf(access)] : warnings,
      infoMessages,
      timings: allTimings,
      // read by the banner preview check in CI
      sfdxHardisBadgesData: data.sfdxHardisBadgesData,
    });
  } catch (error) {
    return handleBannerError(error, res, 'standard banner', { username: options?.username });
  }
}
