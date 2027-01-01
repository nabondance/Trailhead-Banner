/* Read from the globe's data by the page and the scene. No three.js here: the page loads before any globe does. */

/* A quiet year: no certification, stamp or Agentblazer rank in the Rewind
   year (from the real totals, so artwork that failed to load doesn't turn a
   busy year into a quiet one; a null stamps total means they failed to load,
   so the year can't be called quiet). The globe then holds a fir tree. */
function isQuietYear({ achievements, totals } = {}) {
  if (totals?.stamps === null) return false;
  return !achievements?.length && !((totals?.certifications || 0) + (totals?.stamps || 0));
}

/* The night sky's constellations: the biggest certification families only,
   so a long list does not crowd the little free sky around the title */
const MAX_CONSTELLATIONS = 5;
function constellationFamilies(certFamilies) {
  return [...(certFamilies || [])].sort((a, b) => b.count - a.count).slice(0, MAX_CONSTELLATIONS);
}

export { constellationFamilies, isQuietYear };
