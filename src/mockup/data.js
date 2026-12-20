import banners from '@/data/banners.json';
import sponsorsData from '@/data/sponsors.json';

// Static stand-ins for what the Trailhead API returns. No backend is called from the mockup.
export const backgrounds = banners.slice(0, 12);

export const mockProfile = {
  username: 'nabondance',
  name: 'Nathan A.',
  rank: 'All Star Ranger',
  agentblazer: 'Legend',
};

export const counters = [
  { id: 'badges', label: 'Badges', value: 742 },
  { id: 'superbadges', label: 'Superbadges', value: 18 },
  { id: 'certifications', label: 'Certifications', value: 23 },
  { id: 'trails', label: 'Trails', value: 96 },
  { id: 'points', label: 'Points', value: 412350 },
  { id: 'stamps', label: 'Stamps', value: 12 },
];

export const certifications = [
  { code: 'ADM', color: '#0b5cab', kind: 'salesforce' },
  { code: 'PD1', color: '#2e844a', kind: 'salesforce' },
  { code: 'PD2', color: '#2e844a', kind: 'salesforce' },
  { code: 'APP', color: '#8a8ed1', kind: 'salesforce' },
  { code: 'AI', color: '#7526e3', kind: 'salesforce' },
  { code: 'DATA', color: '#0d9dda', kind: 'salesforce' },
  { code: 'SHAR', color: '#dd7a01', kind: 'salesforce' },
  { code: 'JS1', color: '#ca8501', kind: 'salesforce', expired: true },
  { code: 'CPQ', color: '#ba0517', kind: 'salesforce', retired: true },
  { code: 'AP', color: '#3a49da', kind: 'accredited' },
  { code: 'AP', color: '#06a59a', kind: 'accredited' },
];

export const superbadges = ['Apex', 'LWC', 'Flow', 'Sec', 'Data', 'AI'];

export const stampCategories = [
  { id: 'dreamforce', label: 'Dreamforce' },
  { id: 'world-tour', label: 'World Tour' },
  { id: 'trailblazerdx', label: 'TrailblazerDX' },
  { id: 'community', label: 'Community events' },
];

export const defaultOptions = {
  username: '',
  backgroundKind: 'library', // library | color | upload | url
  backgroundLibrary: banners[5]?.src ?? banners[0].src,
  backgroundColor: '#5badd6',
  backgroundImageUrl: '',
  selectedCounters: ['badges', 'superbadges', 'certifications'],
  textColor: '#000000',
  badgeLabelColor: '#555555',
  badgeMessageColor: '#1F80C0',
  displayRankLogo: true,
  displayAgentblazerRank: true,
  agentblazerRankDisplay: 'current',
  displaySfdxHardisBadge: true,
  displaySuperbadges: true,
  limitSuperbadges: false,
  lastXSuperbadges: 3,
  superbadgeAlignment: 'left',
  displayStamps: false,
  selectedStampCategories: ['dreamforce', 'world-tour'],
  displaySalesforceCertifications: true,
  displayAccreditedProfessionalCertifications: true,
  includeExpiredCertifications: false,
  includeRetiredCertifications: false,
  limitCertifications: false,
  lastXCertifications: 5,
  certificationSort: 'date',
  certificationSortOrder: 'descendant',
  certificationAlignment: 'center',
};

// Two layouts of the same generator, switched from the mockup bar.
export const concepts = [
  { href: '/mockup', label: 'Simple', icon: 'home' },
  { href: '/mockup/studio', label: 'Studio', icon: 'adjustments' },
];

export const allBackgrounds = banners;
export const sponsors = sponsorsData;
export const examples = Array.from({ length: 20 }, (_, i) => `/assets/examples/example${i + 1}.png`);

// Same pages as the current site's header.
export const navLinks = [
  { href: '/mockup', label: 'Banner Generator' },
  { href: '/mockup/how-to', label: 'How-To' },
  { href: '/mockup/examples', label: 'Examples' },
  { href: '/mockup/background-library', label: 'Background Library' },
  { href: '/mockup/sponsors', label: 'Sponsors' },
];

// Placeholder figure — the real one comes from Supabase.
export const bannerCount = 128450;
