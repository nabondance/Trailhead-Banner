'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Background,
  Button,
  Column,
  Dialog,
  Icon,
  IconButton,
  Line,
  Media,
  MegaMenu,
  NavIcon,
  Option,
  Row,
  SmartLink,
  StylePanel,
  Text,
  ThemeSwitcher,
  ToggleButton,
  UserMenu,
} from '@once-ui-system/core';
import { useMockAuth } from './auth';
import { upcoming, usable } from './generators';

const MenuItem = ({ generator: g, compact }) => (
  <SmartLink href={g.href} unstyled fillWidth>
    <Row fillWidth gap='12' padding='8' radius='m' vertical='center' cursor='interactive'>
      <Row center minWidth='32' height='32' radius='s' border background='neutral-alpha-weak'>
        <Icon name={g.icon} size='s' onBackground={compact ? 'neutral-weak' : 'brand-medium'} />
      </Row>
      <Column gap='2'>
        <Text variant='label-strong-s'>{g.name}</Text>
        {!compact && (
          <Text variant='body-default-xs' onBackground='neutral-weak'>
            {g.description}
          </Text>
        )}
      </Column>
    </Row>
  </SmartLink>
);

// Panel of the "Generators" menu: what works today on the left, what is coming on the right.
const generatorsPanel = (
  <Row width={44} padding='8' gap='8'>
    <Column fillWidth gap='2'>
      <Text variant='label-default-xs' onBackground='neutral-weak' padding='8'>
        Available now
      </Text>
      {usable.map((g) => (
        <MenuItem key={g.id} generator={g} />
      ))}
      <Row padding='8'>
        <Button size='s' variant='secondary' arrowIcon href='/v2/generators'>
          All generators
        </Button>
      </Row>
    </Column>
    <Line vert />
    <Column width={16} gap='2'>
      <Text variant='label-default-xs' onBackground='neutral-weak' padding='8'>
        Coming next
      </Text>
      {upcoming.map((g) => (
        <MenuItem key={g.id} generator={g} compact />
      ))}
    </Column>
  </Row>
);

// Desktop nav: generators live in a mega menu, the rest are plain links.
const menuGroups = [
  { id: 'generators', label: 'Generators', suffixIcon: 'chevronDown', content: generatorsPanel },
  { id: 'backgrounds', label: 'Backgrounds', href: '/v2/backgrounds' },
  { id: 'examples', label: 'Examples', href: '/v2/examples' },
  { id: 'how-to', label: 'How-To', href: '/v2/how-to' },
];

// Mobile sheet: the usable generators first, then the same links.
const nav = [
  ...usable.map((g) => ({ href: g.href, label: g.name, icon: g.icon })),
  { href: '/v2/generators', label: 'All generators', icon: 'sparkle' },
  { href: '/v2/backgrounds', label: 'Backgrounds', icon: 'image' },
  { href: '/v2/examples', label: 'Examples', icon: 'eye' },
  { href: '/v2/how-to', label: 'How-To', icon: 'help' },
];

