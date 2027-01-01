import { BANNER_SIZES } from '@/banner/bannerSizes';
import STAMP_CATEGORIES from '@/data/stampCategories.json';
import { missingBackground, NO_CROP, optionsForApi } from '@/utils/backgroundUtils';
import { DEFAULT_SETUP, limitNumber, MAX_COUNTERS, setupToForm, STANDARD_COUNTERS } from '@/utils/bannerSetup';
import { validateImageUrl } from '@/utils/imageValidation';
import BackgroundTab from './BackgroundTab';
import { ItemPicker, NumberField, Row, SwitchRow } from './controls';
import { AgentblazerMode, CertificationsTab, SuperbadgesTab } from './tabs';
import WatermarkOption from './WatermarkOption';

// The options of a personal banner, shared by the home page and "My banner"

export const SIZE = BANNER_SIZES.standard;
export const toForm = (setup) => ({ ...setupToForm(setup), backgroundImageUrl: '', crop: NO_CROP });
export const DEFAULTS = toForm(DEFAULT_SETUP);

const SORTS = [
  { value: 'date', label: 'Date' },
  { value: 'category', label: 'Category' },
  { value: 'product', label: 'Product' },
  { value: 'difficulty', label: 'Difficulty' },
];

export const TABS = [
  {
    id: 'background',
    title: 'Background',
    Body: ({ watermark, ...props }) => (
      <>
        <BackgroundTab
          {...props}
          size={SIZE}
          owner='Generated from your username and Trailhead data: the same profile always gets the same background.'
        />
        {watermark && (
          <div className='mt-4 border-t pt-3'>
            <WatermarkOption perk={watermark} options={props.options} set={props.set} />
          </div>
        )}
      </>
    ),
  },
  {
    id: 'counters',
    title: 'Counters',
    Body: ({ options, set }) => (
      <ItemPicker
        selected={options.selectedCounters}
        onChange={(v) => set({ selectedCounters: v })}
        config={STANDARD_COUNTERS}
        max={MAX_COUNTERS}
        plural='counters'
      />
    ),
  },
  {
    id: 'rank',
    title: 'Rank',
    Body: ({ options, set }) => (
      <div className='space-y-1'>
        <SwitchRow label='Rank logo' checked={options.displayRankLogo} onChange={(v) => set({ displayRankLogo: v })} />
        <SwitchRow
          label='Agentblazer rank'
          info='Agentblazer is the AI-focused ranking system on Trailhead'
          checked={options.displayAgentblazerRank}
          onChange={(v) => set({ displayAgentblazerRank: v })}
        />
        {options.displayAgentblazerRank && (
          <AgentblazerMode
            options={options}
            set={set}
            info='Current: your active rank for this year. All-time high: your highest level across all years'
          />
        )}
        <SwitchRow
          label='sfdx-hardis training badge'
          info='Shows your highest verified training badge for sfdx-hardis by Cloudity'
          checked={options.displaySfdxHardisBadge}
          onChange={(v) => set({ displaySfdxHardisBadge: v })}
        />
      </div>
    ),
  },
  { id: 'superbadges', title: 'Superbadges', Body: SuperbadgesTab },
  {
    id: 'stamps',
    title: 'Stamps',
    Body: ({ options, set }) => (
      <div className='space-y-3'>
        <SwitchRow
          label='Show stamps'
          info='Agentforce FDE Ready (highest level), Implementation Ready (one per product) and event stamps'
          checked={options.displayStamps}
          onChange={(v) => set({ displayStamps: v })}
        />
        {options.displayStamps && (
          <div className='space-y-3 border-l-2 pl-4'>
            <ItemPicker
              selected={options.selectedStampCategories}
              onChange={(v) => set({ selectedStampCategories: v })}
              config={STAMP_CATEGORIES}
              max={STAMP_CATEGORIES.length}
              plural='categories'
            />
            <Row
              label='Maximum stamps'
              info='Stamps are kept in category order and cut at this number; the rest shows as a +X stamp'
            >
              <NumberField
                label='Maximum number of stamps'
                value={options.maxStampsToDisplay}
                onChange={(v) => set({ maxStampsToDisplay: v })}
                placeholder='No limit'
              />
            </Row>
          </div>
        )}
      </div>
    ),
  },
  {
    id: 'certifications',
    title: 'Certifications',
    Body: ({ options, set }) => (
      <CertificationsTab
        options={options}
        set={set}
        sorts={SORTS}
        expiredInfo='Expired certifications appear in grayscale'
        photo='my photo'
      >
        <SwitchRow
          label='Include retired'
          info='Retired certifications show their retired ribbon'
          checked={options.includeRetiredCertifications}
          onChange={(v) => set({ includeRetiredCertifications: v })}
        />
      </CertificationsTab>
    ),
  },
];

/** The options of the form as the banner API takes them. */
export const standardRequest = async (username, { selectedStampCategories, ...options }) => ({
  username,
  ...(await optionsForApi(options, SIZE)),
  stampCategories: selectedStampCategories.map((c) => c.id),
  maxStampsToDisplay: limitNumber(options.maxStampsToDisplay),
});

/** Same, once the background is known to work. Throws a readable message. */
export async function checkedRequest(username, options) {
  if (missingBackground(options)) throw new Error('Add a background image first.');
  if (options.backgroundKind === 'customUrl') {
    const image = await validateImageUrl(options.customBackgroundImageUrl);
    if (!image.valid) throw new Error(image.message);
  }
  try {
    return await standardRequest(username, options);
  } catch (error) {
    console.error('Error preparing the background:', error);
    throw new Error('Failed to process image. Please try again.');
  }
}
