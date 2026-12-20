'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp } from 'lucide-react';

import { cn } from '@/lib/utils';
import bannerBackgrounds from '@/data/banners.json';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useMockAuth } from '../mock-auth';
import { COUNTERS, PRESETS, backgroundName } from '../mock-data';
import Sponsors from '@/components/Sponsors';

const LIBRARY = bannerBackgrounds.slice(0, 12);

function CheckRow({ id, label, hint, checked, onChange }) {
  return (
    <div className='flex items-start gap-3 py-2'>
      <Checkbox id={id} checked={checked} onCheckedChange={onChange} className='mt-0.5' />
      <div>
        <Label htmlFor={id} className='text-base font-normal'>
          {label}
        </Label>
        {hint && <p className='text-sm text-muted-foreground'>{hint}</p>}
      </div>
    </div>
  );
}

export default function BannerStudioV2() {
  const { user } = useMockAuth();

  const [username, setUsername] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showPhoto, setShowPhoto] = useState(true);

  const [section, setSection] = useState('layout');
  const [preset, setPreset] = useState('classic');
  const [background, setBackground] = useState(LIBRARY[5].src);
  const [counters, setCounters] = useState(COUNTERS);
  const [certs, setCerts] = useState({ salesforce: true, accredited: true, expired: false, retired: false });
  const [certSort, setCertSort] = useState('date');
  const [extras, setExtras] = useState({ rank: true, superbadges: true, agentblazer: true, stamps: false });

  const refreshTimer = useRef(null);

  // ?generated=1 opens the page with a banner already made, so a demo state can be opened from a link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('generated') === '1') {
      setUsername('nabondance');
      setGenerated(true);
    }
    if (params.get('section')) setSection(params.get('section'));
  }, []);

  useEffect(() => {
    if (user) setUsername((current) => current || user.trailheadUsername);
  }, [user]);

  // Fakes the live preview: any option change briefly re-renders the banner
  const touch = () => {
    if (!generated) return;
    setRefreshing(true);
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => setRefreshing(false), 450);
  };

  const generate = (event) => {
    event.preventDefault();
    if (username.trim().length < 3) return;
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 1100);
  };

  const moveCounter = (index, delta) => {
    const next = [...counters];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    setCounters(next);
    touch();
  };

  const usernameValid = username.trim().length >= 3;
  const activePreset = PRESETS.find((p) => p.id === preset);
  const shownCounters = counters.filter((c) => c.on);

  const sections = [
    { id: 'layout', label: 'Layout', summary: activePreset.label },
    { id: 'background', label: 'Background', summary: backgroundName(background) },
    { id: 'counters', label: 'Counters', summary: `${shownCounters.length} of ${counters.length} shown` },
    {
      id: 'certifications',
      label: 'Certifications',
      summary: certSort === 'date' ? 'Newest first' : `Sorted by ${certSort}`,
    },
    {
      id: 'extras',
      label: 'Rank and superbadges',
      summary: `${Object.values(extras).filter(Boolean).length} of 4 shown`,
    },
  ];

  return (
    <div className='mx-auto max-w-6xl px-6'>
      <section className='py-12 lg:py-16'>
        <div>
          <h1 className='max-w-[16ch] font-heading text-[2.375rem] leading-[1.05] font-bold sm:text-[3.125rem]'>
            Put your Trailhead rank on your LinkedIn profile
          </h1>
          <p className='mt-4 max-w-[58ch] text-[1.0625rem] leading-relaxed text-muted-foreground'>
            Type your Trailhead username. You get a 1584 × 396 banner showing your rank, badge counts, certifications
            and superbadges, ready to upload to LinkedIn.
          </p>

          <form onSubmit={generate} className='mt-8 max-w-xl'>
            <Label htmlFor='username' className='text-base'>
              Trailhead username
            </Label>
            <div className='mt-2 flex flex-col gap-2 sm:flex-row'>
              <Input
                id='username'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder='e.g. nabondance, or paste your profile link'
                autoComplete='off'
                className='h-12 flex-1 bg-card text-base'
              />
              <Button type='submit' className='h-12 px-6 text-base' disabled={!usernameValid || generating}>
                {generating ? 'Fetching your data…' : generated ? 'Refresh my banner' : 'Make my banner'}
              </Button>
            </div>
            <p className='mt-2 text-sm text-muted-foreground'>
              {usernameValid
                ? 'Profile found: Ranger, 12 certifications. Your profile must be public.'
                : user
                  ? `Signed in as ${user.name}.`
                  : 'No account needed. Your Trailhead profile must be public.'}
            </p>
          </form>
        </div>
      </section>

      {/* Preview, in LinkedIn context */}
      <section className='border-t pt-8'>
        <div className='flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2'>
          <h2 className='font-heading text-[1.75rem] font-semibold'>
            {generated ? `Banner for ${username.trim()}` : 'Your banner'}
          </h2>
          <div className='flex items-center gap-2'>
            <Checkbox id='photo' checked={showPhoto} onCheckedChange={setShowPhoto} />
            <Label htmlFor='photo' className='font-normal'>
              Show where LinkedIn puts your profile photo
            </Label>
          </div>
        </div>

        <div className={cn('relative mt-4', showPhoto && 'mb-[7%]')}>
          <Image
            src={generated ? activePreset.preview : background}
            alt='Banner preview'
            width={1584}
            height={396}
            priority
            className={cn(
              'h-auto w-full rounded-md border transition-opacity',
              (generating || refreshing) && 'opacity-50'
            )}
          />
          {showPhoto && (
            <div
              aria-hidden='true'
              className='absolute bottom-[-20%] left-[3%] flex aspect-square w-[14%] items-center justify-center rounded-full border-4 border-background bg-muted text-sm text-muted-foreground'
            >
              <span className='hidden sm:inline'>Photo</span>
            </div>
          )}
        </div>

        <div className='mt-6 flex flex-wrap items-center gap-x-4 gap-y-3'>
          <Button disabled={!generated} onClick={() => toast('banner-nabondance.png saved to Downloads')}>
            Download PNG
          </Button>
          <Button variant='outline' disabled={!generated} onClick={() => toast('Image copied')}>
            Copy image
          </Button>
          <span className='text-sm text-muted-foreground'>
            {generated
              ? 'PNG, 1584 × 396 px. Changes below update the preview.'
              : 'Background only for now. Enter a username above to add your data.'}
          </span>
          {generated &&
            (user ? (
              <button
                type='button'
                className='ml-auto text-sm underline underline-offset-4'
                onClick={() => toast('Setup saved to your account')}
              >
                Save this setup to my account
              </button>
            ) : (
              <Link href='/mockup-v2/login' className='ml-auto text-sm underline underline-offset-4'>
                Sign in to save this setup
              </Link>
            ))}
        </div>
      </section>

      {/* Options: section list on the left, one panel at a time on the right */}
      <section className='mt-12 grid gap-x-12 gap-y-6 border-t pt-8 md:grid-cols-12'>
        <nav aria-label='Banner options' className='md:col-span-4 lg:col-span-3'>
          <h2 className='font-heading text-[1.75rem] font-semibold'>Options</h2>
          <ul className='mt-4 flex gap-2 overflow-x-auto md:flex-col md:gap-0'>
            {sections.map((item) => (
              <li key={item.id} className='shrink-0'>
                <button
                  type='button'
                  onClick={() => setSection(item.id)}
                  aria-current={section === item.id}
                  className={cn(
                    'w-full border-l-[3px] border-transparent px-4 py-2.5 text-left outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50',
                    section === item.id && 'border-signal bg-secondary'
                  )}
                >
                  <span className={cn('block', section === item.id && 'font-semibold')}>{item.label}</span>
                  <span className='block text-sm text-muted-foreground'>{item.summary}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className='md:col-span-8 lg:col-span-9'>
          {section === 'layout' && (
            <fieldset>
              <legend className='font-heading text-[1.3125rem] font-semibold'>Layout</legend>
              <p className='mt-1 text-muted-foreground'>A starting point. You can still change every option after.</p>
              <div className='mt-4 grid gap-4 sm:grid-cols-2'>
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type='button'
                    aria-pressed={preset === p.id}
                    onClick={() => {
                      setPreset(p.id);
                      touch();
                    }}
                    className='group text-left outline-none'
                  >
                    <Image
                      src={p.preview}
                      alt=''
                      width={792}
                      height={198}
                      className={cn(
                        'h-auto w-full rounded-md border group-focus-visible:ring-3 group-focus-visible:ring-ring/50',
                        preset === p.id && 'outline-3 outline-offset-2 outline-signal'
                      )}
                    />
                    <span className='mt-2 block font-medium'>
                      {p.label}
                      {preset === p.id && <span className='font-normal text-muted-foreground'> (selected)</span>}
                    </span>
                    <span className='block text-sm text-muted-foreground'>{p.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {section === 'background' && (
            <fieldset>
              <legend className='font-heading text-[1.3125rem] font-semibold'>Background</legend>
              <p className='mt-1 text-muted-foreground'>
                Pick one from the library, or{' '}
                <a href='#' className='underline underline-offset-4'>
                  upload your own image
                </a>
                ,{' '}
                <a href='#' className='underline underline-offset-4'>
                  use an image link
                </a>{' '}
                or{' '}
                <a href='#' className='underline underline-offset-4'>
                  a plain colour
                </a>
                .
              </p>
              <div className='mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3'>
                {LIBRARY.map((bg) => (
                  <button
                    key={bg.src}
                    type='button'
                    aria-pressed={background === bg.src}
                    aria-label={bg.alt}
                    onClick={() => {
                      setBackground(bg.src);
                      touch();
                    }}
                    className='rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
                  >
                    <Image
                      src={bg.src}
                      alt=''
                      width={528}
                      height={132}
                      className={cn(
                        'aspect-4/1 w-full rounded-md border bg-muted object-cover',
                        background === bg.src && 'outline-3 outline-offset-2 outline-signal'
                      )}
                    />
                  </button>
                ))}
              </div>
              <p className='mt-4 text-sm'>
                <a href='#' className='underline underline-offset-4'>
                  See all {bannerBackgrounds.length} backgrounds
                </a>
              </p>
            </fieldset>
          )}

          {section === 'counters' && (
            <fieldset className='max-w-xl'>
              <legend className='font-heading text-[1.3125rem] font-semibold'>Counters</legend>
              <p className='mt-1 text-muted-foreground'>
                Ticked counters appear on the banner, in this order from top to bottom.
              </p>
              <ol className='mt-4 divide-y border-y'>
                {counters.map((counter, index) => (
                  <li key={counter.id} className='flex items-center gap-3 py-2'>
                    <Checkbox
                      id={`counter-${counter.id}`}
                      checked={counter.on}
                      onCheckedChange={() => {
                        setCounters(counters.map((c) => (c.id === counter.id ? { ...c, on: !c.on } : c)));
                        touch();
                      }}
                    />
                    <Label htmlFor={`counter-${counter.id}`} className='flex-1 text-base font-normal'>
                      {counter.label}
                    </Label>
                    <Button
                      variant='ghost'
                      size='icon-sm'
                      aria-label={`Move ${counter.label} up`}
                      disabled={index === 0}
                      onClick={() => moveCounter(index, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant='ghost'
                      size='icon-sm'
                      aria-label={`Move ${counter.label} down`}
                      disabled={index === counters.length - 1}
                      onClick={() => moveCounter(index, 1)}
                    >
                      <ArrowDown />
                    </Button>
                  </li>
                ))}
              </ol>
            </fieldset>
          )}

          {section === 'certifications' && (
            <fieldset className='max-w-xl'>
              <legend className='font-heading text-[1.3125rem] font-semibold'>Certifications</legend>
              <div className='mt-3'>
                <CheckRow
                  id='c-sf'
                  label='Salesforce certifications'
                  checked={certs.salesforce}
                  onChange={(v) => {
                    setCerts({ ...certs, salesforce: v });
                    touch();
                  }}
                />
                <CheckRow
                  id='c-ap'
                  label='Accredited Professional certifications'
                  checked={certs.accredited}
                  onChange={(v) => {
                    setCerts({ ...certs, accredited: v });
                    touch();
                  }}
                />
                <CheckRow
                  id='c-exp'
                  label='Include expired certifications'
                  hint='They are drawn in grey.'
                  checked={certs.expired}
                  onChange={(v) => {
                    setCerts({ ...certs, expired: v });
                    touch();
                  }}
                />
                <CheckRow
                  id='c-ret'
                  label='Include retired certifications'
                  hint='They are drawn half transparent.'
                  checked={certs.retired}
                  onChange={(v) => {
                    setCerts({ ...certs, retired: v });
                    touch();
                  }}
                />
              </div>
              <div className='mt-4'>
                <Label className='text-base'>Order</Label>
                <ToggleGroup
                  variant='outline'
                  className='mt-2'
                  value={[certSort]}
                  onValueChange={(v) => {
                    if (v.length) setCertSort(v[0]);
                    touch();
                  }}
                >
                  <ToggleGroupItem value='date'>Newest first</ToggleGroupItem>
                  <ToggleGroupItem value='category'>By category</ToggleGroupItem>
                  <ToggleGroupItem value='difficulty'>By difficulty</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </fieldset>
          )}

          {section === 'extras' && (
            <fieldset className='max-w-xl'>
              <legend className='font-heading text-[1.3125rem] font-semibold'>Rank and superbadges</legend>
              <div className='mt-3'>
                {[
                  ['rank', 'Rank logo', 'Top left corner.'],
                  ['superbadges', 'Superbadges', null],
                  ['agentblazer', 'Agentblazer rank', null],
                  ['stamps', 'Event stamps', 'Dreamforce, TrailblazerDX and community events.'],
                ].map(([key, label, hint]) => (
                  <CheckRow
                    key={key}
                    id={`x-${key}`}
                    label={label}
                    hint={hint}
                    checked={extras[key]}
                    onChange={(v) => {
                      setExtras({ ...extras, [key]: v });
                      touch();
                    }}
                  />
                ))}
              </div>
            </fieldset>
          )}
        </div>
      </section>

      <section className='mt-12 border-t pt-8'>
        <Sponsors />
      </section>
    </div>
  );
}
