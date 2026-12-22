'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  CircleAlert,
  FileSpreadsheet,
  Lock,
  Plus,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import Shell, { DraftPanel } from '../home-draft/Shell';
import CountLine from '../home-draft/CountLine';
import Customize, { Row, Seg } from '../home-draft/Customize';
import { SaveButtons, USERNAME_FIELD, useScrollOnPhone, ZoomOnPhone } from '../home-draft/Phone';
import companyExample from '../home-draft/company-example.png';

const TEAM = [
  ['nabondance', 'ok'],
  ['anna', 'ok'],
  ['gauravkheterpal', 'ok'],
  ['emilieng', 'ok'],
  ['stevemo', 'private'],
  ['mrousseaux', 'ok'],
  ['nvuillamy', 'ok'],
  ['babup', 'checking'],
  ['jdoe-typo', 'invalid'],
];

const LONG_TEAM = [...TEAM, ...Array.from({ length: 31 }, (_, i) => [`teammate-${i + 10}`, 'ok'])];
const FOLD_AT = 8;

const CHIP = {
  ok: ['border-border bg-card', <Check key='i' className='size-3.5 text-success' />],
  private: ['border-warning/60 bg-warning/10', <Lock key='i' className='size-3.5 text-warning' />],
  invalid: ['border-destructive/60 bg-destructive/10', <CircleAlert key='i' className='size-3.5 text-destructive' />],
  checking: [
    'border-border bg-card',
    <span key='i' className='size-3 animate-spin rounded-full border-2 border-primary border-t-transparent' />,
  ],
};

// fold: on phones a long team shows its first members and the ones with a problem
function TeamChips({ team, fold }) {
  const [all, setAll] = useState(false);
  const folded = (st, i) => fold && !all && i >= FOLD_AT && st === 'ok';
  const hidden = team.filter(([, st], i) => folded(st, i)).length;
  return (
    <div className='rounded-lg border bg-card p-2 text-left focus-within:border-ring'>
      <div className='flex flex-wrap gap-1.5'>
        {team.map(([u, st], i) => (
          <span
            key={u}
            className={`flex items-center gap-1.5 rounded-md border py-1 pr-1 pl-2 text-sm max-sm:h-10 max-sm:gap-1.5 max-sm:py-0 max-sm:pr-0 max-sm:pl-2.5 ${CHIP[st][0]} ${folded(st, i) ? 'max-sm:hidden' : ''}`}
            title={st}
          >
            {CHIP[st][1]}
            {u}
            <button
              type='button'
              aria-label={`Remove ${u}`}
              className='relative flex items-center justify-center rounded p-0.5 text-muted-foreground after:absolute after:-inset-y-[3px] after:inset-x-0 hover:text-foreground max-sm:h-full max-sm:w-10'
            >
              <X className='size-3 max-sm:size-3.5' />
            </button>
          </span>
        ))}
        {hidden > 0 && (
          <button
            type='button'
            onClick={() => setAll(true)}
            className='h-10 rounded-md px-2.5 text-sm font-medium underline decoration-primary underline-offset-4 sm:hidden'
          >
            Show {hidden} more
          </button>
        )}
        <input
          className='min-w-48 max-sm:h-10 flex-1 bg-transparent px-1 py-1 text-base outline-none placeholder:text-muted-foreground'
          placeholder={team.length ? 'Add a teammate…' : 'Type or paste Trailhead usernames'}
          {...USERNAME_FIELD}
        />
      </div>
    </div>
  );
}

function TeamTextarea({ filled }) {
  return (
    <textarea
      rows={5}
      defaultValue={filled ? TEAM.map(([u]) => u).join('\n') : ''}
      placeholder='Trailhead usernames, one per line (commas and spaces work too)'
      className='w-full rounded-lg border bg-card p-3 text-left text-base outline-none placeholder:text-muted-foreground focus:border-ring'
    />
  );
}

