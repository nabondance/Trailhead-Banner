'use client';

import { useEffect, useState } from 'react';
import {
  AccordionGroup,
  Background,
  Button,
  Column,
  CountFx,
  Heading,
  Media,
  Row,
  SmartLink,
  Text,
  Timeline,
} from '@once-ui-system/core';
import { BannerPreview } from './BannerPreview';
import { MockHeader } from './MockHeader';
import { MockFooter, PoweredBy, ResultActions, UsernameInput, optionItems } from './shared';
import { useBannerOptions, useFakeGeneration } from './useBannerOptions';
import { allBackgrounds, bannerCount } from './data';

// The home page is the product: logo, one input, the banner. Everything else lives on its own page.
export function HomePage() {
  const api = useBannerOptions();
  const { options, set } = api;
  const { status, generate, clear } = useFakeGeneration();
  const [showOptions, setShowOptions] = useState(false);
  const [count, setCount] = useState(0);

  // Same behaviour as today's counter: animate from 0 on load, tick up after each generation.
  useEffect(() => setCount(bannerCount), []);
  useEffect(() => {
    if (status === 'done') setCount((c) => c + 1);
  }, [status]);

  // "Use this background" on the library page links back here with ?bg=<index>.
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('bg');
    const bg = param === null ? undefined : allBackgrounds[Number(param)];
    if (bg) set('backgroundLibrary', bg.src);
  }, [set]);

  return (
    <>
      <MockHeader />
      <Column as='main' fillWidth horizontal='center' paddingX='24' paddingTop='40' paddingBottom='80' flex={1}>
        <Background
          position='absolute'
          top='0'
          left='0'
          fill
          pointerEvents='none'
          gradient={{
            display: true,
            colorStart: 'brand-alpha-medium',
            colorEnd: 'accent-alpha-weak',
            x: 50,
            y: 0,
            width: 150,
            height: 60,
            tilt: -20,
            opacity: 70,
          }}
          mask={{ x: 50, y: 0, radius: 100 }}
        />
        <Column zIndex={1} horizontal='center' gap='32' maxWidth='l'>
          <Column horizontal='center' gap='16' maxWidth={40}>
            <Row width='104' height='104'>
              <Media
                src='/assets/logos/trailhead-banner-logo.svg'
                alt='Trailhead Banner logo'
                aspectRatio='1 / 1'
                unoptimized
                priority
              />
            </Row>
            <Heading as='h1' variant='display-strong-s' align='center'>
              Generate your LinkedIn Banner with your Trailhead data
            </Heading>
            <Row gap='8' center wrap textVariant='body-default-m'>
              <Text onBackground='neutral-weak'>Already</Text>
              {/* The wheel effect ignores `separator`, so thousands and units are two wheels.
                  A real implementation must zero-pad the units wheel when it drops below 100. */}
              <Row vertical='center' textVariant='heading-strong-xl' onBackground='brand-medium'>
                <CountFx variant='heading-strong-xl' value={Math.floor(count / 1000)} speed={4000} effect='wheel' />
                ,
                <CountFx variant='heading-strong-xl' value={count % 1000} speed={4000} effect='wheel' />
              </Row>
              <Text onBackground='neutral-weak'>amazing banners generated and still counting!</Text>
            </Row>
          </Column>

          <Row maxWidth={40} gap='8' vertical='start' s={{ direction: 'column' }}>
            <UsernameInput
              options={options}
              set={set}
              description={
                <SmartLink href='/mockup/how-to'>
                  <Text variant='body-default-xs'>Where do I find my username?</Text>
                </SmartLink>
              }
            />
            <Button size='l' arrowIcon loading={status === 'loading'} onClick={generate}>
              Generate
            </Button>
          </Row>

          <Column fillWidth gap='16' horizontal='center'>
            <BannerPreview
              options={options}
              loading={status === 'loading'}
              shadow='l'
              {...(showOptions ? { position: 'sticky', top: '64', zIndex: 1 } : {})}
            />
            {status === 'done' ? (
              <ResultActions username={options.username} onReset={clear} />
            ) : (
              <Text variant='body-default-s' onBackground='neutral-weak'>
                {status === 'loading' ? 'Generating the banner…' : 'Preview with sample data.'}
              </Text>
            )}
            <Button
              variant='secondary'
              prefixIcon='adjustments'
              suffixIcon={showOptions ? 'chevronUp' : 'chevronDown'}
              onClick={() => setShowOptions((v) => !v)}
            >
              {showOptions ? 'Hide options' : 'More options'}
            </Button>
            {showOptions && (
              <Column maxWidth='s' background='surface' border radius='l' padding='8'>
                <AccordionGroup items={optionItems(api)} />
              </Column>
            )}
          </Column>

          {status === 'done' && (
            <Column maxWidth='s' background='surface' border radius='l' padding='24' gap='16'>
              <Heading as='h2' variant='heading-strong-m'>
                How to modify your personal banner on LinkedIn
              </Heading>
              <Timeline
                size='s'
                items={[
                  { label: 'Log in to your LinkedIn account.' },
                  { label: 'Go to your profile page.' },
                  { label: 'Click on the pencil icon on the banner image.' },
                  { label: 'Click on "Change photo" and upload the banner you have generated.' },
                  { label: 'Click "Save".' },
                ]}
              />
            </Column>
          )}

          <PoweredBy />
        </Column>
      </Column>
      <MockFooter />
    </>
  );
}
