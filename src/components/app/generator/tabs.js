'use client';

import { NumberField, Pick, Row, Seg, SwitchRow } from './controls';

// Tabs shared by the personal and company banners; what differs comes in as props

const ALIGN = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];
const ORDER_LABELS = {
  date: ['Newest first', 'Oldest first'],
  'first-won': ['Newest first', 'Oldest first'],
  count: ['Most held first', 'Least held first'],
};
const orders = (sort) => {
  const [descendant, ascendant] = ORDER_LABELS[sort] ?? ['Descending', 'Ascending'];
  return [
    { value: 'descendant', label: descendant },
    { value: 'ascendant', label: ascendant },
  ];
};
const AGENTBLAZER = [
  { value: 'current', label: 'Current' },
  { value: 'allTimeHigh', label: 'All-time high' },
];

export function AgentblazerMode({ options, set, info }) {
  return (
    <Row sub label='Show' info={info}>
      <Seg
        label='Agentblazer level shown'
        value={options.agentblazerRankDisplay}
        onChange={(v) => set({ agentblazerRankDisplay: v })}
        options={AGENTBLAZER}
      />
    </Row>
  );
}

export function SuperbadgesTab({ options, set, children }) {
  return (
    <div className='space-y-1'>
      <SwitchRow
        label='Show superbadges'
        checked={options.displaySuperbadges}
        onChange={(v) => set({ displaySuperbadges: v })}
      />
      {options.displaySuperbadges && (
        <>
          {children}
          <SwitchRow
            sub
            label='Limit the number'
            info='Cap how many superbadge images appear on your banner'
            checked={options.displayLastXSuperbadges}
            onChange={(v) => set({ displayLastXSuperbadges: v })}
          />
          {options.displayLastXSuperbadges && (
            <Row sub label='Maximum'>
              <NumberField
                label='Maximum number of superbadges'
                value={options.lastXSuperbadges}
                onChange={(v) => set({ lastXSuperbadges: v })}
                placeholder='e.g. 6'
              />
            </Row>
          )}
          <Row sub label='Alignment'>
            <Seg
              label='Superbadge alignment'
              value={options.superbadgeAlignment}
              onChange={(v) => set({ superbadgeAlignment: v })}
              options={ALIGN}
            />
          </Row>
        </>
      )}
    </div>
  );
}

export function CertificationsTab({ options, set, sorts, expiredInfo, photo, children }) {
  return (
    <div className='space-y-1'>
      <SwitchRow
        label='Salesforce certifications'
        checked={options.displaySalesforceCertifications}
        onChange={(v) => set({ displaySalesforceCertifications: v })}
      />
      <SwitchRow
        label='Accredited Professional certifications'
        checked={options.displayAccreditedProfessionalCertifications}
        onChange={(v) => set({ displayAccreditedProfessionalCertifications: v })}
      />
      <SwitchRow
        label='Include expired'
        info={expiredInfo}
        checked={options.includeExpiredCertifications}
        onChange={(v) => set({ includeExpiredCertifications: v })}
      />
      {children}
      <SwitchRow
        label='Limit the number'
        info='Cap how many certification badges appear on your banner'
        checked={options.displayLastXCertifications}
        onChange={(v) => set({ displayLastXCertifications: v })}
      />
      {options.displayLastXCertifications && (
        <Row sub label='Maximum'>
          <NumberField
            label='Maximum number of certifications'
            value={options.lastXCertifications}
            onChange={(v) => set({ lastXCertifications: v })}
            placeholder='e.g. 10'
          />
        </Row>
      )}
      <Row label='Sort by'>
        <Pick
          label='Sort certifications by'
          value={options.certificationSort}
          onChange={(v) => set({ certificationSort: v })}
          options={sorts}
        />
      </Row>
      <Row label='Order'>
        <Seg
          label='Certification order'
          value={options.certificationSortOrder}
          onChange={(v) => set({ certificationSortOrder: v })}
          options={orders(options.certificationSort)}
        />
      </Row>
      <Row label='Alignment'>
        <Seg
          label='Certification alignment'
          value={options.certificationAlignment}
          onChange={(v) => set({ certificationAlignment: v })}
          options={ALIGN}
        />
      </Row>
      <SwitchRow
        label={`Keep clear of ${photo}`}
        info='Certifications stay to the right of it, as LinkedIn shows it on a computer and on a phone'
        checked={options.certificationsClearOfPhoto}
        onChange={(v) => set({ certificationsClearOfPhoto: v })}
      />
    </div>
  );
}
