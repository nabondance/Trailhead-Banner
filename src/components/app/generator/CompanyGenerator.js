'use client';

import { useEffect, useRef, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BANNER_SIZES } from '@/banner/bannerSizes';
import { DEFAULT_PROCEDURAL_STYLE } from '@/banner/procedural/styles';
import { LinkedInCompanySteps } from '@/components/app/LinkedInSteps';
import { forgetRevealed } from '@/components/BannerReveal';
import COUNTERS from '@/data/counters.json';
import { missingBackground, NO_CROP, optionsForApi } from '@/utils/backgroundUtils';
import { DEFAULT_SETUP } from '@/utils/bannerSetup';
import {
  downloadTeamCsv,
  fetchUsersInChunks,
  MAX_LOGO_UPLOAD_BYTES,
  readLogo,
  UserFacingError,
} from '@/utils/companyBannerClient';
import { MAX_COMPANY_USERS, splitUsernames } from '@/utils/companyLimits';
import { validateImageFile } from '@/utils/imageValidation';
import BackgroundTab from './BackgroundTab';
import BannerWorkspace from './BannerWorkspace';
import CountLine from './CountLine';
import CustomizeToggle from './CustomizeToggle';
import { ItemPicker, LINK, Seg, SwitchRow, UploadZone } from './controls';
import { BannerPlaceholder, Disclosure, GenerationError } from './feedback';
import { AgentblazerMode, CertificationsTab, SuperbadgesTab } from './tabs';
import TeamInput from './TeamInput';
import { sameOptions } from './useLivePreview';
import useOptions from './useOptions';
import useTeam, { usernamesOf } from './useTeam';

const SIZE = BANNER_SIZES.company;
const COMPANY_COUNTERS = COUNTERS.filter((c) => c.allowedIn?.includes('company'));

const DEFAULTS = {
  backgroundKind: 'library',
  backgroundLibraryUrl: DEFAULT_SETUP.backgroundLibraryUrl,
  backgroundImageUrl: '',
  customBackgroundImageUrl: '',
  backgroundColor: '#5badd6',
  proceduralStyle: DEFAULT_PROCEDURAL_STYLE,
  crop: NO_CROP,
  companyLogoKind: 'none',
  companyLogoUrl: '',
  // Superbadges and certifications are already shown as graphics: the team size adds information
  selectedCounters: ['people', 'certification'].map((id) => COMPANY_COUNTERS.find((c) => c.id === id)),
  badgeLabelColor: '#555555',
  displayAgentblazerIcons: true,
  agentblazerRankDisplay: 'current',
  displaySfdxHardisBadges: true,
  displaySalesforceCertifications: true,
  displayAccreditedProfessionalCertifications: true,
  includeExpiredCertifications: true,
  certificationSort: 'count',
  certificationSortOrder: 'descendant',
  certificationAlignment: 'center',
  certificationsClearOfPhoto: false,
  displayLastXCertifications: false,
  lastXCertifications: '',
  displaySuperbadges: true,
  // Unique + top 12 keeps the row readable for big teams and avoids loading
  // every team member's superbadge images
  displayLastXSuperbadges: true,
  lastXSuperbadges: '12',
  superbadgeDeduplicate: true,
  superbadgeShowCount: true,
  superbadgeAlignment: 'left',
  generateCsv: false,
};

const SORTS = [
  { value: 'count', label: 'Teammates' },
  { value: 'first-won', label: 'First time won' },
  { value: 'category', label: 'Category' },
  { value: 'product', label: 'Product' },
  { value: 'difficulty', label: 'Difficulty' },
];

const LOGO_KINDS = [
  { value: 'none', label: 'No logo' },
  { value: 'upload', label: 'Upload' },
  { value: 'url', label: 'URL' },
];

