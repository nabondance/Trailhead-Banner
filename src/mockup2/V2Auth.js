'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Checkbox,
  Column,
  Grid,
  Heading,
  Icon,
  Input,
  Media,
  Row,
  SmartLink,
  Text,
} from '@once-ui-system/core';
import { useMockAuth } from './auth';
import { V2Page } from './V2Shell';

const returnTo = () => new URLSearchParams(window.location.search).get('returnTo') || '/v2';

const benefits = [
  { icon: 'bookmark', text: 'Save your banner config and re-apply it in one click' },
  { icon: 'heart', text: 'Keep your favorite backgrounds' },
  { icon: 'person', text: 'Your Trailhead username, prefilled' },
  { icon: 'star', text: 'Perks for GitHub stargazers' },
];

// OAuth only: sign-up and sign-in are the same click. No passwords, no register page.
export function V2Login() {
  const router = useRouter();
  const { session, signIn } = useMockAuth();
  const [pending, setPending] = useState(null);

  const continueWith = (provider) => {
    setPending(provider);
    setTimeout(() => {
      signIn(provider);
      router.push(session.onboarded ? returnTo() : `/v2/onboarding?returnTo=${encodeURIComponent(returnTo())}`);
    }, 900);
  };

  return (
    <V2Page center>
      <Grid maxWidth='m' columns='2' radius='xl' border overflow='hidden' background='surface' s={{ columns: 1 }}>
        <Column padding='40' gap='24' background='brand-alpha-weak' s={{ hide: true }}>
          <Row width='64' height='64'>
            <Media src='/assets/logos/trailhead-banner-logo.svg' alt='' aspectRatio='1 / 1' unoptimized />
          </Row>
          <Heading as='h2' variant='display-strong-xs'>
            The generator stays free and open. An account just remembers things for you.
          </Heading>
          <Column gap='12'>
            {benefits.map((b) => (
              <Row key={b.text} gap='12' vertical='center'>
                <Icon name={b.icon} size='s' onBackground='brand-medium' />
                <Text variant='body-default-s'>{b.text}</Text>
              </Row>
            ))}
          </Column>
        </Column>
        <Column padding='40' gap='32' center>
          <Column fillWidth gap='8' horizontal='center'>
            <Heading as='h1' variant='display-strong-xs' align='center'>
              Sign in to Trailhead Banner
            </Heading>
            <Text variant='body-default-s' onBackground='neutral-weak' align='center'>
              New here? The same button creates your account.
            </Text>
          </Column>
          <Column fillWidth gap='12'>
            <Button
              fillWidth
              size='l'
              prefixIcon='github'
              loading={pending === 'github'}
              disabled={pending === 'google'}
              onClick={() => continueWith('github')}
            >
              Continue with GitHub
            </Button>
            <Button
              fillWidth
              size='l'
              variant='secondary'
              prefixIcon='google'
              loading={pending === 'google'}
              disabled={pending === 'github'}
              onClick={() => continueWith('google')}
            >
              Continue with Google
            </Button>
          </Column>
          <Column gap='8' horizontal='center'>
            <Text variant='body-default-xs' onBackground='neutral-weak' align='center'>
              No password to remember. We only read your name, email and avatar.
            </Text>
            <Row gap='16' wrap horizontal='center' textVariant='label-default-s'>
              <SmartLink href='/legal'>Privacy policy</SmartLink>
              <SmartLink href='/v2'>Continue without an account</SmartLink>
            </Row>
          </Column>
        </Column>
      </Grid>
    </V2Page>
  );
}

// One screen, skippable: claim the Trailhead username and opt in to emails.
export function V2Onboarding() {
  const router = useRouter();
  const { session, update } = useMockAuth();
  const [username, setUsername] = useState('');
  const [emails, setEmails] = useState(false);

  // Prefilled from the banner the visitor generated just before signing in.
  useEffect(
    () =>
      setUsername(session.trailheadUsername || window.localStorage.getItem('thb-mock-last-username') || 'nabondance'),
    [session.trailheadUsername]
  );

  const finish = (patch) => {
    update({ onboarded: true, ...patch });
    router.push(returnTo());
  };

  return (
    <V2Page center>
      <Column maxWidth='xs' background='surface' border radius='xl' padding='40' gap='32'>
        <Column gap='8'>
          <Text variant='label-default-s' onBackground='brand-medium'>
            Welcome, {session.name.split(' ')[0]}
          </Text>
          <Heading as='h1' variant='display-strong-xs'>
            One thing before you go back
          </Heading>
        </Column>
        <Input
          id='claim-username'
          label='Your Trailhead username'
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          description='Taken from the banner you just generated. Used to prefill the generator — you can change it later.'
        />
        <Checkbox
          label='Email me when there is something new for my banner'
          description='New certification detected, new features. Off by default, never more than a few a year.'
          checked={emails}
          onToggle={() => setEmails((v) => !v)}
        />
        <Row gap='8' horizontal='end'>
          <Button variant='tertiary' onClick={() => finish({})}>
            Skip
          </Button>
          <Button arrowIcon onClick={() => finish({ trailheadUsername: username, emailNotifications: emails })}>
            Save and continue
          </Button>
        </Row>
      </Column>
    </V2Page>
  );
}