function TeamRows({ filled }) {
  const team = filled ? TEAM.slice(0, 4) : [['', 'empty']];
  return (
    <div className='space-y-2 text-left'>
      {team.map(([u, st], i) => (
        <div key={i} className='flex items-center gap-2'>
          <span className='w-6 text-right text-xs text-muted-foreground tabular-nums'>{i + 1}</span>
          <Input defaultValue={u} placeholder='Trailhead username' className='h-10 flex-1 bg-card' />
          {CHIP[st]?.[1]}
        </div>
      ))}
      <button
        type='button'
        className='ml-8 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'
      >
        <Plus className='size-4' /> Add a teammate
      </button>
    </div>
  );
}

function Progress() {
  return (
    <section className='mt-10'>
      <div className='relative overflow-hidden rounded-md border'>
        <Skeleton className='aspect-[4/1] w-full rounded-none' />
        <div className='absolute inset-0 flex flex-col items-center justify-center gap-3 px-8'>
          <p className='flex items-center gap-2 text-sm text-muted-foreground'>
            <span className='size-3.5 animate-spin rounded-full border-2 border-primary border-t-transparent' />
            Fetching your teammates… 5 of 8
          </p>
          <div className='h-1.5 w-64 max-w-full overflow-hidden rounded-full bg-background'>
            <div className='h-full w-[62%] rounded-full bg-primary transition-all' />
          </div>
        </div>
      </div>
    </section>
  );
}