function LogoTab({ options, set }) {
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const read = async (file) => {
    const { valid, message } = validateImageFile(file);
    setError(valid ? '' : message);
    if (!valid) return;
    try {
      const companyLogoUrl = await readLogo(file);
      // Measured like the server does (decodeImageDataUrl)
      if ((companyLogoUrl.length - companyLogoUrl.indexOf(',') - 1) * 0.75 > MAX_LOGO_UPLOAD_BYTES) {
        setError('This logo is too large (2 MB at most). Try a PNG.');
        return;
      }
      setFileName(file.name);
      set({ companyLogoUrl });
    } catch (error) {
      console.error('Error reading the logo:', error);
      setError('This file could not be read. Please choose it again.');
    }
  };
  return (
    <div className='space-y-4'>
      <Seg
        label='Company logo'
        value={options.companyLogoKind}
        onChange={(v) => set({ companyLogoKind: v, companyLogoUrl: '' })}
        options={LOGO_KINDS}
      />
      {options.companyLogoKind === 'upload' && (
        <UploadZone
          title='Choose your company logo'
          hint='A PNG or SVG with a transparent background works best'
          chosen={Boolean(options.companyLogoUrl)}
          fileName={fileName}
          onFile={read}
        />
      )}
      {options.companyLogoKind === 'url' && (
        <Input
          type='url'
          aria-label='Company logo URL'
          value={options.companyLogoUrl}
          onChange={(e) => set({ companyLogoUrl: e.target.value })}
          placeholder='https://example.com/logo.png'
          autoComplete='off'
          data-form-type='other'
          className='h-9 bg-card max-sm:h-11'
        />
      )}
      {error && (
        <p role='alert' className='text-sm text-destructive'>
          {error}
        </p>
      )}
      {options.companyLogoUrl && options.companyLogoKind !== 'none' && (
        // eslint-disable-next-line @next/next/no-img-element -- data URL or any host
        <img
          key={options.companyLogoUrl}
          src={options.companyLogoUrl}
          alt='Your company logo'
          onError={(e) => (e.currentTarget.hidden = true)}
          className='h-16 max-w-full rounded-md border bg-muted object-contain p-2'
        />
      )}
    </div>
  );
}

const TABS = [
  {
    id: 'background',
    title: 'Background',
    Body: (props) => (
      <BackgroundTab
        {...props}
        size={SIZE}
        owner="Generated from your team's usernames and Trailhead data: the same team always gets the same background."
      />
    ),
  },
  { id: 'logo', title: 'Company logo', Body: LogoTab },
  {
    id: 'counters',
    title: 'Counters',
    Body: ({ options, set }) => (
      <ItemPicker
        selected={options.selectedCounters}
        onChange={(v) => set({ selectedCounters: v })}
        config={COMPANY_COUNTERS}
        max={SIZE.maxCounters}
        plural='counters'
      />
    ),
  },
  {
    id: 'rank',
    title: 'Rank',
    Body: ({ options, set }) => (
      <div className='space-y-1'>
        <SwitchRow
          label='Agentblazer icons'
          info='Innovator, Champion and Legend icons, with the number of teammates at each level'
          checked={options.displayAgentblazerIcons}
          onChange={(v) => set({ displayAgentblazerIcons: v })}
        />
        {options.displayAgentblazerIcons && (
          <AgentblazerMode
            options={options}
            set={set}
            info='Current: the active rank for this year. All-time high: the highest level across all years'
          />
        )}
        <SwitchRow
          label='sfdx-hardis training badges'
          info='The verified sfdx-hardis by Cloudity training levels, with the number of teammates at each level'
          checked={options.displaySfdxHardisBadges}
          onChange={(v) => set({ displaySfdxHardisBadges: v })}
        />
      </div>
    ),
  },
  {
    id: 'superbadges',
    title: 'Superbadges',
    Body: ({ options, set }) => (
      <SuperbadgesTab options={options} set={set}>
        <SwitchRow
          sub
          label='Each superbadge once'
          info='A superbadge appears once even if several teammates earned it'
          checked={options.superbadgeDeduplicate}
          onChange={(v) => set({ superbadgeDeduplicate: v })}
        />
        {options.superbadgeDeduplicate && (
          <SwitchRow
            sub
            label='Show how many earned it'
            info='Adds ×N on each superbadge'
            checked={options.superbadgeShowCount}
            onChange={(v) => set({ superbadgeShowCount: v })}
          />
        )}
      </SuperbadgesTab>
    ),
  },
  {
    id: 'certifications',
    title: 'Certifications',
    Body: (props) => (
      <CertificationsTab
        {...props}
        sorts={SORTS}
        expiredInfo='Counts certifications even after their expiry date. Expired ones appear in grayscale'
        photo='the page logo'
      />
    ),
  },
  {
    id: 'export',
    title: 'Export',
    Body: ({ options, set }) => (
      <SwitchRow
        label='Also export team data (CSV)'
        info='A zip with up to 3 spreadsheets: a skills matrix per teammate (with totals and coverage), certifications per product, and upcoming certification maintenance'
        checked={options.generateCsv}
        onChange={(v) => set({ generateCsv: v })}
      />
    ),
  },
];

const FAILURES = {
  private: 'profile is private',
  not_found: 'username not found, check the spelling',
  timeout: 'Trailhead took too long to answer, try again later',
  rate_limited: 'Trailhead is busy, try again in a minute',
};

