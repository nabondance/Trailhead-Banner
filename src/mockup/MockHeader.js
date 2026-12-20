'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Button,
  Dialog,
  IconButton,
  Line,
  Media,
  Row,
  SmartLink,
  StylePanel,
  Text,
  ThemeSwitcher,
  ToggleButton,
} from '@once-ui-system/core';
import { concepts, navLinks } from './data';

// Product header: same logo, name and nav entries as the current site.
export function MockHeader() {
  const pathname = usePathname() ?? '';
  const current = pathname === '/mockup/studio' ? '/mockup' : pathname;

  return (
    <>
      <Row
        as='header'
        fillWidth
        height='56'
        paddingX='16'
        gap='16'
        vertical='center'
        horizontal='between'
        borderBottom
        background='page'
        position='sticky'
        top='0'
        zIndex={2}
      >
        <SmartLink href='/mockup' unstyled>
          <Row gap='8' vertical='center'>
            <Row width='32' height='32'>
              <Media
                src='/assets/logos/trailhead-banner-logo.svg'
                alt='Trailhead Banner'
                aspectRatio='1 / 1'
                unoptimized
              />
            </Row>
            <Text variant='heading-strong-s'>Trailhead Banner</Text>
          </Row>
        </SmartLink>
        <Row gap='4' m={{ hide: true }}>
          {navLinks.map((link) => (
            <ToggleButton
              key={link.href}
              href={link.href}
              label={link.label}
              size='s'
              selected={current === link.href}
            />
          ))}
        </Row>
        <Row gap='8' vertical='center'>
          <ThemeSwitcher s={{ hide: true }} />
          <Button
            variant='secondary'
            size='s'
            prefixIcon='star'
            href='https://github.com/nabondance/Trailhead-Banner'
            s={{ hide: true }}
          >
            Star
          </Button>
        </Row>
      </Row>
      <MockupBar />
    </>
  );
}

// Mockup-only chrome, kept out of the product header: concept switcher and live style panel.
function MockupBar() {
  const pathname = usePathname() ?? '';
  const [styleOpen, setStyleOpen] = useState(false);

  return (
    <>
      <Row position='fixed' bottom='16' left='0' fillWidth horizontal='center' pointerEvents='none' zIndex={3}>
        <Row
          gap='4'
          padding='4'
          radius='full'
          border
          background='surface'
          shadow='l'
          vertical='center'
          pointerEvents='auto'
        >
          {concepts.map((c) => (
            <ToggleButton
              key={c.href}
              href={c.href}
              prefixIcon={c.icon}
              label={c.label}
              rounded
              size='s'
              selected={pathname === '/mockup/studio' ? c.href === pathname : c.href === '/mockup'}
            />
          ))}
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
        description='Change brand, neutral, shape and surface live — applies to every concept.'
        footer={<Button onClick={() => setStyleOpen(false)}>Done</Button>}
      >
        <StylePanel />
      </Dialog>
    </>
  );
}
