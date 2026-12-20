'use client';

import { Avatar, Button, Card, Column, Media, Row, Text } from '@once-ui-system/core';
import { sponsors } from './data';

const poweredBy = sponsors.filter((s) => s.tier === 'powered_by');
const others = sponsors.filter((s) => s.tier !== 'powered_by');

export function SponsorsSection() {
  return (
    <Row gap='24' vertical='stretch' m={{ direction: 'column' }}>
      {poweredBy.map((s) => (
        <Card key={s.name} href={s.url} direction='column' radius='l' padding='24' gap='16' fillWidth>
          <Text variant='label-default-s' onBackground='neutral-weak'>
            Powered by
          </Text>
          <Row height='80' radius='m' overflow='hidden'>
            <Media src={s.image} alt={s.name} objectFit='cover' unoptimized />
          </Row>
        </Card>
      ))}
      <Column fillWidth background='surface' border radius='l' padding='24' gap='16'>
        <Text variant='label-default-s' onBackground='neutral-weak'>
          Sponsors
        </Text>
        <Row gap='8' wrap>
          {others.map((s) => (
            <Button key={s.url} variant='secondary' rounded href={s.url}>
              <Row gap='8' vertical='center'>
                <Avatar size='s' src={s.image} unoptimized />
                {s.name}
              </Row>
            </Button>
          ))}
        </Row>
      </Column>
    </Row>
  );
}

// One discreet line for the home page, instead of the full sponsors block.
export function PoweredBy() {
  return (
    <Row gap='8' center wrap textVariant='body-default-s' onBackground='neutral-weak'>
      Free and open source, powered by
      {poweredBy.map((s) => (
        <Button key={s.name} variant='tertiary' size='s' href={s.url}>
          {s.name}
        </Button>
      ))}
      and
      <Button variant='tertiary' size='s' href='/mockup/sponsors'>
        our sponsors
      </Button>
    </Row>
  );
}
