'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CircleCheck,
  Copy,
  Download,
  GripVertical,
  Heart,
  ImageIcon,
  Loader2,
  Save,
  Sparkles,
  Upload,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import bannerBackgrounds from '@/data/banners.json';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useMockAuth } from './mock-auth';
import { COUNTERS, PRESETS, backgroundName } from './mock-data';

const QUICK_BACKGROUNDS = bannerBackgrounds.slice(3, 11);
const TEXT_COLORS = ['#000000', '#ffffff', '#0b2b4a', '#0a7cc4', '#8a00c4'];

function SectionTrigger({ title, summary }) {
  return (
    <AccordionTrigger className='hover:no-underline'>
      <span className='flex flex-col gap-0.5'>
        <span>{title}</span>
        <span className='text-xs font-normal text-muted-foreground'>{summary}</span>
      </span>
    </AccordionTrigger>
  );
}

function SwitchRow({ id, label, hint, checked, onChange }) {
  return (
    <div className='flex items-center justify-between gap-4 py-1.5'>
      <div>
        <Label htmlFor={id}>{label}</Label>
        {hint && <p className='text-xs text-muted-foreground'>{hint}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default function BannerStudio() {
  const { user, favorites, toggleFavorite } = useMockAuth();

  const [username, setUsername] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [preset, setPreset] = useState('classic');
  const [backgroundKind, setBackgroundKind] = useState('library');
  const [background, setBackground] = useState(QUICK_BACKGROUNDS[2].src);
  const [counters, setCounters] = useState(COUNTERS);
  const [certs, setCerts] = useState({ salesforce: true, accredited: true, expired: false, retired: false });
  const [certSort, setCertSort] = useState('date');
  const [certAlign, setCertAlign] = useState('center');
  const [extras, setExtras] = useState({ rank: true, superbadges: true, agentblazer: true, stamps: false });
  const [textColor, setTextColor] = useState(TEXT_COLORS[0]);

  const refreshTimer = useRef(null);

  // ?generated=1 opens the page with a banner already made, so a demo state can be opened from a link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('generated') === '1') {
      setUsername('nabondance');
      setGenerated(true);
    }
  }, []);

  // Logged-in home state: username prefilled from the claimed Trailhead username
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
    event?.preventDefault();
    if (!username.trim()) return;
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
      toast.success('Banner ready', { description: 'Tweak the options — the preview updates live.' });
    }, 1100);
  };

  const applyPreset = (id) => {
    setPreset(id);
    touch();
  };

  const moveCounter = (index, delta) => {
    const next = [...counters];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    setCounters(next);
    touch();
  };

  const toggleCounter = (id) => {
    setCounters(counters.map((c) => (c.id === id ? { ...c, on: !c.on } : c)));
    touch();
  };

  const onFavorite = (src) => {
    if (!user) {
      toast('Sign in to save favorite backgrounds', {
        action: { label: 'Sign in', onClick: () => (window.location.href = '/mockup/login') },
      });
      return;
    }
    toggleFavorite(src);
  };

  const usernameValid = username.trim().length >= 3;
  const activePreset = PRESETS.find((p) => p.id === preset);
  const shownCounters = counters.filter((c) => c.on).length;
  const certSummary = [
    certs.salesforce && 'Salesforce',
    certs.accredited && 'Accredited Pro',
    certSort === 'date' ? 'newest first' : `by ${certSort}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const extrasSummary =
    Object.entries({ rank: 'Rank', superbadges: 'Superbadges', agentblazer: 'Agentblazer', stamps: 'Stamps' })
      .filter(([key]) => extras[key])
      .map(([, label]) => label)
      .join(' · ') || 'Nothing shown';
  const backgroundSummary =
    backgroundKind === 'library' ? `Library · ${backgroundName(background)}` : `Custom ${backgroundKind}`;

  return (
    <>
      <section className='relative overflow-hidden border-b'>
        <div className='pointer-events-none absolute inset-0 bg-linear-to-br from-primary/15 via-transparent to-brand-2/15' />
        <div className='relative mx-auto max-w-3xl px-4 py-12 text-center sm:py-16'>
          <Badge variant='secondary' className='mb-4'>
            <Sparkles /> {user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Free & open source'}
          </Badge>
          <h1 className='text-3xl font-bold tracking-tight text-balance sm:text-5xl'>
            Your Trailhead journey,{' '}
            <span className='bg-linear-to-r from-primary to-brand-2 bg-clip-text text-transparent'>
              as a LinkedIn banner
            </span>
          </h1>
          <p className='mx-auto mt-4 max-w-xl text-muted-foreground'>
            Enter your Trailhead username and get a banner with your rank, badges and certifications in seconds.
          </p>

          <form onSubmit={generate} className='mx-auto mt-8 flex max-w-lg flex-col gap-2 sm:flex-row'>
            <div className='relative flex-1'>
              <span className='pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground'>
                @
              </span>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder='trailhead-username'
                aria-label='Trailhead username'
                autoComplete='off'
                className='h-11 bg-card pr-9 pl-8 text-base'
              />
              {usernameValid && (
                <CircleCheck className='absolute top-1/2 right-3 size-4 -translate-y-1/2 text-success' />
              )}
            </div>
            <Button type='submit' size='lg' className='h-11 px-6 text-base' disabled={!usernameValid || generating}>
              {generating ? <Loader2 className='animate-spin' /> : <Sparkles />}
              {generating ? 'Generating…' : generated ? 'Regenerate' : 'Generate banner'}
            </Button>
          </form>
          <p className='mt-3 text-xs text-muted-foreground'>
            {usernameValid
              ? 'Public profile found · Ranger · 12 certifications'
              : 'Paste your profile URL or type your username — no account needed.'}
          </p>
        </div>
      </section>

      <section className='mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'>
        {/* Preview: first on mobile, sticky on desktop */}
        <div className='lg:order-2'>
          <div className='flex flex-col gap-4 lg:sticky lg:top-20'>
            <Card className='overflow-hidden'>
              <CardHeader>
                <CardTitle>Live preview</CardTitle>
                <CardDescription>1584 × 396 · LinkedIn banner format</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='relative overflow-hidden rounded-lg border bg-muted'>
                  <Image
                    src={generated ? activePreset.preview : background}
                    alt='Banner preview'
                    width={1584}
                    height={396}
                    priority
                    className={cn(
                      'h-auto w-full transition duration-300',
                      !generated && 'opacity-40 blur-[2px]',
                      (generating || refreshing) && 'opacity-50'
                    )}
                  />
                  {!generated && !generating && (
                    <div className='absolute inset-0 flex items-center justify-center text-sm font-medium'>
                      <span className='rounded-full bg-background/90 px-3 py-1 shadow-sm'>
                        Enter your username to see your banner
                      </span>
                    </div>
                  )}
                  {(generating || refreshing) && (
                    <div className='absolute inset-0 flex items-center justify-center'>
                      <span className='flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-sm shadow-sm'>
                        <Loader2 className='size-4 animate-spin' />
                        {generating ? 'Fetching Trailhead data…' : 'Updating…'}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className='flex flex-wrap gap-2'>
                <Button disabled={!generated} onClick={() => toast.success('Banner downloaded')}>
                  <Download /> Download PNG
                </Button>
                <Button variant='outline' disabled={!generated} onClick={() => toast('Copied to clipboard')}>
                  <Copy /> Copy
                </Button>
                <Link href='/mockup' className={cn(buttonVariants({ variant: 'link' }), 'ml-auto px-0')}>
                  How to set it on LinkedIn
                </Link>
              </CardFooter>
            </Card>

            {generated && (
              <Card size='sm'>
                <CardContent className='flex flex-wrap items-center gap-3'>
                  <Save className='size-5 text-primary' />
                  <div className='min-w-40 flex-1'>
                    <p className='text-sm font-medium'>{user ? 'Keep this setup' : 'Sign in to save this config'}</p>
                    <p className='text-xs text-muted-foreground'>
                      {user
                        ? 'It will be applied automatically next time.'
                        : 'Optional — generating and downloading stays free without an account.'}
                    </p>
                  </div>
                  {user ? (
                    <Button variant='secondary' size='sm' onClick={() => toast.success('Config saved to your account')}>
                      Save config
                    </Button>
                  ) : (
                    <Link href='/mockup/login' className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
                      Sign in
                    </Link>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Options */}
        <div className='flex flex-col gap-4 lg:order-1'>
          <div>
            <h2 className='text-lg font-semibold'>Customize</h2>
            <p className='text-sm text-muted-foreground'>Start from a preset, then fine-tune.</p>
          </div>

          <div className='grid grid-cols-2 gap-2'>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type='button'
                onClick={() => applyPreset(p.id)}
                aria-pressed={preset === p.id}
                className={cn(
                  'rounded-lg border bg-card p-3 text-left transition outline-none hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50',
                  preset === p.id && 'border-primary ring-1 ring-primary'
                )}
              >
                <span className='flex items-center justify-between text-sm font-medium'>
                  {p.label}
                  {preset === p.id && <Check className='size-4 text-primary' />}
                </span>
                <span className='text-xs text-muted-foreground'>{p.hint}</span>
              </button>
            ))}
          </div>

          <Card>
            <CardContent>
              <Accordion defaultValue={['background']}>
                <AccordionItem value='background'>
                  <SectionTrigger title='Background' summary={backgroundSummary} />
                  <AccordionContent>
                    <Tabs value={backgroundKind} onValueChange={setBackgroundKind}>
                      <TabsList className='w-full'>
                        <TabsTrigger value='library'>Library</TabsTrigger>
                        <TabsTrigger value='upload'>Upload</TabsTrigger>
                        <TabsTrigger value='url'>URL</TabsTrigger>
                        <TabsTrigger value='color'>Color</TabsTrigger>
                      </TabsList>
                      <TabsContent value='library' className='pt-3'>
                        <div className='grid grid-cols-2 gap-2'>
                          {QUICK_BACKGROUNDS.map((bg) => (
                            <div key={bg.src} className='group relative'>
                              <button
                                type='button'
                                onClick={() => {
                                  setBackground(bg.src);
                                  touch();
                                }}
                                aria-label={bg.alt}
                                aria-pressed={background === bg.src}
                                className={cn(
                                  'block w-full overflow-hidden rounded-md border-2 border-transparent outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                                  background === bg.src && 'border-primary'
                                )}
                              >
                                <Image src={bg.src} alt='' width={396} height={99} className='h-auto w-full' />
                              </button>
                              <button
                                type='button'
                                onClick={() => onFavorite(bg.src)}
                                aria-label='Toggle favorite'
                                className='absolute top-1 right-1 rounded-full bg-background/80 p-1 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100'
                              >
                                <Heart
                                  className={cn(
                                    'size-3.5',
                                    user && favorites.includes(bg.src) && 'fill-destructive text-destructive'
                                  )}
                                />
                              </button>
                            </div>
                          ))}
                        </div>
                        <Link
                          href='/mockup/backgrounds'
                          className={cn(buttonVariants({ variant: 'link', size: 'sm' }), 'mt-2 px-0')}
                        >
                          Browse all {bannerBackgrounds.length} backgrounds
                        </Link>
                      </TabsContent>
                      <TabsContent value='upload' className='pt-3'>
                        <div className='flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground'>
                          <Upload className='size-5' />
                          Drop an image here or click to browse
                          <span className='text-xs'>PNG, JPG or WebP · cropped to 4:1</span>
                        </div>
                      </TabsContent>
                      <TabsContent value='url' className='pt-3'>
                        <Label htmlFor='bg-url'>Image URL</Label>
                        <Input id='bg-url' placeholder='https://…' className='mt-1.5' />
                      </TabsContent>
                      <TabsContent value='color' className='pt-3'>
                        <div className='flex items-center gap-3 text-sm text-muted-foreground'>
                          <ImageIcon className='size-4' /> Solid color background
                          <input type='color' defaultValue='#5badd6' aria-label='Background color' />
                        </div>
                      </TabsContent>
                    </Tabs>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value='counters'>
                  <SectionTrigger title='Counters' summary={`${shownCounters} shown · reorder to change layout`} />
                  <AccordionContent>
                    <ul className='flex flex-col gap-1'>
                      {counters.map((counter, index) => (
                        <li
                          key={counter.id}
                          className='flex items-center gap-2 rounded-md border bg-background px-2 py-1.5'
                        >
                          <GripVertical className='size-4 cursor-grab text-muted-foreground' />
                          <span className={cn('flex-1 text-sm', !counter.on && 'text-muted-foreground')}>
                            {counter.label}
                          </span>
                          <Button
                            variant='ghost'
                            size='icon-xs'
                            aria-label={`Move ${counter.label} up`}
                            disabled={index === 0}
                            onClick={() => moveCounter(index, -1)}
                          >
                            <ArrowUp />
                          </Button>
                          <Button
                            variant='ghost'
                            size='icon-xs'
                            aria-label={`Move ${counter.label} down`}
                            disabled={index === counters.length - 1}
                            onClick={() => moveCounter(index, 1)}
                          >
                            <ArrowDown />
                          </Button>
                          <Switch
                            checked={counter.on}
                            onCheckedChange={() => toggleCounter(counter.id)}
                            aria-label={`Show ${counter.label}`}
                          />
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value='certifications'>
                  <SectionTrigger title='Certifications' summary={certSummary} />
                  <AccordionContent>
                    <SwitchRow
                      id='cert-sf'
                      label='Salesforce certifications'
                      checked={certs.salesforce}
                      onChange={(v) => {
                        setCerts({ ...certs, salesforce: v });
                        touch();
                      }}
                    />
                    <SwitchRow
                      id='cert-ap'
                      label='Accredited Professional'
                      checked={certs.accredited}
                      onChange={(v) => {
                        setCerts({ ...certs, accredited: v });
                        touch();
                      }}
                    />
                    <SwitchRow
                      id='cert-expired'
                      label='Include expired'
                      hint='Shown in grayscale'
                      checked={certs.expired}
                      onChange={(v) => {
                        setCerts({ ...certs, expired: v });
                        touch();
                      }}
                    />
                    <SwitchRow
                      id='cert-retired'
                      label='Include retired'
                      hint='Shown at 50% opacity'
                      checked={certs.retired}
                      onChange={(v) => {
                        setCerts({ ...certs, retired: v });
                        touch();
                      }}
                    />
                    <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
                      <Label>Sort by</Label>
                      <ToggleGroup
                        variant='outline'
                        size='sm'
                        value={[certSort]}
                        onValueChange={(v) => {
                          if (v.length) setCertSort(v[0]);
                          touch();
                        }}
                      >
                        <ToggleGroupItem value='date'>Date</ToggleGroupItem>
                        <ToggleGroupItem value='category'>Category</ToggleGroupItem>
                        <ToggleGroupItem value='difficulty'>Difficulty</ToggleGroupItem>
                      </ToggleGroup>
                    </div>
                    <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
                      <Label>Alignment</Label>
                      <ToggleGroup
                        variant='outline'
                        size='sm'
                        value={[certAlign]}
                        onValueChange={(v) => {
                          if (v.length) setCertAlign(v[0]);
                          touch();
                        }}
                      >
                        <ToggleGroupItem value='left'>Left</ToggleGroupItem>
                        <ToggleGroupItem value='center'>Center</ToggleGroupItem>
                        <ToggleGroupItem value='right'>Right</ToggleGroupItem>
                      </ToggleGroup>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value='extras'>
                  <SectionTrigger title='Ranks & superbadges' summary={extrasSummary} />
                  <AccordionContent>
                    {[
                      ['rank', 'Rank logo'],
                      ['superbadges', 'Superbadges'],
                      ['agentblazer', 'Agentblazer rank'],
                      ['stamps', 'Stamps'],
                    ].map(([key, label]) => (
                      <SwitchRow
                        key={key}
                        id={`extra-${key}`}
                        label={label}
                        checked={extras[key]}
                        onChange={(v) => {
                          setExtras({ ...extras, [key]: v });
                          touch();
                        }}
                      />
                    ))}
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value='colors'>
                  <SectionTrigger title='Text & colors' summary={`Text ${textColor}`} />
                  <AccordionContent>
                    <Label>Text color</Label>
                    <div className='mt-2 flex gap-2'>
                      {TEXT_COLORS.map((color) => (
                        <button
                          key={color}
                          type='button'
                          aria-label={`Text color ${color}`}
                          aria-pressed={textColor === color}
                          onClick={() => {
                            setTextColor(color);
                            touch();
                          }}
                          style={{ backgroundColor: color }}
                          className={cn(
                            'size-7 rounded-full border outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                            textColor === color && 'ring-2 ring-primary ring-offset-2 ring-offset-card'
                          )}
                        />
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Sticky action bar on mobile, where the hero button scrolls out of view */}
      <div className='sticky bottom-0 z-30 border-t bg-background/90 p-3 backdrop-blur-md lg:hidden'>
        <Button className='h-11 w-full text-base' disabled={!usernameValid || generating} onClick={generate}>
          {generating ? <Loader2 className='animate-spin' /> : <Sparkles />}
          {generated ? 'Regenerate banner' : 'Generate banner'}
        </Button>
      </div>
    </>
  );
}
