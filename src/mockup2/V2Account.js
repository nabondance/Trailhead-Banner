'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Avatar,
  Button,
  Column,
  CountFx,
  Dialog,
  Grid,
  Heading,
  Icon,
  Input,
  Line,
  Media,
  Row,
  Switch,
  Tag,
  Text,
  ToggleButton,
  useToast,
} from '@once-ui-system/core';
import { BannerPreview } from '@/mockup/BannerPreview';
import { defaultOptions } from '@/mockup/data';
import { useMockAuth } from './auth';
import { V2Page } from './V2Shell';

const sections = [
  { id: 'identity', label: 'Identity', icon: 'person' },
  { id: 'trailhead', label: 'Trailhead username', icon: 'flag' },
  { id: 'stats', label: 'My stats', icon: 'barChart' },
  { id: 'stuff', label: 'My stuff', icon: 'bookmark' },
  { id: 'perks', label: 'Perks & settings', icon: 'sparkle' },
];

const Block = ({ id, title, description, children, ...flex }) => (
  <Column id={id} background='surface' border radius='l' padding='24' gap='20' {...flex}>
    <Column gap='4'>
      <Heading as='h2' variant='heading-strong-m'>
        {title}
      </Heading>
      {description && (
        <Text variant='body-default-s' onBackground='neutral-weak'>
          {description}
        </Text>
      )}
    </Column>
    {children}
  </Column>
);

const SettingRow = ({ title, description, children }) => (
  <Row fillWidth horizontal='between' vertical='center' gap='16'>
    <Column gap='2'>
      <Text variant='label-strong-s'>{title}</Text>
      <Text variant='body-default-xs' onBackground='neutral-weak'>
        {description}
      </Text>
    </Column>
    {children}
  </Row>
);

