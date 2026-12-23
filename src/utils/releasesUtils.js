function extractDisplayContent(text) {
  const match = text.match(/<!-- display-start -->([\s\S]*?)<!-- display-end -->/);
  return match ? match[1].trim() : 'Nothing to highlight, see details on GitHub.';
}

function filterReleases(releases, filter) {
  return releases
    .filter((release) => !release.draft && !release.prerelease && release.published_at)
    .map((release) => ({
      version: release.tag_name,
      name: release.name,
      publishedAt: release.published_at,
      url: release.html_url,
      body: release.body,
      draft: release.draft,
      prerelease: release.prerelease,
    }));
}

// "# Fixes\n- item" blocks of the release notes, grouped by heading. Text only: nothing here is trusted as HTML
function parseReleaseNotes(body) {
  const groups = [];
  for (const line of extractDisplayContent(body || '').split('\n')) {
    const text = line.trim();
    if (!text) continue;
    const heading = text.match(/^#+\s+(.*)/);
    if (heading) {
      groups.push({ title: heading[1], items: [] });
      continue;
    }
    if (!groups.length) groups.push({ title: '', items: [] });
    groups.at(-1).items.push(text.replace(/^[-*]\s+/, ''));
  }
  return groups;
}

export { filterReleases, parseReleaseNotes };
