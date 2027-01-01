import { DEFAULT_PROCEDURAL_STYLE, PROCEDURAL_STYLES } from '../banner/procedural/styles';
import libraryBackgrounds from '../data/banners.json';
import COUNTERS from '../data/counters.json';
import STAMP_CATEGORIES from '../data/stampCategories.json';

/**
 * The options of a personal banner as plain data ("setup"): what an account keeps, what a gallery example or a past
 * banner is turned into. Field names are those of /api/banner/standard. The form holds the same options, with whole
 * counters and stamp categories instead of their ids, and the uploaded image. A setup never holds that image, only the
 * id of one kept in the account (`keptBackgroundId`).
 */

// Counters without allowedIn are standard-only (stamp variants); company-only ones are excluded
export const STANDARD_COUNTERS = COUNTERS.filter((c) => !c.allowedIn || c.allowedIn.includes('standard'));
export const MAX_COUNTERS = 5;
const MAX_URL_LENGTH = 2048;

const defaultIds = (items) => items.filter((item) => item.defaultSelected).map((item) => item.id);

export const DEFAULT_SETUP = {
  backgroundKind: 'library',
  backgroundLibraryUrl: libraryBackgrounds.find(({ src }) => src.endsWith('/NYC_dreamforce_1.png')).src,
  customBackgroundImageUrl: '',
  keptBackgroundId: '',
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
  certificationsClearOfPhoto: false,
  displayWatermark: true,
};

const oneOf =
  (...allowed) =>
  (value) =>
    allowed.includes(value) ? value : undefined;
const alignment = oneOf('left', 'center', 'right');
const color = (value) => (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : undefined);
const limit = (value) => {
  const number = /^\d{1,6}$/.test(value) ? Number(value) : 0;
  return number >= 1 && number <= 9999 ? String(number) : undefined;
};
/** A limit as the banner API takes it: a number from 1 to 9999, undefined (no limit) for anything else. */
export const limitNumber = (value) => {
  const kept = limit(value);
  return kept ? Number(kept) : undefined;
};
// More than any list of options holds: a huge one from a crafted request is not worth reading
const MAX_IDS = 100;
const idsOf = (items, max) => (value) => {
  if (!Array.isArray(value) || value.length > MAX_IDS) return undefined;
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

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const uuid = (value) => (typeof value === 'string' && UUID.test(value) ? value : undefined);

const READERS = {
  backgroundKind: oneOf('library', 'upload', 'customUrl', 'procedural', 'monochromatic'),
  backgroundLibraryUrl: libraryBackground,
  customBackgroundImageUrl: webAddress,
  keptBackgroundId: uuid,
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
 * An uploaded background that is not kept in the account becomes the library one.
 */
export function readSetup(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const setup = Object.fromEntries(
    Object.entries(DEFAULT_SETUP).map(([key, fallback]) => [key, (READERS[key] ?? onOff)(source[key]) ?? fallback])
  );
  if (setup.backgroundKind !== 'customUrl') setup.customBackgroundImageUrl = '';
  else if (!setup.customBackgroundImageUrl) setup.backgroundKind = DEFAULT_SETUP.backgroundKind;
  if (setup.backgroundKind !== 'upload') setup.keptBackgroundId = '';
  else if (!setup.keptBackgroundId) setup.backgroundKind = DEFAULT_SETUP.backgroundKind;
  return setup;
}

/**
 * The setup with the default background when its kept image was deleted since. `images`: those of the account, null when
 * they can't be read (the setup is then left as it is).
 */
export function withKeptBackground(setup, images) {
  if (setup.backgroundKind !== 'upload' || !images || images.some(({ id }) => id === setup.keptBackgroundId))
    return setup;
  return { ...setup, backgroundKind: DEFAULT_SETUP.backgroundKind, keptBackgroundId: '' };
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
  return {
    ...setup,
    username,
    backgroundImageUrl: setup.customBackgroundImageUrl,
    lastXSuperbadges: limitNumber(setup.lastXSuperbadges),
    lastXCertifications: limitNumber(setup.lastXCertifications),
    maxStampsToDisplay: limitNumber(setup.maxStampsToDisplay),
  };
}

/**
 * The banner API options that make a past banner (a `banners` row) again. Null when it was made with an uploaded image
 * that the account doesn't keep: `hasCustomBackgroundImage` stands for it in the saved options (see sanitizeThbOptions).
 */
export function repeatRequest(banner, username, images) {
  const setup = withKeptBackground(readSetup(banner.thb_options), images);
  if (banner.thb_options?.hasCustomBackgroundImage && setup.backgroundKind !== 'upload') return null;
  return setupToRequest(setup, username);
}
