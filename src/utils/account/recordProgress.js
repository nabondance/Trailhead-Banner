import { supabase as serviceClient } from '../supabaseUtils';
import { countCertifications, countSuperbadges, currentAgentblazer } from './trailheadFigures';

/** The figures of the Trailhead data a banner loaded. One its options did not need is left out, never 0. */
function figuresOf({ rankData, certificationsData, superbadgesData, agentblazerData }) {
  const figures = {
    badges: rankData.earnedBadgesCount,
    superbadges: countSuperbadges(superbadgesData.earnedAwards?.edges),
    certifications: certificationsData.certifications && countCertifications(certificationsData.certifications),
    points: rankData.earnedPointsSum,
    trails: rankData.completedTrailCount,
    rank: rankData.rank?.title,
    agentblazer: currentAgentblazer(agentblazerData.learnerStatusLevels),
  };
  return Object.fromEntries(Object.entries(figures).filter(([, value]) => value != null));
}

/**
 * Keeps today's figures (UTC) of the account's claimed profile: one row per day, and only the columns sent change, so
 * a figure written earlier the same day stays when this banner did not load it. Throws when it can't be saved.
 * @param {{ userId: string|null, thUserId: string|undefined, data: Object }} banner - `data` from drawStandardBanner
 */
export async function recordProgress({ userId, thUserId, data }) {
  if (!userId || !thUserId || !serviceClient) return;
  const figures = figuresOf(data);
  if (Object.keys(figures).length === 0) return;
  const { data: profile, error: readError } = await serviceClient
    .from('profiles')
    .select('th_user_id')
    .eq('id', userId)
    .maybeSingle();
  if (readError) throw new Error(readError.message);
  if (profile?.th_user_id !== thUserId) return;

  const { error } = await serviceClient
    .from('progress_snapshots')
    .upsert(
      { user_id: userId, th_user_id: thUserId, taken_on: new Date().toISOString().slice(0, 10), ...figures },
      { onConflict: 'user_id,th_user_id,taken_on' }
    );
  if (error) throw new Error(error.message);
}
