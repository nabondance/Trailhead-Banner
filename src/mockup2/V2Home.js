'use client';

import { useEffect, useState } from 'react';
import {
  AccordionGroup,
  Button,
  Column,
  CountFx,
  Feedback,
  Heading,
  Icon,
  Row,
  SmartLink,
  Switch,
  Tag,
  Text,
  useToast,
} from '@once-ui-system/core';
import { BannerPreview } from '@/mockup/BannerPreview';
import { UsernameInput, optionItems } from '@/mockup/shared';
import { useBannerOptions, useFakeGeneration } from '@/mockup/useBannerOptions';
import { allBackgrounds, bannerCount } from '@/mockup/data';
import { useMockAuth } from './auth';
import { GeneratorHero } from './V2Generators';
import { V2Page } from './V2Shell';

const loginHref = '/v2/login?returnTo=%2Fv2';

// Perks are shown to everyone, in place. Locked ones say how to unlock instead of hiding.
function PerkRow({ label, description, state, checked, onToggle }) {
  return (
    <Row fillWidth horizontal='between' vertical='center' gap='16'>
      <Column gap='2'>
        <Row gap='8' vertical='center'>
          <Text variant='label-strong-s'>{label}</Text>
          {state === 'soon' && <Tag size='s'>Soon</Tag>}
          {state === 'signin' && (
            <Tag size='s' prefixIcon='lock'>
              Sign in
            </Tag>
          )}
          {state === 'star' && (
            <Tag size='s' prefixIcon='star'>
              Star the repo
            </Tag>
          )}
        </Row>
        <Text variant='body-default-xs' onBackground='neutral-weak'>
          {description}
        </Text>
      </Column>
      <Switch
        checked={state === 'on' && checked}
        disabled={state !== 'on'}
        readOnly={state !== 'on'}
        onToggle={onToggle ?? (() => {})}
        ariaLabel={label}
      />
    </Row>
  );
}

