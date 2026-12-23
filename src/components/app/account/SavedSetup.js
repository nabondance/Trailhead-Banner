'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { saveSetup } from '@/components/app/savedSetup';
import { describeSetup } from '@/utils/bannerSetup';
import Panel from './Panel';

export default function SavedSetup({ initial }) {
  const router = useRouter();
  const [setup, setSetup] = useState(initial);
  const [cleared, setCleared] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const write = async (next) => {
    setBusy(true);
    const failed = await saveSetup(next);
    setProblem(failed);
    setBusy(false);
    if (failed) return;
    setCleared(next ? null : setup);
    setSetup(next);
    // The generator may be in this tab's cache with the previous setup
    router.refresh();
  };

  return (
    <Panel title='Saved setup'>
      {setup ? (
        <dl className='divide-y border-y text-sm'>
          {describeSetup(setup).map(([label, value]) => (
            <div key={label} className='grid grid-cols-[110px_minmax(0,1fr)] gap-3 py-2.5'>
              <dt className='text-muted-foreground'>{label}</dt>
              <dd className='break-words'>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p role='status' className='text-sm text-muted-foreground'>
          {cleared ? 'Setup cleared.' : 'Make a banner, then choose "Save this setup" below it.'}
        </p>
      )}
      <div className='mt-4 flex flex-wrap items-center gap-3'>
        <Button
          variant='outline'
          nativeButton={false}
          render={<Link href='/' />}
          className='font-semibold max-sm:h-11 max-sm:px-4'
        >
          {setup ? 'Make a banner with it' : 'Make a banner'}
        </Button>
        {(setup || cleared) && (
          <Button
            variant='ghost'
            disabled={busy}
            onClick={() => write(setup ? null : cleared)}
            className='max-sm:h-11 max-sm:px-4'
          >
            {setup ? 'Clear' : 'Undo'}
          </Button>
        )}
      </div>
      <p role='alert' className='mt-3 text-sm text-destructive empty:hidden'>
        {problem}
      </p>
    </Panel>
  );
}
