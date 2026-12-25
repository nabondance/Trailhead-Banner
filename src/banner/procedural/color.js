import { cyrb128 } from './random.js';

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

const hsl = (h, s, l, a = 1) =>
  `hsla(${(((h % 360) + 360) % 360).toFixed(1)},${s.toFixed(1)}%,${l.toFixed(1)}%,${a.toFixed(3)})`;

export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}

export function palette(rankColor) {
  const [h] = hexToHsl(rankColor);
  return { c: (offset, s, l, a = 1) => hsl(h + offset, s, l, a) };
}

const PRODUCT_COLORS = {
  Platform: '#1B96FF',
  Agentforce: '#3EE0C0',
  'Data 360': '#FFC20E',
  Sales: '#45C65A',
  Service: '#7F6BFF',
  Marketing: '#FF6A3D',
  Commerce: '#9CEB5A',
  Experience: '#FF5D8F',
  Industries: '#8C9EFF',
  'CRM Analytics': '#00D2FF',
  MuleSoft: '#F25C54',
  Slack: '#E36BFF',
  Tableau: '#F2A93B',
};

const EXTRA_CERT_COLORS = ['#FF5D2D', '#45C65A', '#B07CFF', '#F38303', '#FF538A', '#0D9DDA', '#E8E36B', '#7AE582'];

export function familyColor(product) {
  return PRODUCT_COLORS[product] || EXTRA_CERT_COLORS[cyrb128(product)[0] % EXTRA_CERT_COLORS.length];
}

// Accent color used ONLY for background elements (lines / waves / dots / geometry).
export function rankAccentColor(rank) {
  const rankAccentMap = {
    // Basic ranks - warm progression: gold → amber → orange → coral → red
    Scout: '#F7C948', // warm gold (entry level, welcoming)
    Hiker: '#F5A623', // amber/orange (matches badge's warm tones)
    Explorer: '#F26B50', // coral red (compass face, sunset)
    Adventurer: '#E84D30', // flame red-orange (campfire intensity)
    Mountaineer: '#D93B4A', // rich crimson (peak achievement pre-ranger)
    Expeditioner: '#C42E5C', // deep rose (transition toward ranger premium)

    // Ranger family - cool premium progression: cyan → blue → indigo → violet → purple → magenta
    Ranger: '#2196E8', // bright azure (fresh start as ranger)
    'Double Star Ranger': '#3D6BDB', // royal blue (growing prestige)
    'Triple Star Ranger': '#5347C4', // indigo (deepening expertise)
    'Four Star Ranger': '#7142B8', // violet (approaching elite)
    'Five Star Ranger': '#9234A8', // purple-magenta (premium territory)
    'All Star Ranger': '#B5278F', // rich magenta (ultimate prestige)
  };

  return rankAccentMap[rank] || '#22C3B5'; // fallback teal
}
