'use client';

import { useRef, useState } from 'react';
import { Check, CircleAlert, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BANNER_SIZES } from '@/banner/bannerSizes';
import { DEFAULT_PROCEDURAL_STYLE } from '@/banner/procedural/styles';
import { LinkedInAppSteps, LinkedInComputerSteps } from '@/components/app/LinkedInSteps';
import banners from '@/data/banners.json';
import COUNTERS from '@/data/counters.json';
import STAMP_CATEGORIES from '@/data/stampCategories.json';
import { NO_CROP, optionsForApi } from '@/utils/backgroundUtils';
import { validateImageUrl } from '@/utils/imageValidation';
import {
  extractUsernameFromUrl,
  pastedProfileText,
  validateUsernameFormat,
  validateUsernameWithApi,
} from '@/utils/usernameValidation';
import BackgroundTab from './BackgroundTab';
import BannerResult from './BannerResult';
import CountLine from './CountLine';
import Customize from './Customize';
import { ItemPicker, LINK, NumberField, Row, SwitchRow } from './controls';
import {
  BannerPlaceholder,
  BusyLabel,
  Disclosure,
  GenerationError,
  IssueLink,
  Notice,
  TimedLines,
  useScrollOnPhone,
} from './feedback';
import { AgentblazerMode, CertificationsTab, SuperbadgesTab } from './tabs';
import useLivePreview from './useLivePreview';
import useOptions from './useOptions';

const SIZE = BANNER_SIZES.standard;
// Counters without allowedIn are standard-only (stamp variants); company-only ones are excluded
const STANDARD_COUNTERS = COUNTERS.filter((c) => !c.allowedIn || c.allowedIn.includes('standard'));
const MAX_COUNTERS = 5;

const DEFAULTS = {
  backgroundKind: 'library',
  backgroundLibraryUrl: banners[5].src,
  backgroundImageUrl: '',
  customBackgroundImageUrl: '',
  backgroundColor: '#5badd6',
  proceduralStyle: DEFAULT_PROCEDURAL_STYLE,
  crop: NO_CROP,
  selectedCounters: STANDARD_COUNTERS.filter((c) => c.defaultSelected),
  textColor: '#000000',
  badgeLabelColor: '#555555',
  badgeMessageColor: '#1F80C0',
  displayRankLogo: true,
  displayAgentblazerRank: true,
  agentblazerRankDisplay: 'current',
  displaySfdxHardisBadge: true,
  displaySuperbadges: true,
  displayLastXSuperbadges: false,
  lastXSuperbadges: '',
  superbadgeAlignment: 'left',
  displayStamps: false,
  selectedStampCategories: STAMP_CATEGORIES.filter((c) => c.defaultSelected),
  maxStampsToDisplay: '',
  displaySalesforceCertifications: true,
  displayAccreditedProfessionalCertifications: true,
  includeExpiredCertifications: false,
  includeRetiredCertifications: false,
  displayLastXCertifications: false,
  lastXCertifications: '',
  certificationSort: 'date',
  certificationSortOrder: 'descendant',
  certificationAlignment: 'center',
};

const SORTS = [
  { value: 'date', label: 'Date' },
  { value: 'category', label: 'Category' },
  { value: 'product', label: 'Product' },
  { value: 'difficulty', label: 'Difficulty' },
];

const TABS = [
  {
    id: 'background',
    title: 'Background',
    Body: (props) => (
      <BackgroundTab
        {...props}
        size={SIZE}
        owner='Generated from your username and Trailhead data: the same profile always gets the same background.'
      />
    ),
  },
  {
    id: 'counters',
    title: 'Counters',
    Body: ({ options, set }) => (
      <ItemPicker
        selected={options.selectedCounters}
        onChange={(v) => set({ selectedCounters: v })}
        config={STANDARD_COUNTERS}
        max={MAX_COUNTERS}
        plural='counters'
      />
    ),
  },
  {
    id: 'rank',
    title: 'Rank',
    Body: ({ options, set }) => (
      <div className='space-y-1'>
        <SwitchRow label='Rank logo' checked={options.displayRankLogo} onChange={(v) => set({ displayRankLogo: v })} />
        <SwitchRow
          label='Agentblazer rank'
          info='Agentblazer is the AI-focused ranking system on Trailhead'
          checked={options.displayAgentblazerRank}
          onChange={(v) => set({ displayAgentblazerRank: v })}
        />
        {options.displayAgentblazerRank && (
          <AgentblazerMode
            options={options}
            set={set}
            info='Current: your active rank for this year. All-time high: your highest level across all years'
          />
        )}
        <SwitchRow
          label='sfdx-hardis training badge'
          info='Shows your highest verified training badge for sfdx-hardis by Cloudity'
          checked={options.displaySfdxHardisBadge}
          onChange={(v) => set({ displaySfdxHardisBadge: v })}
        />
      </div>
    ),
  },
  { id: 'superbadges', title: 'Superbadges', Body: SuperbadgesTab },
  {
    id: 'stamps',
    title: 'Stamps',
    Body: ({ options, set }) => (
      <div className='space-y-3'>
        <SwitchRow
          label='Show stamps'
          info='Agentforce FDE Ready (highest level), Implementation Ready (one per product) and event stamps'
          checked={options.displayStamps}
          onChange={(v) => set({ displayStamps: v })}
        />
        {options.displayStamps && (
          <div className='space-y-3 border-l-2 pl-4'>
            <ItemPicker
              selected={options.selectedStampCategories}
              onChange={(v) => set({ selectedStampCategories: v })}
              config={STAMP_CATEGORIES}
              max={STAMP_CATEGORIES.length}
              plural='categories'
            />
            <Row
              label='Maximum stamps'
              info='Stamps are kept in category order and cut at this number; the rest shows as a +X stamp'
            >
              <NumberField
                label='Maximum number of stamps'
                value={options.maxStampsToDisplay}
                onChange={(v) => set({ maxStampsToDisplay: v })}
                placeholder='No limit'
              />
            </Row>
          </div>
        )}
      </div>
    ),
  },
  {
    id: 'certifications',
    title: 'Certifications',
    Body: ({ options, set }) => (
      <CertificationsTab
        options={options}
        set={set}
        sorts={SORTS}
        expiredInfo='Expired certifications appear in grayscale'
      >
        <SwitchRow
          label='Include retired'
          info='Retired certifications show their retired ribbon'
          checked={options.includeRetiredCertifications}
          onChange={(v) => set({ includeRetiredCertifications: v })}
        />
      </CertificationsTab>
    ),
  },
];

