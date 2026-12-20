// Placeholder data for the UI mockup only — nothing here comes from the backend.

export const MOCK_USER = {
  name: 'Nathan Abondance',
  email: 'nathan@example.com',
  initials: 'NA',
  avatar: 'https://github.com/nabondance.png',
  trailheadUsername: 'nabondance',
};

export const PRESETS = [
  { id: 'classic', label: 'Classic', hint: 'Rank, counters, certifications', preview: '/assets/examples/example1.png' },
  {
    id: 'certs',
    label: 'Cert showcase',
    hint: 'Certifications front and centre',
    preview: '/assets/examples/example2.png',
  },
  { id: 'minimal', label: 'Minimalist', hint: 'Rank and a few counters', preview: '/assets/examples/example3.png' },
  { id: 'community', label: 'Community', hint: 'Stamps and community stats', preview: '/assets/examples/example5.png' },
];

export const COUNTERS = [
  { id: 'badges', label: 'Badges', on: true },
  { id: 'superbadges', label: 'Superbadges', on: true },
  { id: 'certifications', label: 'Certifications', on: true },
  { id: 'trails', label: 'Trails', on: true },
  { id: 'points', label: 'Points', on: true },
  { id: 'stamps', label: 'Stamps', on: false },
  { id: 'community', label: 'Community groups', on: false },
];

export const MONTHLY_BANNERS = [
  { month: 'May', banners: 3 },
  { month: 'Jun', banners: 5 },
  { month: 'Jul', banners: 9 },
  { month: 'Aug', banners: 4 },
  { month: 'Sep', banners: 12 },
  { month: 'Oct', banners: 9 },
];

export const backgroundName = (src) =>
  src
    .split('/')
    .pop()
    .replace(/\.[a-z]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