export function V2Account() {
  const router = useRouter();
  const { addToast } = useToast();
  const { session, ready, update, signIn, signOut, deleteAccount, toggleFavorite } = useMockAuth();
  const [username, setUsername] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirm, setConfirm] = useState('');

  useEffect(() => setUsername(session.trailheadUsername), [session.trailheadUsername]);

  // /account is private: signed-out visitors are sent to /login and come back here.
  useEffect(() => {
    if (ready && !session.signedIn) router.replace('/v2/login?returnTo=%2Fv2%2Faccount');
  }, [ready, session.signedIn, router]);

  if (!ready || !session.signedIn) return <V2Page />;

  const hasGithub = session.providers.includes('github');
  const hasGoogle = session.providers.includes('google');

  return (
    <V2Page>
      <Column maxWidth='l' gap='32'>
        {/* Profile card: the user's own banner as the cover, like the LinkedIn profile it is made for. */}
        <Column background='surface' border radius='xl' overflow='hidden' shadow='l'>
          <BannerPreview
            options={{
              ...(session.savedConfig?.options ?? defaultOptions),
              username: session.trailheadUsername,
            }}
            radius={undefined}
            border={undefined}
          />
          <Row paddingX='24' paddingBottom='24' gap='16' vertical='end' horizontal='between' wrap>
            <Row gap='16' vertical='end'>
              <Row radius='full' border='surface' borderWidth={4} zIndex={1} style={{ marginTop: '-3rem' }}>
                <Avatar size='xl' src={session.avatar} unoptimized />
              </Row>
              <Column gap='4' paddingTop='16'>
                <Row gap='8' vertical='center'>
                  <Heading as='h1' variant='heading-strong-xl'>
                    {session.name}
                  </Heading>
                  {session.hasStarred && (
                    <Tag scheme='brand' prefixIcon='starFill'>
                      Stargazer
                    </Tag>
                  )}
                </Row>
                <Text variant='body-default-s' onBackground='neutral-weak'>
                  {session.email}
                  {session.trailheadUsername ? ` · Trailhead: ${session.trailheadUsername}` : ''}
                </Text>
              </Column>
            </Row>
            <Button href='/v2' arrowIcon>
              Generate a banner
            </Button>
          </Row>
        </Column>

        <Row gap='24' vertical='start'>
          <Column width={14} gap='4' position='sticky' top='104' m={{ hide: true }}>
            {sections.map((s) => (
              <ToggleButton
                key={s.id}
                href={`#${s.id}`}
                prefixIcon={s.icon}
                label={s.label}
                fillWidth
                horizontal='start'
              />
            ))}
          </Column>

          <Column fillWidth gap='24'>
            <Block
              id='identity'
              title='Identity'
              description='Name and avatar come from your sign-in provider. Accounts with the same verified email are linked automatically.'
            >
              <SettingRow title='Google' description={hasGoogle ? session.email : 'Not connected'}>
                {hasGoogle ? (
                  <Tag scheme='success' prefixIcon='check'>
                    Connected
                  </Tag>
                ) : (
                  <Button size='s' variant='secondary' prefixIcon='google' onClick={() => signIn('google')}>
                    Connect Google
                  </Button>
                )}
              </SettingRow>
              <Line />
              <SettingRow
                title='GitHub'
                description={hasGithub ? '@nabondance' : 'Connect it to unlock stargazer perks.'}
              >
                {hasGithub ? (
                  <Tag scheme='success' prefixIcon='check'>
                    Connected
                  </Tag>
                ) : (
                  <Button size='s' variant='secondary' prefixIcon='github' onClick={() => signIn('github')}>
                    Connect GitHub
                  </Button>
                )}
              </SettingRow>
            </Block>

            <Block
              id='trailhead'
              title='Trailhead username'
              description='Prefills the generator. Trailhead has no sign-in we can use, so this is claimed by you, not verified.'
            >
              <Row gap='8' vertical='start' s={{ direction: 'column' }}>
                <Input
                  id='trailhead-username'
                  label='Trailhead username'
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  suffix={<Tag size='s'>Claimed</Tag>}
                />
                <Button
                  size='l'
                  variant='secondary'
                  disabled={username === session.trailheadUsername}
                  onClick={() => {
                    update({ trailheadUsername: username });
                    addToast({ variant: 'success', message: 'Trailhead username updated' });
                  }}
                >
                  Save
                </Button>
              </Row>
              <SettingRow
                title='Verified banner'
                description='Prove a banner on LinkedIn was really generated from your profile.'
              >
                <Tag>Soon</Tag>
              </SettingRow>
            </Block>

            <Block id='stats' title='My stats'>
              <Grid columns='3' gap='16' s={{ columns: 1 }}>
                <Column gap='4' padding='16' radius='m' border>
                  <CountFx variant='display-strong-s' onBackground='brand-medium' value={session.bannersGenerated} />
                  <Text variant='body-default-s' onBackground='neutral-weak'>
                    banners generated
                  </Text>
                </Column>
                <Column gap='4' padding='16' radius='m' border>
                  <Text variant='display-strong-s' onBackground='brand-medium'>
                    {session.lastGeneratedAt ?? '—'}
                  </Text>
                  <Text variant='body-default-s' onBackground='neutral-weak'>
                    last generation
                  </Text>
                </Column>
                <Column gap='4' padding='16' radius='m' border>
                  <CountFx variant='display-strong-s' onBackground='brand-medium' value={session.favorites.length} />
                  <Text variant='body-default-s' onBackground='neutral-weak'>
                    favorite backgrounds
                  </Text>
                </Column>
              </Grid>
            </Block>

            <Block id='stuff' title='My stuff'>
              <Column gap='12'>
                <Text variant='label-strong-s'>Saved config</Text>
                {session.savedConfig ? (
                  <Column gap='12'>
                    <BannerPreview options={session.savedConfig.options} radius='m' />
                    <Row gap='8' vertical='center' wrap>
                      <Text variant='body-default-xs' onBackground='neutral-weak' paddingRight='8'>
                        Saved on {session.savedConfig.savedAt}
                      </Text>
                      <Button size='s' href='/v2' arrowIcon>
                        Apply in the generator
                      </Button>
                      <Button
                        size='s'
                        variant='tertiary'
                        prefixIcon='trash'
                        onClick={() => update({ savedConfig: null })}
                      >
                        Clear
                      </Button>
                    </Row>
                  </Column>
                ) : (
                  <Row gap='12' vertical='center' padding='16' radius='m' border borderStyle='dashed'>
                    <Icon name='bookmark' onBackground='neutral-weak' />
                    <Text variant='body-default-s' onBackground='neutral-weak'>
                      Nothing saved yet. Generate a banner and choose “Save this config”.
                    </Text>
                  </Row>
                )}
              </Column>
              <Line />
              <Column gap='12'>
                <Row horizontal='between' vertical='center'>
                  <Text variant='label-strong-s'>Favorite backgrounds</Text>
                  <Button size='s' variant='tertiary' arrowIcon href='/v2/backgrounds'>
                    Browse the library
                  </Button>
                </Row>
                {session.favorites.length ? (
                  <Grid columns='3' gap='12' s={{ columns: 2 }}>
                    {session.favorites.map((src) => (
                      <Row key={src} radius='m' border overflow='hidden'>
                        <Media src={src} alt='Favorite background' aspectRatio='4 / 1' sizes='320px' />
                        <Row position='absolute' top='4' right='4'>
                          <Button size='s' variant='secondary' prefixIcon='close' onClick={() => toggleFavorite(src)}>
                            Remove
                          </Button>
                        </Row>
                      </Row>
                    ))}
                  </Grid>
                ) : (
                  <Row gap='12' vertical='center' padding='16' radius='m' border borderStyle='dashed'>
                    <Icon name='heart' onBackground='neutral-weak' />
                    <Text variant='body-default-s' onBackground='neutral-weak'>
                      No favorites yet. Tap the heart on any background in the library.
                    </Text>
                  </Row>
                )}
              </Column>
            </Block>

            <Block id='perks' title='Perks & settings'>
              <SettingRow
                title='GitHub star'
                description={
                  session.hasStarred
                    ? 'Thank you! Stargazer perks are unlocked: watermark removal.'
                    : hasGithub
                      ? 'Star nabondance/Trailhead-Banner to unlock stargazer perks.'
                      : 'Connect GitHub above, then star the repository to unlock perks.'
                }
              >
                {session.hasStarred ? (
                  <Tag scheme='success' prefixIcon='starFill'>
                    Starred
                  </Tag>
                ) : (
                  <Button
                    size='s'
                    variant='secondary'
                    prefixIcon='star'
                    href='https://github.com/nabondance/Trailhead-Banner'
                  >
                    Star the repository
                  </Button>
                )}
              </SettingRow>
              <Line />
              <SettingRow
                title='Email notifications'
                description='New certification detected, banner refresh reminders. Available once email sending is set up.'
              >
                <Row gap='8' vertical='center'>
                  <Tag>Soon</Tag>
                  <Switch
                    checked={session.emailNotifications}
                    disabled
                    readOnly
                    onToggle={() => {}}
                    ariaLabel='Email notifications'
                  />
                </Row>
              </SettingRow>
              <Line />
              <SettingRow title='Sign out' description='You can keep generating banners without an account.'>
                <Button
                  size='s'
                  variant='secondary'
                  prefixIcon='logout'
                  onClick={() => {
                    signOut();
                    router.push('/v2');
                  }}
                >
                  Sign out
                </Button>
              </SettingRow>
            </Block>

            <Block
              id='danger'
              title='Delete account'
              description='Removes your profile, saved config and favorites. Banners you downloaded stay yours; anonymous generation statistics are kept without any link to you.'
              border='danger-alpha-medium'
            >
              <Row>
                <Button variant='danger' size='s' onClick={() => setDeleteOpen(true)}>
                  Delete my account
                </Button>
              </Row>
            </Block>
          </Column>
        </Row>
      </Column>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title='Delete your account?'
        description='This cannot be undone. Type DELETE to confirm.'
        footer={
          <Row gap='8'>
            <Button variant='secondary' onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant='danger'
              disabled={confirm !== 'DELETE'}
              onClick={() => {
                deleteAccount();
                router.push('/v2');
              }}
            >
              Delete account
            </Button>
          </Row>
        }
      >
        <Input id='confirm-delete' label='Type DELETE' value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Dialog>
    </V2Page>
  );
}
