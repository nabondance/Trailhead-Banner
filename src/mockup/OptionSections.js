'use client';

import {
  Chip,
  ColorInput,
  Column,
  Grid,
  Icon,
  Input,
  Media,
  NumberInput,
  Row,
  SegmentedControl,
  Select,
  Switch,
  Text,
} from '@once-ui-system/core';
import { backgrounds, counters, stampCategories } from './data';

const alignmentButtons = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];

export function BackgroundSection({ options: o, set, columns = 3 }) {
  return (
    <Column gap='16' fillWidth>
      <SegmentedControl
        value={o.backgroundKind}
        onChange={(v) => set('backgroundKind', v)}
        buttons={[
          { value: 'library', label: 'Library' },
          { value: 'color', label: 'Color' },
          { value: 'upload', label: 'Upload' },
          { value: 'url', label: 'URL' },
        ]}
      />
      {o.backgroundKind === 'library' && (
        <Grid columns={columns} gap='8' s={{ columns: 2 }}>
          {backgrounds.map((bg) => {
            const selected = o.backgroundLibrary === bg.src;
            return (
              <Row
                key={bg.src}
                radius='m'
                overflow='hidden'
                cursor='interactive'
                border={selected ? 'brand-strong' : true}
                borderWidth={selected ? 2 : 1}
                onClick={() => set('backgroundLibrary', bg.src)}
              >
                <Media src={bg.src} alt={bg.alt} aspectRatio='4 / 1' sizes='240px' />
              </Row>
            );
          })}
        </Grid>
      )}
      {o.backgroundKind === 'color' && (
        <ColorInput
          id='background-color'
          label='Background color'
          value={o.backgroundColor}
          onChange={(v) => set('backgroundColor', v)}
        />
      )}
      {o.backgroundKind === 'upload' && (
        <Column
          center
          gap='8'
          padding='32'
          radius='l'
          border
          borderStyle='dashed'
          background='neutral-alpha-weak'
          cursor='interactive'
        >
          <Icon name='upload' onBackground='neutral-weak' />
          <Text variant='label-default-s' onBackground='neutral-weak'>
            Drop an image or click to browse, then crop to 4:1
          </Text>
        </Column>
      )}
      {o.backgroundKind === 'url' && (
        <Input
          id='background-url'
          label='Image URL'
          value={o.backgroundImageUrl}
          onChange={(e) => set('backgroundImageUrl', e.target.value)}
          description='PNG, JPG or WebP. Ideal size 1584×396.'
        />
      )}
    </Column>
  );
}

export function CountersSection({ options: o, set, toggleInList }) {
  return (
    <Column gap='16' fillWidth>
      <Row gap='8' wrap>
        {counters.map((c) => (
          <Chip
            key={c.id}
            label={c.label}
            selected={o.selectedCounters.includes(c.id)}
            onClick={() => toggleInList('selectedCounters', c.id)}
          />
        ))}
      </Row>
      <Grid columns='3' gap='8' s={{ columns: 1 }}>
        <ColorInput id='text-color' label='Text' value={o.textColor} onChange={(v) => set('textColor', v)} />
        <ColorInput
          id='label-color'
          label='Label'
          value={o.badgeLabelColor}
          onChange={(v) => set('badgeLabelColor', v)}
        />
        <ColorInput
          id='message-color'
          label='Value'
          value={o.badgeMessageColor}
          onChange={(v) => set('badgeMessageColor', v)}
        />
      </Grid>
    </Column>
  );
}

export function DisplaySection({ options: o, set, toggle }) {
  return (
    <Column gap='16' fillWidth>
      <Switch label='Rank logo' checked={o.displayRankLogo} onToggle={() => toggle('displayRankLogo')} />
      <Switch
        label='Agentblazer rank'
        description='Shown only if you earned one'
        checked={o.displayAgentblazerRank}
        onToggle={() => toggle('displayAgentblazerRank')}
      />
      {o.displayAgentblazerRank && (
        <SegmentedControl
          value={o.agentblazerRankDisplay}
          onChange={(v) => set('agentblazerRankDisplay', v)}
          buttons={[
            { value: 'current', label: 'Current rank' },
            { value: 'all', label: 'All ranks' },
          ]}
        />
      )}
      <Switch
        label='sfdx-hardis training badge'
        checked={o.displaySfdxHardisBadge}
        onToggle={() => toggle('displaySfdxHardisBadge')}
      />
    </Column>
  );
}