function LeftOut({ users }) {
  return (
    <ul className='space-y-1.5'>
      {users.map(({ username, status }) => (
        <li key={username}>
          <span className='font-medium break-all text-foreground'>{username}</span>:{' '}
          {FAILURES[status] ?? 'something went wrong, try again later'}
          {status === 'private' && (
            <>
              .{' '}
              <a href='/how-to#make-profile-public' className={LINK}>
                How to make it public
              </a>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

export default function CompanyGenerator({ count }) {
  const { team, add, remove, settle } = useTeam();
  const [draft, setDraft] = useState('');
  const [options, set] = useOptions(DEFAULTS);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(null); // { phase: 'fetch' | 'retry' | 'render', done, total }
  const [listError, setListError] = useState('');
  const [result, setResult] = useState(null);
  const [failure, setFailure] = useState(null); // { error, options, failedUsers }
  const [csvError, setCsvError] = useState('');
  const [generated, setGenerated] = useState(0);
  const form = useRef(null);
  const run = useRef(null); // AbortController of the generation in progress
  const busy = progress !== null;
  // The banner on screen is still the one of this team and these options
  const upToDate =
    result !== null &&
    draft.trim() === '' &&
    result.team === usernamesOf(team).join() &&
    sameOptions(options, result.options);

  // Leaving the page stops the fetch loop and the render call
  useEffect(() => () => run.current?.abort(), []);

  const generate = async (usernames, options, signal) => {
    if (missingBackground(options)) throw new UserFacingError('Add a background image first.');
    let request;
    try {
      request = await optionsForApi(options, SIZE);
    } catch (error) {
      console.error('Error preparing the background:', error);
      throw new UserFacingError('Failed to process image. Please try again.');
    }

    // Only the fields that decide which queries each user needs, not the
    // full options (backgroundImageUrl can be a large base64 payload)
    const { generateCsv, counterOrder, displaySfdxHardisBadges } = request;
    const startedAt = Date.now();
    const { tokens, failed, resolvedCount } = await fetchUsersInChunks(
      usernames,
      (done, isRetrying) => setProgress({ phase: isRetrying ? 'retry' : 'fetch', done, total: usernames.length }),
      { generateCsv, counterOrder, displaySfdxHardisBadges },
      signal
    );
    const clientFetchMs = Date.now() - startedAt;
    if (resolvedCount === 0 && tokens.length === 0) {
      setFailure({
        error: new Error('Could not reach Trailhead. Please try again in a moment.'),
        failedUsers: failed,
      });
      return;
    }

    setProgress({ phase: 'render' });
    const response = await fetch('/api/banner/company', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chunkTokens: tokens, failedUsers: failed, clientFetchMs, options: request }),
      signal,
    });
    // Platform errors (413 body too large, 504 timeout) are not JSON
    const data = await response.json().catch(() => null);
    if (data?.failedUsers) settle(usernames, data.failedUsers);
    if (!response.ok || !data) {
      // handleBannerError puts a short label in `error` and the sentence for the user in `message`
      const message = data
        ? data.message || data.error || 'Failed to generate company banner.'
        : `The server could not generate the banner (HTTP ${response.status}). Please try again.`;
      setFailure({
        error: new Error(message),
        failedUsers: data?.failedUsers,
        // A refused request (no public profile, too many tries) is not a bug to report
        options: response.status >= 500 ? request : undefined,
      });
      return;
    }
    setResult({ ...data, team: usernames.join(), options });
    setGenerated((n) => n + 1);
  };

  // `changes`: options just changed, which the form doesn't hold yet
  const start = async (changes) => {
    if (busy) return;
    const usernames = add(splitUsernames(draft));
    setDraft('');
    setFailure(null);
    setCsvError('');
    setListError('');
    if (usernames.length === 0) {
      setListError('Add at least one teammate.');
      form.current.querySelector('textarea').focus();
      return;
    }
    if (usernames.length > MAX_COMPANY_USERS) {
      setListError(`A banner holds up to ${MAX_COMPANY_USERS} teammates, and this list has ${usernames.length}.`);
      return;
    }

    setOpen(false);
    setProgress({ phase: 'fetch', done: 0, total: usernames.length });
    run.current = new AbortController();
    const { signal } = run.current;
    try {
      forgetRevealed();
      await generate(usernames, { ...options, ...changes }, signal);
    } catch (error) {
      if (signal.aborted) return;
      console.error('Error generating the company banner:', error);
      setFailure({
        error: error instanceof UserFacingError ? error : new Error('An unexpected error occurred. Please try again.'),
      });
    } finally {
      setProgress(null);
    }
  };

  const exportCsv = () => {
    setCsvError('');
    try {
      downloadTeamCsv(result);
    } catch (error) {
      console.error('Failed to build CSV zip:', error);
      setCsvError('Failed to prepare the CSV download. Please try again.');
    }
  };

  const line =
    progress?.phase === 'render'
      ? "Drawing your team's banner…"
      : `${progress?.phase === 'retry' ? 'Trailhead is busy, trying again…' : 'Fetching your teammates…'} ${progress?.done} of ${progress?.total}`;

  // The workspace is there, with its own Generate button when it has a banner
  const started = busy || Boolean(result || failure);

  return (
    <>
      <CountLine
        table='company_banners'
        initial={count}
        words='company banners generated, and counting'
        refresh={generated}
        className='mt-6 justify-center'
      />
      <form
        ref={form}
        onSubmit={(event) => {
          event.preventDefault();
          start();
        }}
        noValidate
        className='mx-auto mt-3 max-w-xl space-y-3'
      >
        <TeamInput
          team={team}
          draft={draft}
          onDraftChange={(text) => {
            setDraft(text);
            setListError('');
          }}
          onAdd={add}
          onRemove={remove}
        />
        <p role='alert' className='text-sm text-destructive empty:hidden'>
          {listError}
        </p>
        {!result && !busy && (
          <Button
            type='submit'
            size='lg'
            // Keeps the focus in the field: leaving it adds a line above, which would move the button from under the click
            onMouseDown={(e) => e.preventDefault()}
            className='h-11 w-full px-8 text-base font-semibold sm:w-auto'
          >
            Generate banner
          </Button>
        )}
      </form>

      {!started && <CustomizeToggle open={open} onOpenChange={setOpen} />}

      <p role='status' className='sr-only'>
        {busy ? 'Generating your banner' : result ? 'Your banner is ready' : ''}
      </p>
      <div className='mt-4'>
        {(open || started) && (
          <BannerWorkspace
            banner={
              (busy || result) && {
                src: busy ? null : result.imageUrl,
                generated: !busy && upToDate,
                tag: upToDate ? '' : 'Before your changes',
                coveredOn: upToDate && !options.certificationsClearOfPhoto ? result.certificationsCoveredOn : [],
                placeholder: busy && (
                  <BannerPlaceholder
                    size={SIZE}
                    line={line}
                    progress={progress.phase === 'render' ? 1 : progress.done / progress.total}
                  />
                ),
              }
            }
            size={SIZE}
            title="Your team's LinkedIn banner"
            fileName={`company-banner-${result?.teamHash}.png`}
            busy={busy}
            drawing={busy}
            onGenerate={start}
            onClear={(changes) => {
              set(changes);
              start(changes);
            }}
            steps={result && <LinkedInCompanySteps />}
            actions={
              result?.csvData && (
                <Button variant='outline' size='lg' onClick={exportCsv} className='h-11 px-4'>
                  <FileSpreadsheet /> Team data (CSV)
                </Button>
              )
            }
            tabs={TABS}
            bodyProps={{ options, set }}
            logo={result?.options.companyLogoUrl ?? ''}
            onReset={() => set(DEFAULTS)}
            open={open}
            onOpenChange={setOpen}
            foldable={started}
            notes={
              result &&
              !busy && (
                <>
                  {result.failedUsers?.length > 0 && (
                    <Disclosure
                      tone='warning'
                      title={`${plural(result.failedUsers.length, 'teammate')} ${result.failedUsers.length > 1 ? 'are' : 'is'} not on the banner`}
                    >
                      <LeftOut users={result.failedUsers} />
                    </Disclosure>
                  )}
                  {result.warnings?.length > 0 && (
                    <Disclosure tone='warning' title={`Generated with ${plural(result.warnings.length, 'warning')}`}>
                      <ul className='list-disc space-y-1 pl-5'>
                        {result.warnings.map((warning, i) => (
                          <li key={i}>{warning}</li>
                        ))}
                      </ul>
                    </Disclosure>
                  )}
                  {result.maintenanceInfo && (
                    <Disclosure tone='info' title={result.maintenanceInfo.header}>
                      <ul className='space-y-3'>
                        {result.maintenanceInfo.people.map(({ username, certs }) => (
                          <li key={username}>
                            <span className='font-medium text-foreground'>{username}</span>
                            <ul>
                              {certs.map(({ title, dueDate }) => (
                                <li key={title}>
                                  {title} by {dueDate}
                                </li>
                              ))}
                            </ul>
                          </li>
                        ))}
                      </ul>
                    </Disclosure>
                  )}
                </>
              )
            }
          >
            {failure && (
              <GenerationError error={failure.error} options={failure.options}>
                {failure.failedUsers?.length > 0 && <LeftOut users={failure.failedUsers} />}
              </GenerationError>
            )}
            {csvError && (
              <p role='alert' className='text-left text-sm text-destructive'>
                {csvError}
              </p>
            )}
          </BannerWorkspace>
        )}
      </div>
    </>
  );
}
