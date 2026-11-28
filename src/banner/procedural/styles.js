// Procedural background styles. No canvas imports here: the banner form imports this list.
export const PROCEDURAL_STYLES = [
  {
    id: 'classic',
    name: 'Trailhead Banner Classic',
  },
  {
    id: 'mountains',
    name: 'Mountains',
  },
  {
    id: 'topographic',
    name: 'Topographic Map',
  },
  {
    id: 'bauhaus',
    name: 'Bauhaus Blocks',
  },
  {
    id: 'currents',
    name: 'Trail Currents',
  },
  {
    id: 'cells',
    name: 'Certified Cells',
  },
  {
    id: 'sky',
    name: 'Night Sky',
  },
];

export const DEFAULT_PROCEDURAL_STYLE = 'classic';

// Every style but Classic draws from badge, superbadge, trail and certification data
export function proceduralUsesTrailheadStats(style) {
  return style !== 'classic' && PROCEDURAL_STYLES.some((s) => s.id === style);
}