function Result({ partial }) {
  const [open, setOpen] = useState(false);
  return (
    <section className='mt-10'>
      <ZoomOnPhone src={companyExample} title='Your team banner'>
        <Image src={companyExample} alt='Team banner' className='w-full rounded-md border' />
      </ZoomOnPhone>
      <SaveButtons src={companyExample.src} fileName='company-banner.png'>
        <Button variant='outline' size='lg' className='h-11'>
          <FileSpreadsheet /> Team data (CSV)
        </Button>
      </SaveButtons>
      {partial && (
        <div className='mt-6 rounded-lg border border-warning/40 bg-warning/5 text-left text-sm'>
          <button type='button' onClick={() => setOpen(!open)} className='flex w-full items-center gap-2 p-3 text-left'>
            <AlertTriangle className='size-4 shrink-0 text-warning' />
            <span className='flex-1 font-medium'>2 teammates are not on the banner</span>
            <ChevronDown className={`size-4 text-muted-foreground transition ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <ul className='space-y-1.5 border-t border-warning/20 px-3 pt-2 pb-3 text-muted-foreground'>
              <li>
                <span className='font-medium text-foreground'>stevemo</span>: profile is private.{' '}
                <a
                  href='/howto-draft#make-profile-public'
                  className='font-medium text-foreground underline decoration-primary underline-offset-4'
                >
                  How to make it public
                </a>
              </li>
              <li>
                <span className='font-medium text-foreground'>jdoe-typo</span>: username not found, check the spelling
              </li>
            </ul>
          )}
        </div>
      )}
      <p className='mt-6 text-sm text-muted-foreground'>
        <a href='/login-draft' className='text-foreground underline decoration-primary underline-offset-4'>
          Sign in
        </a>{' '}
        to keep this setup for next time.
      </p>
    </section>
  );
}

function LogoTab() {
  const [kind, setKind] = useState('upload');
  return (
    <div className='space-y-4'>
      <Seg
        value={kind}
        onChange={setKind}
        options={[
          { value: 'none', label: 'No logo' },
          { value: 'upload', label: 'Upload' },
          { value: 'url', label: 'URL' },
        ]}
      />
      {kind === 'upload' && (
        <label className='flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm text-muted-foreground hover:border-primary'>
          <Upload className='size-5' />
          <span>
            <span className='text-foreground underline decoration-primary underline-offset-4'>
              Choose your company logo
            </span>{' '}
            or drop it here
          </span>
          <span className='text-xs'>PNG or SVG with a transparent background works best</span>
          <input type='file' accept='image/*' className='sr-only' />
        </label>
      )}
      {kind === 'url' && <Input placeholder='https://example.com/logo.png' className='bg-card' />}
    </div>
  );
}

function ExportTab() {
  return (
    <div className='space-y-1'>
      <Row
        label='Also export team data (CSV)'
        info='A zip with up to 3 spreadsheets: a skills matrix per teammate (with totals and coverage), certifications per product, and upcoming certification maintenance'
      >
        <Switch />
      </Row>
    </div>
  );
}

const EXTRA = [
  { id: 'logo', title: 'Company logo', Body: LogoTab, after: 'background', summary: () => 'Uploaded logo' },
  { id: 'export', title: 'Export', Body: ExportTab, after: 'certifications', summary: () => 'Banner only' },
];

export default function CompanyDraft({ brandFont, stars }) {
  const [input, setInput] = useState('chips');
  const [st, setSt] = useState('filled');
  const [customize, setCustomize] = useState(false);
  const filled = st !== 'empty';
  const Team = { chips: TeamChips, textarea: TeamTextarea, rows: TeamRows }[input];
  const resultRef = useScrollOnPhone(st === 'loading');
  const generate = () => {
    setCustomize(false);
    setSt('loading');
    setTimeout(() => setSt('partial'), 3500);
  };
  const [fold, setFold] = useState('a');
  const team = { empty: [], long: LONG_TEAM }[st] ?? TEAM;
  const count = (kind) => team.filter(([, s]) => s === kind).length;

  return (
    <Shell
      brandFont={brandFont}
      stars={stars}
      content={768}
      panel={
        <DraftPanel
          rows={[
            ['1. Long team', fold, setFold, ['a', 'b']],
            ['Team input', input, setInput, ['chips', 'textarea', 'rows']],
            ['State', st, setSt, ['empty', 'filled', 'long', 'loading', 'result', 'partial']],
          ]}
        />
      }
    >
      <main className='mx-auto w-full max-w-3xl px-4 pt-20 text-center'>
        <h1 className={`${brandFont} text-4xl text-balance sm:text-5xl`}>Your team&apos;s banner</h1>
        <p className='mt-3 text-lg text-muted-foreground'>
          All your teammates&apos; certifications, superbadges and Agentblazer levels in one LinkedIn banner.
        </p>
        <CountLine
          value={1284}
          words='company banners generated, and counting'
          brandFont={brandFont}
          className='mt-6 justify-center'
        />
        <div className='mx-auto mt-3 max-w-xl space-y-3'>
          <Team key={st} filled={filled} team={team} fold={fold === 'a'} />
          {filled && input === 'chips' && (
            <p className='flex flex-wrap justify-center gap-x-3 text-xs text-muted-foreground'>
              <span>{team.length} teammates</span>
              {[
                ['ok', 'found'],
                ['private', 'private'],
                ['invalid', 'not found'],
              ].map(([kind, label]) => (
                <span key={kind} className='flex items-center gap-1 text-foreground'>
                  {CHIP[kind][1]} {count(kind)} {label}
                </span>
              ))}
            </p>
          )}
          <Button
            size='lg'
            disabled={st === 'loading'}
            onClick={generate}
            className='h-11 w-full text-base font-semibold sm:w-auto sm:px-8'
          >
            {st === 'loading' ? 'Generating…' : 'Generate team banner'}
          </Button>
        </div>
        <button
          type='button'
          onClick={() => setCustomize(!customize)}
          className='mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground max-sm:mt-1 max-sm:min-h-11'
        >
          <SlidersHorizontal className='size-4' /> Customize your banner{' '}
          <ChevronDown className={`size-4 transition ${customize ? 'rotate-180' : ''}`} />
        </button>
        {customize && (
          <Customize
            variant='c'
            extra={EXTRA}
            action={
              <Button size='lg' onClick={generate} className='h-11 px-5 text-base font-semibold sm:hidden'>
                Generate banner
              </Button>
            }
          />
        )}
        <div ref={resultRef} className='scroll-mt-20'>
          {st === 'loading' && <Progress />}
          {(st === 'result' || st === 'partial') && <Result partial={st === 'partial'} />}
        </div>
      </main>
    </Shell>
  );
}
