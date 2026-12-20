'use client';

import { Button, Column, Grid, Heading, Media, Row, Text, Timeline } from '@once-ui-system/core';
import { MockHeader } from './MockHeader';
import { SponsorsSection } from './SponsorsSection';
import { MockFooter } from './shared';
import { allBackgrounds, examples } from './data';

// Default frame for the secondary pages; the 2.0 mockup passes its own `Shell`.
function MockShell({ children }) {
  return (
    <>
      <MockHeader />
      <Column as='main' fillWidth horizontal='center' paddingX='24' paddingTop='56' paddingBottom='80' flex={1}>
        {children}
      </Column>
      <MockFooter />
    </>
  );
}

function ContentPage({ title, description, action, children, Shell = MockShell }) {
  return (
    <Shell>
      <Column maxWidth='l' gap='40'>
        <Row horizontal='between' vertical='end' gap='16' s={{ direction: 'column', vertical: 'start' }}>
          <Column gap='12' maxWidth={40}>
            <Heading as='h1' variant='display-strong-s'>
              {title}
            </Heading>
            <Text variant='body-default-l' onBackground='neutral-weak'>
              {description}
            </Text>
          </Column>
          {action}
        </Row>
        {children}
      </Column>
    </Shell>
  );
}

const generateAction = (home) => (
  <Button arrowIcon href={home}>
    Generate your banner
  </Button>
);

export function HowToPage({ Shell, home = '/mockup' }) {
  return (
    <ContentPage
      title='How-To'
      description='Find your Trailhead username, generate your banner, and put it on LinkedIn.'
      action={generateAction(home)}
      Shell={Shell}
    >
      <Row gap='40' m={{ direction: 'column' }}>
        <Column fillWidth gap='16'>
          <Heading as='h2' variant='heading-strong-l'>
            Where to find your username
          </Heading>
          <Row radius='l' border overflow='hidden'>
            <Media
              src='/assets/how-to/how-to-username.png'
              alt='Where to find your Trailhead username'
              sizes='560px'
              enlarge
            />
          </Row>
          <Text variant='body-default-s' onBackground='neutral-weak'>
            It is the last part of your public Trailblazer profile URL. Your profile must be public.
          </Text>
        </Column>
        <Column fillWidth gap='16'>
          <Heading as='h2' variant='heading-strong-l'>
            Step by step
          </Heading>
          <Timeline
            items={[
              { label: 'Enter your Trailhead username', description: 'Or paste your profile link or share text.' },
              { label: 'Generate your banner', description: 'Open the options to pick a background and what to show.' },
              { label: 'Download it', description: 'A 1584×396 PNG, the size LinkedIn expects.' },
              { label: 'Open your LinkedIn profile', description: 'Click the pencil icon on the banner image.' },
              { label: 'Change photo, upload, save', description: 'No cropping needed.' },
            ]}
          />
        </Column>
      </Row>
    </ContentPage>
  );
}

export function ExamplesPage({ Shell, home = '/mockup' }) {
  return (
    <ContentPage
      title='Examples'
      description='Banners generated with different backgrounds and options. Click one to enlarge it.'
      action={generateAction(home)}
      Shell={Shell}
    >
      <Grid columns='2' gap='16' s={{ columns: 1 }}>
        {examples.map((src, i) => (
          <Row key={src} radius='l' border overflow='hidden'>
            <Media src={src} alt={`Example banner ${i + 1}`} aspectRatio='4 / 1' sizes='640px' enlarge />
          </Row>
        ))}
      </Grid>
    </ContentPage>
  );
}

export function BackgroundLibraryPage() {
  return (
    <ContentPage
      title='Background Library'
      description={`${allBackgrounds.length} backgrounds ready to use. Pick one to start a banner with it.`}
    >
      <Grid columns='3' gap='16' m={{ columns: 2 }} s={{ columns: 1 }}>
        {allBackgrounds.map((bg, i) => (
          <Column key={bg.src} background='surface' border radius='l' overflow='hidden'>
            <Media src={bg.src} alt={bg.alt} aspectRatio='4 / 1' sizes='420px' enlarge />
            <Row horizontal='between' vertical='center' gap='8' paddingX='16' paddingY='12'>
              <Column gap='2'>
                <Text variant='label-strong-s'>{bg.alt}</Text>
                <Text variant='body-default-xs' onBackground='neutral-weak'>
                  {bg.credit}
                </Text>
              </Column>
              <Button variant='secondary' size='s' href={`/mockup?bg=${i}`}>
                Use
              </Button>
            </Row>
          </Column>
        ))}
      </Grid>
    </ContentPage>
  );
}

export function SponsorsPage({ Shell }) {
  return (
    <ContentPage
      title='Sponsors'
      Shell={Shell}
      description='Trailhead Banner is free and open source. It exists thanks to the generosity of these supporters.'
      action={
        <Button prefixIcon='heart' href='https://github.com/sponsors/nabondance'>
          Become a sponsor
        </Button>
      }
    >
      <SponsorsSection />
    </ContentPage>
  );
}
