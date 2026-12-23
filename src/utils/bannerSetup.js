import { DEFAULT_PROCEDURAL_STYLE, PROCEDURAL_STYLES } from '../banner/procedural/styles';
import libraryBackgrounds from '../data/banners.json';
import COUNTERS from '../data/counters.json';
import STAMP_CATEGORIES from '../data/stampCategories.json';

/**
 * The options of a personal banner as plain data ("setup"): what an account keeps, what a gallery example or a past
 * banner is turned into. Field names are those of /api/banner/standard. The form holds the same options, with whole
 * counters and stamp categories instead of their ids, and the uploaded image, which is never part of a setup.
 */

// Counters without allowedIn are standard-only (stamp variants); company-only ones are excluded
export const STANDARD_COUNTERS = COUNTERS.filter((c) => !c.allowedIn || c.allowedIn.includes('standard'));
export const MAX_COUNTERS = 5;
const MAX_URL_LENGTH = 2048;

const defaultIds = (items) => items.filter((item) => item.defaultSelected).map((item) => item.id);

export const DEFAULT_SETUP = {
  backgroundKind: 'library',
  backgroundLibraryUrl: libraryBackgrounds[5].src,
  customBackgroundImageUrl: '',
  backgroundColor: '#5badd6',
  proceduralStyle: DEFAULT_PROCEDURAL_STYLE,
  counterOrder: defaultIds(STANDARD_COUNTERS),
  textColor: '#000000',
  badgeLabelColor: '#555555',
  badgeMessageColor: '#1F80C0',
  displayRankLogo: true,
  displayAgentblazerRank: true,
  agentblazerRankDisplay: 'current',
  displaySfdxHardisBadge: true,
  displaySuperbadges: true,
  displayLastXSuperbadges: false,
  lastXSuperbadges: '',
  superbadgeAlignment: 'left',
  displayStamps: false,
  stampCategories: defaultIds(STAMP_CATEGORIES),
  maxStampsToDisplay: '',
  displaySalesforceCertifications: true,
  displayAccreditedProfessionalCertifications: true,
  includeExpiredCertifications: false,
  includeRetiredCertifications: false,
  displayLastXCertifications: false,
  lastXCertifications: '',
  certificationSort: 'date',
  certificationSortOrder: 'descendant',
  certificationAlignment: 'center',
};

const oneOf =
  (...allowed) =>
  (value) =>
    allowed.includes(value) ? value : undefined;
const alignment = oneOf('left', 'center', 'right');
const color = (value) => (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : undefined);
const limit = (value) => (/^[1-9]\d{0,3}$/.test(value) ? String(value) : undefined);
const idsOf = (items, max) => (value) => {
  if (!Array.isArray(value)) return undefined;
  const known = value.filter((id, i) => items.some((item) => item.id === id) && value.indexOf(id) === i);
  // An empty choice is a choice; one made only of removed items is not
  return value.length > 0 && known.length === 0 ? undefined : known.slice(0, max);
};
// Past banners hold the absolute URL of the site they were made on
export const libraryBackground = (value) => {
  const file = typeof value === 'string' && value.split('/').pop();
  return libraryBackgrounds.find(({ src }) => src.split('/').pop() === file)?.src;
};
const webAddress = (value) => {
  if (typeof value !== 'string' || value.length > MAX_URL_LENGTH) return undefined;
  return /^https?:\/\//i.test(value.trim()) && URL.canParse(value.trim()) ? value.trim() : undefined;
};

const READERS = {
  backgroundKind: oneOf('library', 'customUrl', 'procedural', 'monochromatic'),
  backgroundLibraryUrl: libraryBackground,
  customBackgroundImageUrl: webAddress,
  backgroundColor: color,
  proceduralStyle: oneOf(...PROCEDURAL_STYLES.map(({ id }) => id)),
  counterOrder: idsOf(STANDARD_COUNTERS, MAX_COUNTERS),
  textColor: color,
  badgeLabelColor: color,
  badgeMessageColor: color,
  agentblazerRankDisplay: oneOf('current', 'allTimeHigh'),
  lastXSuperbadges: limit,
  superbadgeAlignment: alignment,
  stampCategories: idsOf(STAMP_CATEGORIES),
  maxStampsToDisplay: limit,
  lastXCertifications: limit,
  certificationSort: oneOf('date', 'category', 'product', 'difficulty'),
  certificationSortOrder: oneOf('descendant', 'ascendant'),
  certificationAlignment: alignment,
};
const onOff = (value) => (typeof value === 'boolean' ? value : undefined);

