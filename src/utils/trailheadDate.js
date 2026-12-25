// Trailhead sends dates without zero padding ("2026-3-7"), which Date and string sorting both misread
export const padTrailheadDate = (value) =>
  String(value).replace(
    /^(\d{4})-(\d{1,2})-(\d{1,2})/,
    (_, y, m, d) => `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  );