const FIELD = {
  ok: ['border-success', <Check key='ok' className='text-success' />],
  private: ['border-warning focus-visible:border-warning', <Lock key='private' className='text-warning' />],
  invalid: ['border-destructive', <CircleAlert key='invalid' className='text-destructive' />],
};

const standardRequest = async (username, options) => ({
  username,
  ...(await optionsForApi(options, SIZE)),
  stampCategories: options.selectedStampCategories.map((c) => c.id),
  maxStampsToDisplay: options.maxStampsToDisplay ? parseInt(options.maxStampsToDisplay) : undefined,
});

const LOADING_LINES = ['Reading your Trailhead profile…', 'Drawing your banner…'];

const checkMessage = ({ state, message, unavailable }, username) => {
  if (state === 'private') {
    return (
      <>
        This Trailhead profile is private, so its data can&apos;t be read.{' '}
        <a href='/how-to#make-profile-public' className={LINK}>
          Make it public
        </a>
      </>
    );
  }
  // The API answers "Internal server error" when Trailhead times out
  if (message === 'Internal server error') {
    return "Trailhead isn't answering right now. Please try again in a few minutes.";
  }
  return unavailable || !message.startsWith('Trailhead profile does not exist')
    ? message
    : `No Trailhead profile found for "${username}". Check the spelling, or paste your profile URL.`;
};

async function requestBanner(options) {
  const response = await fetch('/api/banner/standard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });
  // A platform error (timeout, body too large) is not JSON
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.imageUrl) {
    // `message` holds the readable sentence when the API sends both (see handleBannerError)
    throw new Error(
      data.message ||
        data.error ||
        `The server could not generate the banner (HTTP ${response.status}). Please try again.`
    );
  }
  return data;
}