export function CertificationsSection({ options: o, set, toggle }) {
  return (
    <Column gap='16' fillWidth>
      <Switch
        label='Salesforce certifications'
        checked={o.displaySalesforceCertifications}
        onToggle={() => toggle('displaySalesforceCertifications')}
      />
      <Switch
        label='Accredited Professional'
        checked={o.displayAccreditedProfessionalCertifications}
        onToggle={() => toggle('displayAccreditedProfessionalCertifications')}
      />
      <Switch
        label='Include expired'
        description='Rendered in grayscale'
        checked={o.includeExpiredCertifications}
        onToggle={() => toggle('includeExpiredCertifications')}
      />
      <Switch
        label='Include retired'
        description='Rendered at 50% opacity'
        checked={o.includeRetiredCertifications}
        onToggle={() => toggle('includeRetiredCertifications')}
      />
      <Switch
        label='Limit to the most recent'
        checked={o.limitCertifications}
        onToggle={() => toggle('limitCertifications')}
      />
      {o.limitCertifications && (
        <NumberInput
          id='last-x-certifications'
          label='How many'
          min={1}
          max={30}
          value={o.lastXCertifications}
          onChange={(v) => set('lastXCertifications', v)}
        />
      )}
      <Row gap='8' s={{ direction: 'column' }}>
        <Select
          id='certification-sort'
          label='Sort by'
          value={o.certificationSort}
          onSelect={(v) => set('certificationSort', v)}
          options={[
            { value: 'date', label: 'Date' },
            { value: 'category', label: 'Category' },
            { value: 'difficulty', label: 'Difficulty' },
          ]}
        />
        <Select
          id='certification-order'
          label='Order'
          value={o.certificationSortOrder}
          onSelect={(v) => set('certificationSortOrder', v)}
          options={[
            { value: 'descendant', label: 'Newest first' },
            { value: 'ascendant', label: 'Oldest first' },
          ]}
        />
      </Row>
      <Column gap='8'>
        <Text variant='label-default-s' onBackground='neutral-weak'>
          Alignment
        </Text>
        <SegmentedControl
          value={o.certificationAlignment}
          onChange={(v) => set('certificationAlignment', v)}
          buttons={alignmentButtons}
        />
      </Column>
    </Column>
  );
}

export function SuperbadgesSection({ options: o, set, toggle, toggleInList }) {
  return (
    <Column gap='16' fillWidth>
      <Switch label='Superbadges' checked={o.displaySuperbadges} onToggle={() => toggle('displaySuperbadges')} />
      {o.displaySuperbadges && (
        <>
          <Switch
            label='Limit to the most recent'
            checked={o.limitSuperbadges}
            onToggle={() => toggle('limitSuperbadges')}
          />
          {o.limitSuperbadges && (
            <NumberInput
              id='last-x-superbadges'
              label='How many'
              min={1}
              max={20}
              value={o.lastXSuperbadges}
              onChange={(v) => set('lastXSuperbadges', v)}
            />
          )}
          <SegmentedControl
            value={o.superbadgeAlignment}
            onChange={(v) => set('superbadgeAlignment', v)}
            buttons={alignmentButtons}
          />
        </>
      )}
      <Switch
        label='Event stamps'
        description='Dreamforce, World Tour, TrailblazerDX…'
        checked={o.displayStamps}
        onToggle={() => toggle('displayStamps')}
      />
      {o.displayStamps && (
        <Row gap='8' wrap>
          {stampCategories.map((s) => (
            <Chip
              key={s.id}
              label={s.label}
              selected={o.selectedStampCategories.includes(s.id)}
              onClick={() => toggleInList('selectedStampCategories', s.id)}
            />
          ))}
        </Row>
      )}
    </Column>
  );
}
