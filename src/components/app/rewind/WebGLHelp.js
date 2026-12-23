'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

const SETTINGS_URL = 'chrome://settings/system';

/** Shown instead of the form or the globe when the browser has no WebGL 2. */
export default function WebGLHelp({ onRetry }) {
  const [copied, setCopied] = useState(false);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(SETTINGS_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the address is shown as text anyway */
    }
  };

  return (
    <div className='mx-auto max-w-xl rounded-xl border bg-card p-5 text-left text-sm'>
      <h2 className='text-base font-semibold'>Your browser can&apos;t display 3D right now</h2>
      <p className='mt-2 text-muted-foreground'>
        The snow globe needs WebGL, which is turned off, usually because hardware acceleration is disabled in your
        browser settings. It&apos;s a quick fix:
      </p>
      <ol className='mt-3 list-decimal space-y-2 pl-5 marker:text-muted-foreground'>
        <li>
          Open <code className='rounded bg-muted px-1.5 py-0.5'>{SETTINGS_URL}</code> in a new tab{' '}
          <Button
            variant='outline'
            size='sm'
            onClick={copyAddress}
            className='relative ml-1 after:absolute after:-inset-2'
          >
            {copied ? 'Copied' : 'Copy address'}
          </Button>
        </li>
        <li>Turn on &ldquo;Use graphics acceleration when available&rdquo;</li>
        <li>Relaunch the browser and come back</li>
      </ol>
      <Button onClick={onRetry} className='mt-4 max-sm:h-11'>
        Check again
      </Button>
    </div>
  );
}
