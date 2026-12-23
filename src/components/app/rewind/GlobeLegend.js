'use client';

import {
  ChevronDown,
  CloudSnow,
  Gem,
  MountainSnow,
  Snowflake,
  Sparkles,
  TreePine,
  Trees,
  Waypoints,
} from 'lucide-react';
import { getRankMetals } from '@/components/snowglobe/rankMetals';
import { getSnowfall, getSnowStyle } from '@/components/snowglobe/snowStyles';
import { constellationFamilies, isQuietYear } from '@/components/snowglobe/constants';

/* "What's in your globe": every personal detail of the globe and the data it
   comes from, in plain words, so the user can read their own globe. */

const METAL_NAMES = { roseGold: 'rose gold' };

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function activeMonths(activity) {
  return SHORT_MONTHS.filter((_, i) => (activity?.certifications?.[i] || 0) + (activity?.stamps?.[i] || 0) > 0);
}

// what lit the sky: only the kinds earned that year
function activityKinds(activity) {
  const has = (list) => (list || []).some((n) => n > 0);
  const kinds = [has(activity?.certifications) && 'certifications', has(activity?.stamps) && 'stamps'];
  return kinds.filter(Boolean).join(' and ');
}

function bigFlakeText(superbadges) {
  if (!Number.isFinite(superbadges) || superbadges < 1) return '';
  return ` · ${superbadges} superbadge${superbadges === 1 ? '' : 's'}`;
}

/* One short line per detail: what you see, and the data behind it */
function legendItems(data, year) {
  const items = [];

  if (isQuietYear(data)) {
    items.push({ icon: Trees, title: 'Fir tree', text: `a quiet ${year}, no certification or stamp yet` });
  }

  // snow kind: only when the Agentblazer rank changed it (classic white snow
  // says nothing)
  if (data.agentblazerTitle) {
    items.push({
      icon: Snowflake,
      title: getSnowStyle(data.agentblazerTitle).label,
      text: `Agentblazer ${data.agentblazerTitle} in ${year}`,
    });
  }

  if (Number.isFinite(data.stats?.badges)) {
    const badges = data.stats.badges;
    items.push({
      icon: CloudSnow,
      title: getSnowfall(badges).label,
      text: `${badges.toLocaleString('en-US')} badge${badges === 1 ? '' : 's'}${bigFlakeText(data.stats.superbadges)}`,
    });
  }

  if (data.topRank) {
    items.push({ icon: MountainSnow, title: 'Full snow', text: `top rank reached` });
  } else if (Number.isFinite(data.rankProgress) && data.nextRankTitle) {
    const pct = Math.round(data.rankProgress * 100);
    items.push({ icon: MountainSnow, title: `${pct}% snow`, text: `${pct}% of the way to ${data.nextRankTitle}` });
  }

  if (data.rank?.title) {
    const metals = getRankMetals(data.rank.title);
    const name = METAL_NAMES[metals[0].name] || metals[0].name;
    items.push({
      icon: Gem,
      title: metals.length > 1 ? `${metals.length}-metal braid` : `${name[0].toUpperCase()}${name.slice(1)} ring`,
      text: data.rank.title,
    });
  }

  // constellations in the night sky behind the globe, one per family (the biggest ones)
  const families = constellationFamilies(data.certFamilies).map((f) => f.product);
  if (families.length) {
    const list = families.length > 1 ? `${families.slice(0, -1).join(', ')} and ${families.at(-1)}` : families[0];
    items.push({
      icon: Waypoints,
      title: `${families.length} constellation${families.length === 1 ? '' : 's'}`,
      text: `your ${list} certifications`,
    });
  }

  // no line when there are no northern lights (no certification or stamp that year)
  const months = activeMonths(data.activity);
  if (months.length) {
    items.push({
      icon: Sparkles,
      title: 'Northern lights',
      text: `${activityKinds(data.activity)} in ${months.join(', ')}`,
    });
  }

  // rings count the years since the first dated achievement (profiles show no join date)
  if (data.firstAchievementYear) {
    items.push({
      icon: TreePine,
      title: 'Wood rings',
      text: `years since your first certification or stamp, in ${data.firstAchievementYear}`,
    });
  }

  return items;
}

export default function GlobeLegend({ data, year }) {
  return (
    <details className='group mx-auto mt-8 max-w-md rounded-lg border bg-card text-left text-sm max-sm:mt-4'>
      <summary className='flex min-h-11 cursor-pointer list-none items-center justify-between rounded-lg px-4 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden'>
        What&apos;s in your globe
        <ChevronDown className='size-4 transition group-open:rotate-180 motion-reduce:transition-none' />
      </summary>
      <ul className='space-y-2 px-4 pt-1 pb-4'>
        {legendItems(data, year).map(({ icon: Icon, title, text }) => (
          <li key={title} className='flex gap-2.5'>
            <Icon className='mt-0.5 size-4 shrink-0 text-rewind' />
            <span>
              <span className='font-medium'>{title}</span>
              <span className='text-muted-foreground'>: {text}</span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
