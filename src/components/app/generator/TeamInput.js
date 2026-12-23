'use client';

import { useState } from 'react';
import { Check, CircleAlert, Lock, X } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { parseUsernames } from '@/utils/companyBannerClient';
import { pastedProfileText } from '@/utils/usernameValidation';
import { LINK } from './controls';

const FOLD_AT = 8;

const STATES = {
  ok: { label: 'found', box: 'border-border bg-card', icon: <Check className='text-success' /> },
  private: { label: 'private', box: 'border-warning/60 bg-warning/10', icon: <Lock className='text-warning' /> },
  invalid: {
    label: 'not found',
    box: 'border-destructive/60 bg-destructive/10',
    icon: <CircleAlert className='text-destructive' />,
  },
  checking: {
    label: 'checking',
    box: 'border-border bg-card',
    icon: <Spinner role={undefined} aria-label={undefined} className='text-primary' />,
  },
  unchecked: { label: 'checked when you generate', box: 'border-border bg-card' },
};

function Chip({ username, state, folded, onRemove }) {
  const { label, box, icon } = STATES[state];
  return (
    <li
      title={label}
      className={`flex max-w-full min-w-0 items-center gap-1.5 rounded-md border py-1 pr-1 pl-2 text-sm max-sm:h-10 max-sm:py-0 max-sm:pr-0 max-sm:pl-2.5 [&>svg]:size-3.5 [&>svg]:shrink-0 ${box} ${folded ? 'max-sm:hidden' : ''}`}
    >
      {icon}
      <span className='truncate'>{username}</span>
      <span className='sr-only'>, {label}</span>
      <button
        type='button'
        aria-label={`Remove ${username}`}
        onClick={onRemove}
        className='flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-sm:h-full max-sm:w-10'
      >
        <X className='size-3.5' />
      </button>
    </li>
  );
}

/** Teammates as chips. `draft` is the text not added yet: Generate takes it too. */
export default function TeamInput({ team, onAdd, onRemove, draft, onDraftChange }) {
  const [showAll, setShowAll] = useState(false);
  // On phones a long team shows its first members and the ones with a problem
  const folded = team.map(({ state }, i) => !showAll && i >= FOLD_AT && state !== 'private' && state !== 'invalid');
  const hidden = folded.filter(Boolean).length;

  const add = (text) => {
    onAdd(parseUsernames(text));
    onDraftChange('');
  };

  return (
    <>
      <div className='rounded-lg border border-input bg-card p-2 text-left focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:max-h-72 sm:overflow-y-auto'>
        <ul aria-label='Team' className='flex flex-wrap gap-1.5'>
          {team.map(({ username, state }, i) => (
            <Chip
              key={username}
              username={username}
              state={state}
              folded={folded[i]}
              onRemove={() => onRemove(username)}
            />
          ))}
          {hidden > 0 && (
            <li className='sm:hidden'>
              <button
                type='button'
                onClick={() => setShowAll(true)}
                className={`h-10 rounded-md px-2.5 text-sm ${LINK}`}
              >
                Show {hidden} more
              </button>
            </li>
          )}
          <li className='min-w-48 flex-1'>
            {/* A textarea: phones can paste a list without a paste event, and an input would drop its line breaks */}
            <textarea
              rows={1}
              name='trailhead-usernames'
              aria-label='Trailhead usernames'
              aria-describedby='team-status'
              placeholder={team.length > 0 ? 'Add a teammate…' : 'Type or paste Trailhead usernames'}
              value={draft}
              onChange={(e) => (/[\s,;|]/.test(e.target.value) ? add(e.target.value) : onDraftChange(e.target.value))}
              onPaste={(e) => {
                const text = e.clipboardData.getData('text/plain');
                // The Trailhead app shares a title as text and the profile link in another format
                const profile = /https?:/i.test(text) ? null : pastedProfileText(e.clipboardData);
                if (!profile && !/[\s,;|]|https?:/i.test(text.trim())) return;
                e.preventDefault();
                add(`${draft} ${profile ? profile.match(/https?:\/\/[^\s<>"']+/i)[0] : text}`);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (draft) add(draft);
                  else e.currentTarget.form.requestSubmit();
                } else if (e.key === 'Backspace' && !draft && team.length > 0) {
                  onRemove(team.at(-1).username);
                }
              }}
              onBlur={() => draft && add(draft)}
              autoCapitalize='none'
              autoComplete='off'
              autoCorrect='off'
              spellCheck={false}
              enterKeyHint='enter'
              data-lpignore='true'
              data-form-type='other'
              className='block h-[34px] w-full resize-none overflow-hidden bg-transparent px-1 py-[5px] text-base outline-none placeholder:text-muted-foreground max-sm:h-10 max-sm:py-2'
            />
          </li>
        </ul>
      </div>
      <TeamSummary team={team} />
    </>
  );
}

function TeamSummary({ team }) {
  const count = (state) => team.filter((m) => m.state === state).length;
  const leftOut = count('private') + count('invalid');
  return (
    <div id='team-status' className='space-y-1 text-sm text-muted-foreground empty:hidden'>
      {team.length > 0 && (
        <p className='flex flex-wrap justify-center gap-x-4 gap-y-1'>
          <span>
            {team.length} teammate{team.length > 1 ? 's' : ''}
          </span>
          {['ok', 'private', 'invalid', 'unchecked']
            .filter((state) => count(state) > 0)
            .map((state) => (
              <span key={state} className='flex items-center gap-1 text-foreground [&>svg]:size-3.5'>
                {STATES[state].icon} {count(state)} {STATES[state].label}
              </span>
            ))}
        </p>
      )}
      {leftOut > 0 && (
        <p className='text-balance'>
          {leftOut} will be left out of the banner.
          {count('private') > 0 && (
            <>
              {' '}
              <a href='/how-to#make-profile-public' className={LINK}>
                Make a profile public
              </a>
            </>
          )}
        </p>
      )}
    </div>
  );
}
