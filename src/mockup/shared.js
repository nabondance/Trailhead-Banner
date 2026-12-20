'use client';

import { Button, Column, Feedback, Input, Line, Row, SmartLink, Text, useToast } from '@once-ui-system/core';
export { PoweredBy, SponsorsSection } from './SponsorsSection';
import {
  BackgroundSection,
  CertificationsSection,
  CountersSection,
  DisplaySection,
  SuperbadgesSection,
} from './OptionSections';

// Accordion items shared by the landing dialog and the studio rail.
export const optionItems = (api) => [
  { title: 'Background', content: <BackgroundSection {...api} /> },
  { title: 'Counters', content: <CountersSection {...api} /> },
  { title: 'Rank & badges', content: <DisplaySection {...api} /> },
  { title: 'Certifications', content: <CertificationsSection {...api} /> },
  { title: 'Superbadges & stamps', content: <SuperbadgesSection {...api} /> },
];

export function UsernameInput({ options, set, ...rest }) {
  return (
    <Input
      id='username'
      label='Trailhead username'
      value={options.username}
      onChange={(e) => set('username', e.target.value)}
      prefix={
        <Text variant='body-default-s' onBackground='neutral-weak' wrap='nowrap'>
          trailblazer.me/id/
        </Text>
      }
      description='Paste your profile link or share text — we extract the username.'
      {...rest}
    />
  );
}

export function ResultActions({ username, onReset }) {
  const { addToast } = useToast();

  return (
    <Column fillWidth gap='16'>
      <Feedback
        variant='success'
        title='Your banner is ready'
        description='1584×396 PNG — the exact size LinkedIn expects for a profile background.'
      />
      <Row gap='8' wrap>
        <Button
          prefixIcon='download'
          onClick={() => addToast({ variant: 'success', message: `trailhead-banner-${username || 'you'}.png saved` })}
        >
          Download PNG
        </Button>
        <Button
          variant='secondary'
          prefixIcon='copy'
          onClick={() => addToast({ variant: 'success', message: 'Image copied to clipboard' })}
        >
          Copy image
        </Button>
        <Button variant='secondary' suffixIcon='arrowUpRight' href='https://www.linkedin.com/in/me/'>
          Open LinkedIn
        </Button>
        {onReset && (
          <Button variant='tertiary' prefixIcon='refresh' onClick={onReset}>
            Start over
          </Button>
        )}
      </Row>
    </Column>
  );
}

// Same content as the current footer: GitHub star / follow and the copyright line.
export function MockFooter() {
  return (
    <Column as='footer' fillWidth horizontal='center' paddingX='24' paddingBottom='80' gap='24'>
      <Line />
      <Row maxWidth='l' horizontal='between' vertical='center' gap='16' m={{ direction: 'column' }}>
        <Row gap='8' wrap>
          <Button variant='secondary' size='s' prefixIcon='star' href='https://github.com/nabondance/trailhead-banner'>
            Star the repository
          </Button>
          <Button variant='secondary' size='s' prefixIcon='person' href='https://github.com/nabondance'>
            Follow @nabondance
          </Button>
        </Row>
        <Row gap='24' vertical='center' textVariant='label-default-s' wrap>
          <SmartLink href='/releases'>Releases</SmartLink>
          <SmartLink href='/legal'>Terms &amp; Privacy</SmartLink>
          <SmartLink href='https://nabondance.me'>
            © 2025-{new Date().getFullYear()} Trailhead Banner by /nabondance.me powered by Think2
          </SmartLink>
        </Row>
      </Row>
    </Column>
  );
}
