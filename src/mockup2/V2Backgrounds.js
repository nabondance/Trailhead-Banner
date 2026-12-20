'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Column, Grid, Heading, IconButton, Media, Row, SegmentedControl, Text } from '@once-ui-system/core';
import { allBackgrounds } from '@/mockup/data';
import { useMockAuth } from './auth';
import { V2Page } from './V2Shell';

export function V2Backgrounds() {
  const router = useRouter();
  const { session, ready, toggleFavorite } = useMockAuth();
  const [filter, setFilter] = useState('all');

  // The avatar menu's "Favorites" entry lands here with ?favorites=1.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('favorites')) setFilter('favorites');
  }, []);

  const signedIn = ready && session.signedIn;
  const shown = allBackgrounds
    .map((bg, index) => ({ ...bg, index }))
    .filter((bg) => filter === 'all' || session.favorites.includes(bg.src));

  // Contextual entry point: the heart is visible to everyone and leads to sign-in when signed out.
  const onHeart = (src) => (signedIn ? toggleFavorite(src) : router.push('/v2/login?returnTo=%2Fv2%2Fbackgrounds'));

  return (
    <V2Page>
      <Column maxWidth='l' gap='32'>
        <Row horizontal='between' vertical='end' gap='16' s={{ direction: 'column', vertical: 'start' }}>
          <Column gap='12' maxWidth={40}>
            <Heading as='h1' variant='display-strong-s'>
              Background Library
            </Heading>
            <Text variant='body-default-l' onBackground='neutral-weak'>
              {allBackgrounds.length} backgrounds ready to use. Pick one to start a banner with it
              {signedIn ? ', or keep the ones you like.' : '.'}
            </Text>
          </Column>
          <Row maxWidth={20}>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              buttons={[
                { value: 'all', label: 'All' },
                { value: 'favorites', label: `Favorites${signedIn ? ` (${session.favorites.length})` : ''}` },
              ]}
            />
          </Row>
        </Row>

        {shown.length === 0 ? (
          <Column center gap='12' padding='48' radius='l' border borderStyle='dashed'>
            <Text variant='body-default-m' onBackground='neutral-weak'>
              {signedIn
                ? 'No favorites yet. Tap the heart on any background.'
                : 'Sign in to keep your favorite backgrounds.'}
            </Text>
            {signedIn ? (
              <Button variant='secondary' onClick={() => setFilter('all')}>
                Show all backgrounds
              </Button>
            ) : (
              <Button href='/v2/login?returnTo=%2Fv2%2Fbackgrounds'>Sign in</Button>
            )}
          </Column>
        ) : (
          <Grid columns='3' gap='16' m={{ columns: 2 }} s={{ columns: 1 }}>
            {shown.map((bg) => {
              const favorite = signedIn && session.favorites.includes(bg.src);
              return (
                <Column key={bg.src} background='surface' border radius='l' overflow='hidden'>
                  <Media src={bg.src} alt={bg.alt} aspectRatio='4 / 1' sizes='420px' enlarge />
                  <Row horizontal='between' vertical='center' gap='8' paddingX='16' paddingY='12'>
                    <Column gap='2'>
                      <Text variant='label-strong-s'>{bg.alt}</Text>
                      <Text variant='body-default-xs' onBackground='neutral-weak'>
                        {bg.credit}
                      </Text>
                    </Column>
                    <Row gap='4' vertical='center'>
                      <IconButton
                        icon='heart'
                        size='s'
                        variant={favorite ? 'primary' : 'tertiary'}
                        tooltip={favorite ? 'Remove from favorites' : signedIn ? 'Add to favorites' : 'Sign in to save'}
                        onClick={() => onHeart(bg.src)}
                      />
                      <Button variant='secondary' size='s' href={`/v2?bg=${bg.index}`}>
                        Use
                      </Button>
                    </Row>
                  </Row>
                </Column>
              );
            })}
          </Grid>
        )}
      </Column>
    </V2Page>
  );
}
