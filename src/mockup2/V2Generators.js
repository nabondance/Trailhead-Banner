'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Avatar,
  Button,
  Card,
  Column,
  Feedback,
  Grid,
  Heading,
  Icon,
  Input,
  Row,
  Select,
  Tag,
  TagInput,
  Text,
  ToggleButton,
  useToast,
} from '@once-ui-system/core';
import { BannerPreview } from '@/mockup/BannerPreview';
import { defaultOptions } from '@/mockup/data';
import { useFakeGeneration } from '@/mockup/useBannerOptions';
import { useMockAuth } from './auth';
import { generators, getGenerator, statusTag, upcoming, usable } from './generators';
import { V2Page } from './V2Shell';

const gradientText = {
  backgroundImage: 'linear-gradient(90deg, var(--brand-on-background-medium), var(--accent-on-background-medium))',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

export const StatusTag = ({ status, size = 's' }) => {
  const tag = statusTag[status];
  return tag ? (
    <Tag size={size} scheme={tag.scheme}>
      {tag.label}
    </Tag>
  ) : null;
};

// The strip that makes "several generators" visible on every generator page.
export function GeneratorSwitcher({ current }) {
  return (
    <Row gap='4' padding='4' radius='full' border background='surface' wrap horizontal='center'>
      {usable.map((g) => (
        <ToggleButton
          key={g.id}
          href={g.href}
          prefixIcon={g.icon}
          label={g.short}
          size='s'
          rounded
          selected={g.id === current}
        />
      ))}
      <ToggleButton
        href='/v2/generators'
        label={`+${upcoming.length} more`}
        size='s'
        rounded
        suffixIcon='chevronRight'
      />
    </Row>
  );
}

export function GeneratorHero({ id, title, accent, children }) {
  return (
    <Column horizontal='center' gap='24' maxWidth={56}>
      <GeneratorSwitcher current={id} />
      <Heading as='h1' variant='display-strong-l' align='center'>
        {title}
        <br />
        <Text as='span' style={gradientText}>
          {accent}
        </Text>
      </Heading>
      {children}
    </Column>
  );
}

// Small illustration of what each generator outputs, built from layout primitives only.
function GeneratorArt({ id }) {
  if (id === 'banner' || id === 'company')
    return (
      <BannerPreview
        options={{
          ...defaultOptions,
          username: id === 'company' ? 'Think2' : 'nabondance',
          ...(id === 'company' ? { backgroundKind: 'color', displayAgentblazerRank: false } : {}),
        }}
        radius='m'
      />
    );
  if (id === 'pfp')
    return (
      <Row fillWidth center paddingY='8'>
        <Row radius='full' padding='4' border='brand-strong' borderWidth={4}>
          <Avatar size='xl' src='https://github.com/nabondance.png' unoptimized />
        </Row>
      </Row>
    );
  if (id === 'wallpaper')
    return (
      <Row fillWidth center gap='12' paddingY='8' vertical='end'>
        <Row width='160' height='80' radius='m' border background='brand-alpha-medium' />
        <Row width='40' height='80' radius='m' border background='accent-alpha-medium' />
      </Row>
    );
  if (id === 'mosaic')
    return (
      <Grid fillWidth columns='8' gap='4' paddingY='8'>
        {Array.from({ length: 24 }, (_, i) => (
          <Row
            key={i}
            aspectRatio='1 / 1'
            radius='xs'
            background={
              i % 3 === 0 ? 'brand-alpha-medium' : i % 3 === 1 ? 'accent-alpha-medium' : 'neutral-alpha-medium'
            }
          />
        ))}
      </Grid>
    );
  const g = getGenerator(id);
  return (
    <Row fillWidth center height='80' radius='m' background='neutral-alpha-weak'>
      <Icon name={g.icon} size='l' onBackground='brand-medium' />
    </Row>
  );
}

function GeneratorCard({ generator: g }) {
  return (
    <Card href={g.href} direction='column' padding='20' gap='16' radius='l' fillHeight>
      <GeneratorArt id={g.id} />
      <Column gap='8'>
        <Row gap='8' vertical='center'>
          <Icon name={g.icon} size='s' onBackground='neutral-weak' />
          <Heading as='h3' variant='heading-strong-m'>
            {g.name}
          </Heading>
          <StatusTag status={g.status} />
        </Row>
        <Text variant='body-default-s' onBackground='neutral-weak'>
          {g.description}
        </Text>
        <Text variant='label-default-xs' onBackground='neutral-weak'>
          {g.format}
        </Text>
      </Column>
    </Card>
  );
}

// Hub: everything you can make, split into what works today and what is coming.
export function V2GeneratorsHub() {
  return (
    <V2Page>
      <Column maxWidth='l' gap='48'>
        <Column gap='16' maxWidth={56}>
          <Heading as='h1' variant='display-strong-l'>
            Generators
            <br />
            <Text as='span' style={gradientText}>
              one profile, many formats
            </Text>
          </Heading>
          <Text variant='body-default-l' onBackground='neutral-weak'>
            Everything is built from your public Trailhead profile. All free, no account needed to generate.
          </Text>
        </Column>
        <Column gap='16'>
          <Text variant='label-default-s' onBackground='neutral-weak'>
            Available now
          </Text>
          <Grid columns='3' gap='16' m={{ columns: 2 }} s={{ columns: 1 }}>
            {usable.map((g) => (
              <GeneratorCard key={g.id} generator={g} />
            ))}
          </Grid>
        </Column>
        <Column gap='16'>
          <Text variant='label-default-s' onBackground='neutral-weak'>
            Coming next
          </Text>
          <Grid columns='3' gap='16' m={{ columns: 2 }} s={{ columns: 1 }}>
            {upcoming.map((g) => (
              <GeneratorCard key={g.id} generator={g} />
            ))}
          </Grid>
        </Column>
      </Column>
    </V2Page>
  );
}

function CompanyGenerator() {
  const { session, ready } = useMockAuth();
  const { addToast } = useToast();
  const { status, generate } = useFakeGeneration();
  const [team, setTeam] = useState(['nabondance', 'nvuillam', 'pchittum']);
  const [company, setCompany] = useState('Think2');
  const [format, setFormat] = useState('linkedin');
  const signedIn = ready && session.signedIn;

  return (
    <Column fillWidth gap='24' horizontal='center'>
      <Row fillWidth gap='16' vertical='start' m={{ direction: 'column' }}>
        <Column fillWidth background='surface' border radius='l' padding='24' gap='16'>
          <Input id='company' label='Company name' value={company} onChange={(e) => setCompany(e.target.value)} />
          <Column gap='8'>
            <Text variant='label-default-s' onBackground='neutral-weak'>
              Team members (Trailhead usernames)
            </Text>
            <TagInput id='team' placeholder='Add a username and press Enter' value={team} onChange={setTeam} />
          </Column>
          <Select
            id='format'
            label='Format'
            value={format}
            onSelect={setFormat}
            options={[
              { value: 'linkedin', label: 'LinkedIn company cover — 1584 × 396' },
              { value: 'slide', label: 'Slide — 1920 × 1080' },
              { value: 'square', label: 'Square post — 1080 × 1080' },
            ]}
          />
          <Row gap='8' wrap>
            <Button arrowIcon loading={status === 'loading'} onClick={generate}>
              Generate
            </Button>
            {signedIn ? (
              <Button
                variant='secondary'
                prefixIcon='bookmark'
                onClick={() => addToast({ variant: 'success', message: 'Team roster saved to your account' })}
              >
                Save team roster
              </Button>
            ) : (
              <Button variant='tertiary' prefixIcon='bookmark' href='/v2/login?returnTo=%2Fv2%2Fgenerators%2Fcompany'>
                Sign in to save this roster
              </Button>
            )}
          </Row>
        </Column>
        <Column fillWidth gap='12'>
          <Column padding='8' radius='l' border background='surface' shadow='l'>
            <BannerPreview
              options={{
                ...defaultOptions,
                username: `${company} · ${team.length} Trailblazers`,
                displayAgentblazerRank: false,
              }}
              loading={status === 'loading'}
              border={undefined}
              radius='m'
            />
          </Column>
          {status === 'done' && (
            <Feedback
              variant='success'
              title='Company banner ready'
              description='Combined data for the whole roster.'
            />
          )}
        </Column>
      </Row>
    </Column>
  );
}

function RewindGenerator() {
  const { status, generate } = useFakeGeneration();
  const [username, setUsername] = useState('');
  const [year, setYear] = useState('2025');

  return (
    <Row maxWidth='m' gap='16' vertical='start' m={{ direction: 'column' }}>
      <Column fillWidth background='surface' border radius='l' padding='24' gap='16'>
        <Feedback
          variant='info'
          title='Rewind opens in December'
          description='You can still generate last year’s card.'
        />
        <Input
          id='rewind-username'
          label='Trailhead username'
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Select
          id='year'
          label='Year'
          value={year}
          onSelect={setYear}
          options={[
            { value: '2025', label: '2025' },
            { value: '2024', label: '2024' },
          ]}
        />
        <Row>
          <Button arrowIcon loading={status === 'loading'} onClick={generate}>
            Generate my Rewind
          </Button>
        </Row>
      </Column>
      <Column
        maxWidth={24}
        aspectRatio='1 / 1'
        radius='l'
        border
        background='accent-alpha-weak'
        shadow='l'
        center
        gap='8'
        padding='24'
      >
        <Text variant='label-default-s' onBackground='accent-medium'>
          Trailhead Rewind
        </Text>
        <Text variant='display-strong-xl' onBackground='accent-strong'>
          {year}
        </Text>
        <Text variant='body-default-s' onBackground='neutral-weak' align='center'>
          {username || 'nabondance'} · 212 badges · 4 certifications · 61,400 points
        </Text>
      </Column>
    </Row>
  );
}

// Announced generators: show what it will make and let signed-in users ask to be told.
function SoonGenerator({ generator: g }) {
  const router = useRouter();
  const { session, ready } = useMockAuth();
  const { addToast } = useToast();
  const [asked, setAsked] = useState(false);
  const signedIn = ready && session.signedIn;

  return (
    <Column maxWidth='s' background='surface' border radius='l' padding='32' gap='24' horizontal='center'>
      <Row maxWidth={24}>
        <GeneratorArt id={g.id} />
      </Row>
      <Column gap='8' horizontal='center'>
        <Text variant='body-default-m' onBackground='neutral-weak' align='center'>
          {g.description}
        </Text>
        <Text variant='label-default-s' onBackground='neutral-weak'>
          Output: {g.format}
        </Text>
      </Column>
      <Button
        prefixIcon={asked ? 'check' : 'bell'}
        variant={asked ? 'secondary' : 'primary'}
        onClick={() => {
          if (!signedIn) return router.push(`/v2/login?returnTo=${encodeURIComponent(g.href)}`);
          setAsked(true);
          addToast({ variant: 'success', message: `We will email you when ${g.name} ships` });
        }}
      >
        {asked ? 'You will be notified' : signedIn ? 'Notify me when it ships' : 'Sign in to get notified'}
      </Button>
    </Column>
  );
}

const heroCopy = {
  company: ['One banner', 'for your whole team'],
  rewind: ['Your year on Trailhead', 'wrapped'],
};

export function V2Generator({ id }) {
  const g = getGenerator(id) ?? generators[0];
  const [title, accent] = heroCopy[g.id] ?? [g.name, g.status === 'soon' ? 'coming soon' : ''];

  return (
    <V2Page>
      <Column horizontal='center' gap='40' maxWidth='l'>
        <GeneratorHero id={g.id} title={title} accent={accent}>
          <Row gap='8' vertical='center'>
            <StatusTag status={g.status} size='m' />
            <Text variant='body-default-m' onBackground='neutral-weak' align='center'>
              {g.description}
            </Text>
          </Row>
        </GeneratorHero>
        {g.id === 'company' && <CompanyGenerator />}
        {g.id === 'rewind' && <RewindGenerator />}
        {g.status === 'soon' && <SoonGenerator generator={g} />}
      </Column>
    </V2Page>
  );
}
