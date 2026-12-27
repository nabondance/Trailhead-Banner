import { cache } from 'react';
import { cacheLife, unstable_cache } from 'next/cache';
import { supabase } from './supabaseUtils';
import { fetchGenerationCount } from './generationCountUtils';

const COUNT_TIMEOUT_MS = 5000;

const fetchCount = async (table, year) => {
  // Called during static builds too: a hung request must not stall the deploy
  const { count, error } = await fetchGenerationCount(supabase, table, {
    signal: AbortSignal.timeout(COUNT_TIMEOUT_MS),
    year,
  });
  if (error) throw new Error(error.message);
  return count;
};
// A failure throws, so it is never kept
const cachedCount = unstable_cache(fetchCount, ['generation-count'], { revalidate: 300 });

// Here a failure is cached, briefly: Next can't prerender a page whose data isn't cached, and the build would fail
async function countOrNull(table, year) {
  'use cache';
  try {
    const count = await cachedCount(table, year);
    cacheLife({ revalidate: 300 });
    return count;
  } catch (error) {
    console.error(`Error fetching ${table} count:`, error);
    cacheLife({ revalidate: 60 });
    return null;
  }
}

/**
 * Server-side generation total for a table: metadata, JSON-LD, llms.txt, and the first value of the visible
 * counter (CountLine). Kept for 5 minutes, because the redesigned pages render on every request.
 * @param {string} table - 'banners', 'rewinds' or 'company_banners'
 * @param {number} [year] - count only that Rewind edition (rewinds only)
 * @returns {Promise<number|null>} null when the count can't be fetched
 */
export const getGenerationCount = cache(async (table, year) => (supabase ? countOrNull(table, year) : null));

/**
 * Server-side total of generated banners.
 * @returns {Promise<number|null>} null when the count can't be fetched
 */
export const getBannerCount = () => getGenerationCount('banners');

/**
 * Rounds down to a stable, citable figure ("43,000+") so it doesn't churn on every regeneration.
 * @param {number|null} count
 * @returns {string|null}
 */
export const formatBannerCount = (count) => {
  if (!count) return null;
  if (count < 1000) return `${count}`;
  return `${(Math.floor(count / 1000) * 1000).toLocaleString('en-US')}+`;
};
