'use client';

import { useEffect, useRef, useState } from 'react';
import { afterPageLoad } from '@/utils/afterPageLoad';
import { APP_ENV } from '@/utils/envUtils';
import { fetchGenerationCount } from '@/utils/generationCountUtils';

const RETRY_DELAYS_MS = [1000, 3000];

const format = (n) => n.toLocaleString('en-US');
const rounded = (n) => (n < 1000 ? format(n) : `${format(Math.floor(n / 1000) * 1000)}+`);

/**
 * The live count of a table: the server's count first, then the `generation_count` database function and the
 * private `generation-count:<table>:<env>` broadcasts a database trigger sends on each insert. `live` turns false
 * when the count can't be fetched any more. With `year` (Rewind), broadcasts for another year are ignored.
 */
function useLiveCount({ table, year, initial, refresh }) {
  const [state, setState] = useState({ count: initial, live: true });
  const fetchRef = useRef(null);
  const [supabase, setSupabase] = useState(null);

  // The server's count is already on screen: the page's images go first
  useEffect(
    () =>
      afterPageLoad(() =>
        import('@/utils/supabaseBrowserClient').then(
          ({ supabaseBrowser }) => setSupabase(supabaseBrowser),
          () => setState((previous) => ({ ...previous, live: false }))
        )
      ),
    []
  );

  useEffect(() => {
    if (!supabase) return;
    let latestUpdate = 0;
    let retryTimer;

    const apply = (count) => {
      if (!Number.isFinite(count)) return false;
      clearTimeout(retryTimer);
      setState({ count, live: true });
      return true;
    };

    const fetchCount = async (attempt = 0) => {
      clearTimeout(retryTimer);
      // Fetches and broadcasts can overlap: a response is dropped if a newer update arrived meanwhile
      const updateId = ++latestUpdate;
      const { count, error, status, retryable } = await fetchGenerationCount(supabase, table, { year });
      if (updateId !== latestUpdate || apply(count)) return;
      console.error(`Error fetching ${table} count (attempt ${attempt + 1}, status ${status}):`, error);
      if (retryable && attempt < RETRY_DELAYS_MS.length) {
        retryTimer = setTimeout(() => fetchCount(attempt + 1), RETRY_DELAYS_MS[attempt]);
      } else setState((previous) => ({ ...previous, live: false }));
    };
    fetchRef.current = fetchCount;
    fetchCount();

    const channel = supabase
      .channel(`generation-count:${table}:${APP_ENV}`, { config: { private: true } })
      .on('broadcast', { event: 'count' }, ({ payload }) => {
        if (year && payload?.year !== year) return;
        // Only a valid count supersedes in-flight fetches; a malformed payload must not cancel them
        if (apply(year ? payload?.year_count : payload?.count)) latestUpdate++;
        else console.error(`Unexpected ${table} count broadcast:`, payload);
      })
      .subscribe();

    // Catch up on anything missed while the tab was in the background or offline
    const onVisible = () => !document.hidden && fetchCount();
    const onOnline = () => fetchCount();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    return () => {
      latestUpdate++;
      clearTimeout(retryTimer);
      supabase.removeChannel(channel);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    };
  }, [supabase, table, year]);

  useEffect(() => {
    if (refresh) fetchRef.current?.();
  }, [refresh]);

  return state;
}

function Digit({ digit }) {
  return (
    // Anta has no tabular digits: the column takes the width of the digit it shows. clip-path instead of
    // overflow-hidden keeps the digit's baseline, so it lines up with the text around it
    <span className='relative inline-block h-[1.15em] leading-[1.15em] [clip-path:inset(0)]'>
      <span className='invisible'>{digit}</span>
      <span
        className='absolute inset-x-0 top-0 flex flex-col items-center transition-transform duration-600 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none'
        style={{ transform: `translateY(${digit * -1.15}em)` }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </span>
  );
}

function Odometer({ value }) {
  const text = format(value);
  const chars = [...text];
  return (
    <span className='inline-flex align-baseline'>
      <span className='sr-only'>{text}</span>
      <span aria-hidden='true' className='inline-flex'>
        {/* Keyed from the right, so a new leading digit doesn't remount the others */}
        {chars.map((char, i) =>
          /\d/.test(char) ? (
            <Digit key={chars.length - i} digit={Number(char)} />
          ) : (
            <span key={chars.length - i}>{char}</span>
          )
        )}
      </span>
    </span>
  );
}

/**
 * The counter line of the generator pages: "Already 45,130 banners generated, and counting", the number rolling
 * like an odometer. Hidden while the count is unknown, rounded when live updates are lost.
 *
 * @param {string} table - 'banners', 'rewinds' or 'company_banners'
 * @param {number|null} initial - Count from the server (getGenerationCount), so it is right on first paint
 * @param {string} words - What follows the number
 * @param {number} [refresh] - Change it to ask for the count again (after a generation)
 */
export default function CountLine({ table, year, initial, words, refresh, tint = 'text-brand', className = '' }) {
  const { count, live } = useLiveCount({ table, year, initial, refresh });
  if (count == null) return null;
  return (
    <p
      className={`flex flex-wrap items-baseline gap-x-2 text-sm text-muted-foreground max-sm:block max-sm:text-balance ${className}`}
    >
      Already <span className={`font-brand text-xl ${tint}`}>{live ? <Odometer value={count} /> : rounded(count)}</span>{' '}
      {words}
    </p>
  );
}
