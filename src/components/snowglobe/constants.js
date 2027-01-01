import * as THREE from 'three';

/* Globe dimensions and the physics constants shared by every module */
const GLOBE_RADIUS = 2.1;
const CENTER_Y = 0.4;
const DISPLAY_SCALE = 1.08;
const GRAVITY = 0.9; // very slow sink — floaty, underwater feel
const DRAG = 1.15;
const BOUNCE = 0.35;

const CENTER = new THREE.Vector3(0, CENTER_Y, 0);

/* Horizontal radius of the glass sphere (or a sphere of another radius
   around the same center) at a given height */
function glassRadiusAt(y, radius = GLOBE_RADIUS) {
  const dy = y - CENTER_Y;
  return Math.sqrt(Math.max(radius * radius - dy * dy, 0));
}

// Where the glass enters the wooden base: high, so most of the sphere shows
const GLASS_SEAT_Y = CENTER_Y - 1.55;

const smoothstep = (e0, e1, x) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};

/* The snow floor of one globe: a squashed sphere resting above the seat,
   with drifts banked up against the glass. Its rim is sized to the glass at
   that height, so the snow meets the glass from inside.

   `level` (0..1) sets how deep it is: the user's progress toward their next
   Trailhead rank, so the globe fills up as they near it (1 = All Star
   Ranger). The mesh, the glints and the physics all read this same object,
   so flakes and badges land exactly on the visible surface. */
// full snow stays shallow enough to leave the items in view
const MAX_SNOW_DEPTH = 0.6;

function makeSnowFloor(level = 0.45) {
  const l = Math.min(Math.max(Number.isFinite(level) ? level : 0.45, 0), 1);
  const depth = l * MAX_SNOW_DEPTH;
  const centerY = GLASS_SEAT_Y + 0.06 + depth * 0.36;
  const rx = glassRadiusAt(centerY) - 0.03;
  const ry = GLOBE_RADIUS * 0.96 * 0.18 * (0.6 + depth * 0.65);
  const bankHeight = 0.26 * (0.55 + depth * 0.7);

  /* Extra snow height at relative distance t (0 center → 1 rim), varying
     around the globe so the bank reads as drifts, not an even ring */
  const bank = (t, x, z) => {
    const angle = Math.atan2(z, x);
    const drift = 1 + 0.35 * Math.sin(3 * angle + 0.5) + 0.2 * Math.sin(7 * angle - 1.2);
    return bankHeight * drift * smoothstep(0.5, 1, t) ** 1.6;
  };

  /* Height of the snow surface at a given horizontal position */
  const surfaceY = (x, z) => {
    const d = Math.sqrt(x * x + z * z);
    const t = Math.min(d / rx, 1);
    const s = Math.sqrt(1 - t * t);
    return centerY + (ry + snowBump(x, z)) * s + bank(t, x, z);
  };

  return { level: l, centerY, rx, ry, bank, surfaceY };
}

// base group origin; the wood's top edge sits at local y 0.1 (group y scale 0.95)
const BASE_TOP_Y = GLASS_SEAT_Y - 0.095;
const BASE_BOTTOM_Y = BASE_TOP_Y - 0.95 * 0.95; // foot bottom (local -0.95, y scale 0.95)
const SCENE_TOP_Y = CENTER_Y + GLOBE_RADIUS + 0.15; // glass shell + wobble headroom
const SCENE_HALF_WIDTH = 2.5; // base radius + full shake sway

/* Smooth pseudo-noise drifts, shared by the render mesh and the physics floor */
function snowBump(x, z) {
  return (
    0.13 * Math.sin(x * 1.9 + 0.7) * Math.cos(z * 1.6 - 0.4) + 0.07 * Math.sin(x * 3.7 - 1.1) * Math.cos(z * 3.1 + 0.9)
  );
}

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

/* Artwork URLs from the API are same-origin paths (local artwork, or the
   read-only image proxy). Anything else, like a globe saved before the proxy
   went read-only, would taint the canvas: null drops the item. */
function proxied(url) {
  return typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') ? url : null;
}

function randomPointInGlobe(maxRadius) {
  const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
  if (v.lengthSq() > 1) v.normalize().multiplyScalar(Math.random());
  return v.multiplyScalar(maxRadius).add(CENTER);
}

export {
  constellationFamilies,
  isQuietYear,
  GLOBE_RADIUS,
  CENTER_Y,
  DISPLAY_SCALE,
  GRAVITY,
  DRAG,
  BOUNCE,
  CENTER,
  GLASS_SEAT_Y,
  BASE_TOP_Y,
  BASE_BOTTOM_Y,
  SCENE_TOP_Y,
  SCENE_HALF_WIDTH,
  glassRadiusAt,
  smoothstep,
  makeSnowFloor,
  snowBump,
  proxied,
  randomPointInGlobe,
};