/**
 * A complete, valid setup from anything: each option that is missing, unknown or no longer offered takes its default.
 * An uploaded background is not kept, so it becomes the library one.
 */
export function readSetup(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const setup = Object.fromEntries(
    Object.entries(DEFAULT_SETUP).map(([key, fallback]) => [key, (READERS[key] ?? onOff)(source[key]) ?? fallback])
  );
  if (setup.backgroundKind !== 'customUrl') setup.customBackgroundImageUrl = '';
  else if (!setup.customBackgroundImageUrl) setup.backgroundKind = DEFAULT_SETUP.backgroundKind;
  return setup;
}

export const sameSetup = (a, b) => JSON.stringify(readSetup(a)) === JSON.stringify(readSetup(b));

const pick = (items, ids) => ids.map((id) => items.find((item) => item.id === id));

/** The form's options for a setup (without the uploaded image and its crop). */
export function setupToForm(setup) {
  const { counterOrder, stampCategories, ...options } = setup;
  return {
    ...options,
    selectedCounters: pick(STANDARD_COUNTERS, counterOrder),
    selectedStampCategories: pick(STAMP_CATEGORIES, stampCategories),
  };
}

export const formToSetup = ({ selectedCounters, selectedStampCategories, ...options }) =>
  readSetup({
    ...options,
    counterOrder: selectedCounters.map(({ id }) => id),
    stampCategories: selectedStampCategories.map(({ id }) => id),
  });

/** The banner API options for a setup, to draw it on the server. */
export function setupToRequest(setup, username) {
  const number = (value) => (value ? Number(value) : undefined);
  return {
    ...setup,
    username,
    backgroundImageUrl: setup.customBackgroundImageUrl,
    lastXSuperbadges: number(setup.lastXSuperbadges),
    lastXCertifications: number(setup.lastXCertifications),
    maxStampsToDisplay: number(setup.maxStampsToDisplay),
  };
}

const CERTIFICATION_SORTS = {
  date: 'by date',
  category: 'by category',
  product: 'by product',
  difficulty: 'by difficulty',
};

/** A setup in words: [label, value] pairs. */
export function describeSetup(setup) {
  const list = (...parts) => parts.filter(Boolean).join(', ') || 'None';
  const labels = (items, ids) => pick(items, ids).map(({ label }) => label);
  const backgrounds = {
    library: () => libraryBackgrounds.find(({ src }) => src === setup.backgroundLibraryUrl).alt,
    customUrl: () => new URL(setup.customBackgroundImageUrl).hostname,
    procedural: () => PROCEDURAL_STYLES.find(({ id }) => id === setup.proceduralStyle).name,
    monochromatic: () => setup.backgroundColor.toUpperCase(),
  };
  const last = (on, count) => on && count && `last ${count}`;
  const certifications = list(
    setup.displaySalesforceCertifications && 'Salesforce',
    setup.displayAccreditedProfessionalCertifications && 'Accredited Professional'
  );
  return [
    ['Background', backgrounds[setup.backgroundKind]()],
    ['Counters', list(...labels(STANDARD_COUNTERS, setup.counterOrder))],
    [
      'Rank',
      list(
        setup.displayRankLogo && 'Rank logo',
        setup.displayAgentblazerRank && 'Agentblazer',
        setup.displaySfdxHardisBadge && 'sfdx-hardis'
      ),
    ],
    [
      'Superbadges',
      setup.displaySuperbadges ? list('Shown', last(setup.displayLastXSuperbadges, setup.lastXSuperbadges)) : 'Hidden',
    ],
    ['Stamps', setup.displayStamps ? list(...labels(STAMP_CATEGORIES, setup.stampCategories)) : 'Hidden'],
    [
      'Certifications',
      certifications === 'None'
        ? 'Hidden'
        : list(
            certifications,
            setup.includeExpiredCertifications && 'expired',
            setup.includeRetiredCertifications && 'retired',
            last(setup.displayLastXCertifications, setup.lastXCertifications),
            CERTIFICATION_SORTS[setup.certificationSort]
          ),
    ],
  ];
}