const glass = { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' };

const Brand = () => (
  <SmartLink href='/v2' unstyled>
    <Row gap='12' vertical='center'>
      <Row width='40' height='40'>
        <Media src='/assets/logos/trailhead-banner-logo.svg' alt='Trailhead Banner' aspectRatio='1 / 1' unoptimized />
      </Row>
      <Column s={{ hide: true }}>
        <Text variant='heading-strong-s'>Trailhead Banner</Text>
        <Text variant='body-default-xs' onBackground='neutral-weak'>
          by nabondance
        </Text>
      </Column>
    </Row>
  </SmartLink>
);

// Floating, auth-aware header: brand left, one flat nav in the middle, account slot right.
// Below the `m` breakpoint the nav collapses into a sheet opened from the menu icon.
export function V2Header() {
  const pathname = usePathname() ?? '';
  const { session, ready, signOut } = useMockAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <Row position='fixed' top='0' left='0' fillWidth horizontal='center' padding='12' zIndex={3} pointerEvents='none'>
        <Column maxWidth='l' pointerEvents='auto' gap='8'>
          <Row
            as='header'
            fillWidth
            height='64'
            paddingLeft='12'
            paddingRight='12'
            gap='16'
            vertical='center'
            horizontal='between'
            radius='full'
            border
            background='overlay'
            shadow='l'
            style={glass}
          >
            <Brand />
            <Row m={{ hide: true }}>
              <MegaMenu
                menuGroups={menuGroups.map((group) => ({
                  ...group,
                  selected: group.href
                    ? pathname === group.href
                    : pathname === '/v2' || pathname.startsWith('/v2/generators'),
                }))}
              />
            </Row>
            <Row gap='8' vertical='center' horizontal='end'>
              <ThemeSwitcher collapsed direction='column' s={{ hide: true }} />
              {ready &&
                (session.signedIn ? (
                  <UserMenu
                    placement='bottom-end'
                    name={session.name.split(' ')[0]}
                    subline={session.hasStarred ? 'Stargazer' : 'Trailblazer'}
                    avatarProps={{ src: session.avatar, unoptimized: true }}
                    dropdown={
                      <Column padding='4' gap='2' minWidth={14}>
                        <Column paddingX='12' paddingY='8' gap='2'>
                          <Text variant='label-strong-s'>{session.name}</Text>
                          <Text variant='body-default-xs' onBackground='neutral-weak'>
                            {session.trailheadUsername ? `Trailhead: ${session.trailheadUsername}` : session.email}
                          </Text>
                        </Column>
                        <Line marginY='2' />
                        <Option
                          prefix={<Icon onBackground='neutral-weak' size='s' name='person' />}
                          label='Account'
                          value='account'
                          href='/v2/account'
                        />
                        <Option
                          prefix={<Icon onBackground='neutral-weak' size='s' name='heart' />}
                          label='Favorites'
                          value='favorites'
                          href='/v2/backgrounds?favorites=1'
                        />
                        <Option
                          prefix={<Icon onBackground='neutral-weak' size='s' name='bookmark' />}
                          label='Saved config'
                          value='saved'
                          href='/v2/account#stuff'
                        />
                        <Line marginY='2' />
                        <Option
                          prefix={<Icon onBackground='neutral-weak' size='s' name='logout' />}
                          label='Sign out'
                          value='signout'
                          onClick={signOut}
                        />
                      </Column>
                    }
                  />
                ) : (
                  <Button size='m' rounded href={`/v2/login?returnTo=${encodeURIComponent(pathname)}`}>
                    Sign in
                  </Button>
                ))}
              <NavIcon
                hide
                m={{ hide: false }}
                active={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                aria-label='Toggle navigation menu'
                aria-expanded={menuOpen}
              />
            </Row>
          </Row>
          {menuOpen && (
            <Column
              hide
              m={{ hide: false }}
              fillWidth
              padding='8'
              gap='4'
              radius='xl'
              border
              background='overlay'
              shadow='l'
              style={glass}
            >
              {nav.map((link) => (
                <ToggleButton
                  key={link.href}
                  href={link.href}
                  prefixIcon={link.icon}
                  label={link.label}
                  fillWidth
                  horizontal='start'
                  selected={pathname === link.href}
                />
              ))}
            </Column>
          )}
        </Column>
      </Row>
      <MockBar />
    </>
  );
}

// Mockup-only chrome: flip the fake session to see every state of the UI.
function MockBar() {
  const { session, signIn, signOut, update } = useMockAuth();
  const [styleOpen, setStyleOpen] = useState(false);

  return (
    <>
      <Row position='fixed' bottom='16' left='0' fillWidth horizontal='center' pointerEvents='none' zIndex={3}>
        <Row
          gap='4'
          padding='4'
          radius='full'
          border
          background='overlay'
          shadow='l'
          vertical='center'
          pointerEvents='auto'
          style={glass}
        >
          <Text variant='label-default-xs' onBackground='neutral-weak' paddingX='8' s={{ hide: true }}>
            Mock state
          </Text>
          <ToggleButton label='Signed out' rounded size='s' selected={!session.signedIn} onClick={signOut} />
          <ToggleButton
            label='Signed in'
            rounded
            size='s'
            selected={session.signedIn}
            onClick={() => {
              signIn('google');
              update({ onboarded: true, trailheadUsername: session.trailheadUsername || 'nabondance' });
            }}
          />
          <Line vert height='16' />
          <ToggleButton
            label='Starred'
            prefixIcon={session.hasStarred ? 'starFill' : 'star'}
            rounded
            size='s'
            selected={session.hasStarred}
            onClick={() => update({ hasStarred: !session.hasStarred, providers: ['google', 'github'] })}
          />
          <Line vert height='16' />
          <IconButton
            icon='adjustments'
            variant='tertiary'
            size='s'
            rounded
            tooltip='Try another style'
            onClick={() => setStyleOpen(true)}
          />
        </Row>
      </Row>
      <Dialog
        open={styleOpen}
        onClose={() => setStyleOpen(false)}
        title='Style'
        description='Change brand, neutral, shape and surface live.'
        footer={<Button onClick={() => setStyleOpen(false)}>Done</Button>}
      >
        <StylePanel />
      </Dialog>
    </>
  );
}

const footerLinks = [
  {
    title: 'Generators',
    links: [
      ...usable.map((g) => ({ href: g.href, label: g.name })),
      { href: '/v2/generators', label: 'All generators' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { href: '/v2/backgrounds', label: 'Background Library' },
      { href: '/v2/examples', label: 'Examples' },
      { href: '/v2/how-to', label: 'How-To' },
    ],
  },
  {
    title: 'Project',
    links: [
      { href: '/releases', label: 'Releases' },
      { href: '/v2/sponsors', label: 'Sponsors' },
      { href: 'https://github.com/nabondance/Trailhead-Banner', label: 'GitHub' },
      { href: '/legal', label: 'Terms & Privacy' },
    ],
  },
];

export function V2Footer() {
  return (
    <Column as='footer' fillWidth horizontal='center' paddingX='24' paddingBottom='80'>
      <Column maxWidth='l' background='surface' border radius='xl' padding='32' gap='32'>
        <Row gap='40' horizontal='between' m={{ direction: 'column' }}>
          <Column gap='16' maxWidth={24}>
            <Brand />
            <Text variant='body-default-s' onBackground='neutral-weak'>
              Free and open source. Turn your Trailhead profile into banners, cards and more — no account needed.
            </Text>
            <Row gap='8' wrap>
              <Button
                variant='secondary'
                size='s'
                prefixIcon='star'
                href='https://github.com/nabondance/trailhead-banner'
              >
                Star the repository
              </Button>
              <Button variant='secondary' size='s' prefixIcon='github' href='https://github.com/nabondance'>
                Follow @nabondance
              </Button>
            </Row>
          </Column>
          <Row gap='64' s={{ gap: '32' }}>
            {footerLinks.map((group) => (
              <Column key={group.title} gap='12'>
                <Text variant='label-strong-s' onBackground='neutral-weak'>
                  {group.title}
                </Text>
                {group.links.map((link) => (
                  <SmartLink key={link.label} href={link.href}>
                    <Text variant='body-default-s'>{link.label}</Text>
                  </SmartLink>
                ))}
              </Column>
            ))}
          </Row>
        </Row>
        <Line />
        <Row horizontal='between' vertical='center' gap='16' wrap>
          <Text variant='body-default-xs' onBackground='neutral-weak'>
            © 2025-{new Date().getFullYear()} Trailhead Banner by /nabondance.me — not affiliated with Salesforce.
          </Text>
          <SmartLink href='https://think2.ai/trailhead-banner'>
            <Text variant='label-default-s'>Powered by Think2</Text>
          </SmartLink>
        </Row>
      </Column>
    </Column>
  );
}

// Page frame shared by every 2.0 screen: floating header, one ambient layer, content, footer.
export function V2Page({ children, ...flex }) {
  return (
    <>
      <V2Header />
      <Column as='main' fillWidth horizontal='center' paddingX='24' paddingTop='128' paddingBottom='104' flex={1}>
        <Background
          position='absolute'
          top='0'
          left='0'
          fill
          pointerEvents='none'
          gradient={{
            display: true,
            colorStart: 'brand-alpha-strong',
            colorEnd: 'accent-alpha-medium',
            x: 50,
            y: 0,
            width: 120,
            height: 60,
            tilt: -15,
            opacity: 50,
          }}
          grid={{ display: true, color: 'neutral-alpha-weak', width: '4rem', height: '4rem', opacity: 60 }}
          mask={{ x: 50, y: 0, radius: 70 }}
        />
        <Column zIndex={1} fillWidth horizontal='center' flex={1} {...flex}>
          {children}
        </Column>
      </Column>
      <V2Footer />
    </>
  );
}