export function V2Home() {
  const { session, ready, update } = useMockAuth();
  const { addToast } = useToast();
  const api = useBannerOptions();
  const { options, set } = api;
  const { status, generate, clear } = useFakeGeneration();
  const [showOptions, setShowOptions] = useState(false);
  const [count, setCount] = useState(0);
  const [noWatermark, setNoWatermark] = useState(false);
  const [freshData, setFreshData] = useState(false);

  useEffect(() => setCount(bannerCount), []);
  useEffect(() => {
    if (status !== 'done') return;
    setCount((c) => c + 1);
    // Onboarding prefills the claimed username from the last banner generated.
    if (options.username) window.localStorage.setItem('thb-mock-last-username', options.username);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Logged-in home state: the claimed Trailhead username is prefilled.
  useEffect(() => {
    if (ready && session.signedIn && session.trailheadUsername) set('username', session.trailheadUsername);
  }, [ready, session.signedIn, session.trailheadUsername, set]);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('bg');
    const bg = param === null ? undefined : allBackgrounds[Number(param)];
    if (bg) set('backgroundLibrary', bg.src);
  }, [set]);

  const signedIn = ready && session.signedIn;
  const perkState = (needsStar) => (!signedIn ? 'signin' : needsStar && !session.hasStarred ? 'star' : 'on');

  const saveConfig = () => {
    update({ savedConfig: { savedAt: new Date().toISOString().slice(0, 10), options } });
    addToast({ variant: 'success', message: 'Config saved to your account' });
  };
  const applySaved = () => {
    Object.entries(session.savedConfig.options).forEach(([key, value]) => key !== 'username' && set(key, value));
    addToast({ variant: 'success', message: 'Saved config applied' });
  };

  return (
    <V2Page>
      <Column horizontal='center' gap='40' maxWidth='l'>
        <GeneratorHero id='banner' title='Generate your LinkedIn Banner' accent='with your Trailhead data'>
          <Row gap='8' center wrap textVariant='body-default-m' onBackground='neutral-weak'>
            {signedIn && <Text onBackground='neutral-strong'>Welcome back, {session.name.split(' ')[0]}.</Text>}
            Already
            {/* The wheel effect ignores `separator`, so thousands and units are two wheels. */}
            <Row vertical='center' textVariant='heading-strong-m' onBackground='neutral-strong'>
              <CountFx variant='heading-strong-m' value={Math.floor(count / 1000)} speed={4000} effect='wheel' />
              ,
              <CountFx variant='heading-strong-m' value={count % 1000} speed={4000} effect='wheel' />
            </Row>
            amazing banners generated and still counting!
          </Row>
        </GeneratorHero>

        <Column maxWidth={40} gap='8'>
          <Row
            fillWidth
            gap='8'
            padding='8'
            radius='xl'
            border
            background='surface'
            shadow='l'
            vertical='center'
            s={{ direction: 'column' }}
          >
            <UsernameInput options={options} set={set} description={undefined} variant='ghost' />
            <Button size='l' arrowIcon loading={status === 'loading'} onClick={generate}>
              Generate
            </Button>
          </Row>
          <Row horizontal='center'>
            <SmartLink href='/v2/how-to'>
              <Text variant='body-default-xs'>Where do I find my username?</Text>
            </SmartLink>
          </Row>
        </Column>

        <Column fillWidth gap='16' horizontal='center'>
          <Column
            fillWidth
            padding='8'
            radius='xl'
            border
            background='surface'
            shadow='xl'
            {...(showOptions ? { position: 'sticky', top: '88', zIndex: 1 } : {})}
          >
            <BannerPreview options={options} loading={status === 'loading'} border={undefined} />
          </Column>

          {status === 'done' && (
            <Column fillWidth gap='16'>
              <Feedback
                variant='success'
                title='Your banner is ready'
                description='1584×396 PNG — the exact size LinkedIn expects for a profile background.'
              />
              <Row gap='8' wrap vertical='center'>
                <Button
                  prefixIcon='download'
                  onClick={() => addToast({ variant: 'success', message: 'Banner downloaded' })}
                >
                  Download PNG
                </Button>
                <Button
                  variant='secondary'
                  prefixIcon='linkedin'
                  disabled
                  tooltip='Coming later: push the banner to your LinkedIn profile'
                >
                  Update on LinkedIn · Soon
                </Button>
                {signedIn ? (
                  <Button variant='secondary' prefixIcon='bookmark' onClick={saveConfig}>
                    Save this config
                  </Button>
                ) : (
                  <Button variant='tertiary' prefixIcon='bookmark' href={loginHref}>
                    Sign in to save this config
                  </Button>
                )}
                <Button variant='tertiary' prefixIcon='refresh' onClick={clear}>
                  Start over
                </Button>
              </Row>
            </Column>
          )}

          <Row gap='8' center wrap>
            {status !== 'done' && (
              <Text variant='body-default-s' onBackground='neutral-weak' paddingRight='8'>
                {status === 'loading' ? 'Generating the banner…' : 'Preview with sample data.'}
              </Text>
            )}
            <Button
              variant='secondary'
              prefixIcon='adjustments'
              suffixIcon={showOptions ? 'chevronUp' : 'chevronDown'}
              onClick={() => setShowOptions((v) => !v)}
            >
              {showOptions ? 'Hide options' : 'Customize'}
            </Button>
            {signedIn && session.savedConfig && (
              <Button variant='secondary' prefixIcon='bookmark' onClick={applySaved}>
                Apply my saved config
              </Button>
            )}
          </Row>

          {showOptions && (
            <Row fillWidth gap='16' vertical='start' m={{ direction: 'column' }}>
              <Column fillWidth background='surface' border radius='l' padding='8'>
                <AccordionGroup items={optionItems(api)} />
              </Column>
              <Column
                maxWidth={24}
                m={{ maxWidth: '100%' }}
                background='surface'
                border
                radius='l'
                padding='24'
                gap='20'
              >
                <Row gap='8' vertical='center'>
                  <Icon name='sparkle' size='s' onBackground='brand-medium' />
                  <Heading as='h2' variant='heading-strong-s'>
                    Account perks
                  </Heading>
                </Row>
                <PerkRow
                  label='Remove the watermark'
                  description='Thanks for the star — the banner is yours, unsigned.'
                  state={perkState(true)}
                  checked={noWatermark}
                  onToggle={() => setNoWatermark((v) => !v)}
                />
                <PerkRow
                  label='Extra fresh data'
                  description='Skip the 15 minute cache and read Trailhead live.'
                  state={perkState(false)}
                  checked={freshData}
                  onToggle={() => setFreshData((v) => !v)}
                />
                <PerkRow
                  label='Keep my banner up to date'
                  description='Email me a refreshed banner when I earn a certification.'
                  state='soon'
                />
                {!signedIn && (
                  <Button variant='secondary' size='s' href={loginHref} fillWidth>
                    Sign in — it is free
                  </Button>
                )}
              </Column>
            </Row>
          )}
        </Column>
      </Column>
    </V2Page>
  );
}