export default function BannerGenerator({ count }) {
  const [username, setUsername] = useState('');
  const [check, setCheck] = useState(null);
  const [options, set] = useOptions(DEFAULTS);
  const [customizing, setCustomizing] = useState(false);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'checking' | 'drawing'
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null);
  const [generated, setGenerated] = useState(0);
  const field = useRef(null);
  const latest = useRef('');
  const outcome = useRef(null);
  useScrollOnPhone(outcome, phase === 'drawing');
  const preview = useLivePreview({
    drawn: phase === 'idle' ? result : null,
    options,
    toRequest: standardRequest,
    size: SIZE,
  });

  const updateUsername = (input) => {
    const cleaned = extractUsernameFromUrl(input.toLowerCase());
    latest.current = cleaned;
    setUsername(cleaned);
    setCheck(null);
  };

  const verify = async () => {
    const format = validateUsernameFormat(username);
    const verdict = format.valid ? await validateUsernameWithApi(username) : format;
    if (latest.current === username) setCheck(verdict);
    return verdict;
  };

  const generate = async () => {
    const verdict = check?.state === 'ok' ? check : await verify();
    if (!verdict.valid) {
      field.current?.focus();
      return;
    }

    if (options.backgroundKind === 'customUrl') {
      const image = await validateImageUrl(options.customBackgroundImageUrl);
      if (!image.valid) {
        setFailure({ error: new Error(image.message) });
        return;
      }
    }

    // The username was edited during the checks: they were about the previous one
    if (latest.current !== username) return;

    setPhase('drawing');
    let request;
    try {
      request = await standardRequest(username, options);
    } catch (error) {
      console.error('Error preparing the background:', error);
      setFailure({ error: new Error('Failed to process image. Please try again.') });
      return;
    }

    try {
      const { imageUrl, warnings, infoMessages } = await requestBanner(request);
      setResult({ imageUrl, warnings: warnings ?? [], maintenance: infoMessages ?? [], request, options });
      setGenerated((n) => n + 1);
    } catch (error) {
      console.error('Error generating image:', error);
      setFailure({ error, options: request });
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (phase !== 'idle') return;
    setCustomizing(false);
    setResult(null);
    setFailure(null);
    setPhase('checking');
    try {
      await generate();
    } finally {
      setPhase('idle');
    }
  };

  const busy = phase !== 'idle';
  const [border, icon] = FIELD[check?.state] ?? [];

  return (
    <>
      <CountLine
        table='banners'
        initial={count}
        words='banners generated, and counting'
        refresh={generated}
        className='mt-6 justify-center'
      />
      <form id='banner-form' onSubmit={submit} noValidate className='mx-auto mt-3 max-w-xl'>
        <div className='flex flex-col gap-2 sm:flex-row'>
          <div className='relative min-w-0 flex-1'>
            {/* A textarea: phones can paste several lines (title and link) without a paste event, and an input
                would glue them together */}
            <textarea
              ref={field}
              rows={1}
              wrap='off'
              name='trailhead-username'
              aria-label='Trailhead username or profile URL'
              placeholder='Trailhead username or profile URL'
              value={username}
              onChange={(e) => updateUsername(e.target.value)}
              onPaste={(e) => {
                const pasted = pastedProfileText(e.clipboardData);
                if (!pasted) return;
                e.preventDefault();
                updateUsername(pasted);
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return;
                e.preventDefault();
                e.currentTarget.form.requestSubmit();
              }}
              onBlur={() => username && !check && !busy && verify()}
              aria-invalid={check?.state === 'invalid' || undefined}
              aria-describedby='username-status'
              autoCapitalize='none'
              autoComplete='off'
              autoCorrect='off'
              spellCheck={false}
              enterKeyHint='go'
              data-lpignore='true'
              data-form-type='other'
              className={`block h-11 w-full resize-none overflow-hidden rounded-lg border bg-card py-[9px] pr-10 pl-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ${border ?? 'border-input'}`}
            />
            <span aria-hidden='true' className='pointer-events-none absolute top-3.5 right-3 [&_svg]:size-4'>
              {icon}
            </span>
            <p
              id='username-status'
              role='status'
              className='mt-2 text-left text-sm text-muted-foreground empty:hidden max-sm:mb-1'
            >
              {check && check.state !== 'ok' && checkMessage(check, username)}
            </p>
          </div>
          <Button
            type='submit'
            size='lg'
            // Keeps the focus in the field: leaving it adds a line above, which would move the button from under the click
            onMouseDown={(e) => e.preventDefault()}
            aria-disabled={busy}
            className='h-11 px-6 text-base font-semibold aria-disabled:cursor-default'
          >
            <BusyLabel busy={busy}>Generate banner</BusyLabel>
          </Button>
        </div>
      </form>

      <Customize
        open={customizing}
        onOpenChange={setCustomizing}
        tabs={TABS}
        bodyProps={{ options, set }}
        onReset={() => set(DEFAULTS)}
        action={
          <Button type='submit' form='banner-form' size='lg' className='h-11 px-5 text-base font-semibold sm:hidden'>
            Generate banner
          </Button>
        }
      />

      <p role='status' className='sr-only'>
        {phase === 'drawing' ? 'Generating your banner' : result ? 'Your banner is ready' : ''}
      </p>
      <div ref={outcome} className='scroll-mt-20'>
        {phase === 'drawing' && <BannerPlaceholder size={SIZE} line={<TimedLines lines={LOADING_LINES} />} />}
        {failure && <GenerationError {...failure} />}
        {result && (
          <BannerResult
            src={result.imageUrl}
            size={SIZE}
            preview={preview}
            fileName={`trailhead-banner-${result.request.username}.png`}
            title='Your LinkedIn banner'
            steps={
              <>
                <div className='sm:hidden'>
                  <LinkedInAppSteps />
                </div>
                <div className='max-sm:hidden'>
                  <LinkedInComputerSteps />
                </div>
              </>
            }
          >
            {result.warnings.length > 0 && (
              <Disclosure
                tone='warning'
                title={`Generated with ${result.warnings.length} warning${result.warnings.length > 1 ? 's' : ''}`}
              >
                <ul className='list-disc space-y-1 pl-5'>
                  {result.warnings.map((warning, i) => (
                    <li key={i}>{warning}</li>
                  ))}
                </ul>
                <IssueLink warnings={result.warnings} options={result.request} />
              </Disclosure>
            )}
            {result.maintenance.map(({ items }, i) => (
              <Notice
                key={i}
                tone='info'
                title={`${items.length} certification${items.length > 1 ? 's need' : ' needs'} maintenance soon`}
              >
                <ul className='space-y-0.5'>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Notice>
            ))}
          </BannerResult>
        )}
      </div>
    </>
  );
}
