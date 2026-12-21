import localFont from 'next/font/local';
import ReleasesDraft from './ReleasesDraft';
import '../home-draft/palettes.css';
import { extractDisplayContent, filterReleases } from '@/utils/releasesUtils';

const anta = localFont({ src: '../../../../public/assets/fonts/Anta.woff2', display: 'swap' });

export const metadata = { title: 'Releases draft', robots: { index: false } };

// "# Fixes\n- item" blocks from the release notes, grouped by heading
function parseHighlights(body) {
  const groups = [];
  for (const line of extractDisplayContent(body || '').split('\n')) {
    const heading = line.match(/^#+\s+(.*)/);
    const item = line.match(/^[-*]\s+(.*)/);
    if (heading) groups.push({ title: heading[1].trim(), items: [] });
    else if (item) {
      if (!groups.length) groups.push({ title: '', items: [] });
      groups.at(-1).items.push(item[1].trim());
    } else if (line.trim() && !groups.length) groups.push({ title: '', items: [line.trim()] });
  }
  return groups;
}

export default async function Page() {
  let stars = null;
  let releases = [];
  try {
    const [repo, list] = await Promise.all([
      fetch('https://api.github.com/repos/nabondance/trailhead-banner', { next: { revalidate: 3600 } }).then((r) =>
        r.json()
      ),
      fetch('https://api.github.com/repos/nabondance/trailhead-banner/releases?per_page=30', {
        next: { revalidate: 3600 },
      }).then((r) => r.json()),
    ]);
    stars = repo.stargazers_count ?? null;
    if (Array.isArray(list))
      releases = filterReleases(list).map((r) => ({
        version: r.version,
        name: r.name,
        publishedAt: r.publishedAt,
        url: r.url,
        groups: parseHighlights(r.body),
      }));
  } catch {}
  return <ReleasesDraft brandFont={anta.className} stars={stars} releases={releases} />;
}
