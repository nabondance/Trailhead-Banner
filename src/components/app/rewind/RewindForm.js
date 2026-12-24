'use client';

import { CircleAlert, Lock, Snowflake } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { extractUsernameFromUrl, pastedProfileText } from '@/utils/usernameValidation';
import BuildError from './BuildError';

const FIELD = {
  private: ['border-warning focus-visible:border-warning', <Lock key='private' className='text-warning' />],
  invalid: ['border-destructive', <CircleAlert key='invalid' className='text-destructive' />],
};

/** Username or profile URL, and the button that builds the globe. `onChange` gets the field's raw text. */
export default function RewindForm({ inputRef, value, onChange, onFocus, onSubmit, error, loading }) {
  const [border = '', icon] = FIELD[error?.state] ?? [];

  // A profile shared from the Trailhead app on a phone (same as the banner form)
  const handlePaste = (event) => {
    const pasted = pastedProfileText(event.clipboardData);
    if (!pasted) return;
    event.preventDefault();
    onChange(extractUsernameFromUrl(pasted));
  };

  return (
    <form onSubmit={onSubmit} className='flex max-w-xl flex-col gap-2 sm:flex-row sm:items-start'>
      <div className='min-w-0 sm:flex-1'>
        <div className='relative'>
          <Input
            ref={inputRef}
            aria-label='Trailhead username or profile URL'
            placeholder='Trailhead username or profile URL'
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onFocus={onFocus}
            onPaste={handlePaste}
            autoCapitalize='none'
            autoComplete='off'
            autoCorrect='off'
            spellCheck={false}
            enterKeyHint='go'
            data-lpignore='true'
            aria-invalid={error?.state === 'invalid' || undefined}
            aria-describedby='rewind-username-status'
            className={`h-11 bg-card pr-9 dark:bg-card ${border}`}
          />
          <span aria-hidden className='absolute top-1/2 right-3 -translate-y-1/2 [&_svg]:size-4'>
            {icon}
          </span>
        </div>
        <p
          id='rewind-username-status'
          role='status'
          className='text-sm wrap-anywhere text-muted-foreground not-empty:mt-2 sm:mt-2 sm:min-h-5'
        >
          {error && <BuildError error={error} />}
        </p>
      </div>
      <Button
        type='submit'
        size='lg'
        disabled={loading}
        className='h-11 px-6 text-base font-semibold disabled:opacity-80'
      >
        {loading ? 'Shoveling snow…' : 'Let it snow'}
        <Snowflake className={loading ? 'animate-spin motion-reduce:animate-none' : ''} />
      </Button>
    </form>
  );
}
