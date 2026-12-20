'use client';

import { AccordionGroup, Button, Column, Heading, Row, Tag, Text } from '@once-ui-system/core';
import { BannerPreview } from './BannerPreview';
import { MockHeader } from './MockHeader';
import { ResultActions, UsernameInput, optionItems } from './shared';
import { useBannerOptions, useFakeGeneration } from './useBannerOptions';
import { mockProfile } from './data';

const paneHeight = 'calc(100dvh - var(--static-space-56))';

export function StudioConcept() {
  const api = useBannerOptions({ username: mockProfile.username });
  const { options, set, reset } = api;
  const { status, generate, clear } = useFakeGeneration();

  return (
    <Column fill horizontal='center' flex={1}>
      <MockHeader />
      <Row fill paddingX='8' m={{ direction: 'column' }}>
        <Column
          maxWidth={24}
          m={{ maxWidth: '100%', height: 'auto' }}
          height={paneHeight}
          overflowY='auto'
          paddingX='8'
          paddingY='16'
          gap='16'
          position='sticky'
          top='56'
        >
          <UsernameInput options={options} set={set} description={undefined} />
          <AccordionGroup items={optionItems({ ...api, columns: 2 })} size='s' />
          <Button variant='tertiary' size='s' prefixIcon='refresh' onClick={reset}>
            Reset options
          </Button>
        </Column>
        <Row fill horizontal='center' topRadius='l' overflow='hidden'>
          <Row
            height={paneHeight}
            m={{ height: 'auto' }}
            overflowY='auto'
            topRadius='l'
            horizontal='center'
            fillWidth
            background='surface'
            paddingX='24'
          >
            <Column maxWidth='xl' gap='24' paddingY='32' fitHeight>
              <Row horizontal='between' vertical='center' gap='16' wrap>
                <Column gap='4'>
                  <Row gap='8' vertical='center'>
                    <Heading as='h1' variant='heading-strong-l'>
                      Banner
                    </Heading>
                    <Tag scheme={status === 'done' ? 'success' : 'neutral'}>
                      {status === 'done' ? 'Generated' : 'Live preview'}
                    </Tag>
                  </Row>
                  <Text variant='body-default-s' onBackground='neutral-weak'>
                    1584×396 — updates as you change options on the left.
                  </Text>
                </Column>
                <Button prefixIcon='sparkle' loading={status === 'loading'} onClick={generate}>
                  Generate banner
                </Button>
              </Row>
              <BannerPreview options={options} loading={status === 'loading'} shadow='l' />
              {status === 'done' && <ResultActions username={options.username} onReset={clear} />}
              <Column gap='12' padding='24' radius='l' border background='page'>
                <Text variant='label-default-s' onBackground='neutral-weak'>
                  How it will look on LinkedIn
                </Text>
                <Column radius='l' border overflow='hidden' background='surface'>
                  <BannerPreview options={options} radius={undefined} border={undefined} />
                  <Row paddingX='24' paddingBottom='24' gap='16' vertical='end'>
                    <Row
                      width='104'
                      height='104'
                      radius='full'
                      border
                      borderWidth={4}
                      background='neutral-medium'
                      marginTop='-48'
                      zIndex={1}
                    />
                    <Column gap='4' paddingTop='16'>
                      <Text variant='heading-strong-m'>{mockProfile.name}</Text>
                      <Text variant='body-default-s' onBackground='neutral-weak'>
                        Salesforce Technical Architect · {mockProfile.rank}
                      </Text>
                    </Column>
                  </Row>
                </Column>
              </Column>
            </Column>
          </Row>
        </Row>
      </Row>
    </Column>
  );
}
