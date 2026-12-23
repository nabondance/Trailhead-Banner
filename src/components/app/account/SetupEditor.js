'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import StandardWorkspace from '@/components/app/generator/StandardWorkspace';
import { toForm } from '@/components/app/generator/standardOptions';
import useOptions from '@/components/app/generator/useOptions';
import useStandardBanner from '@/components/app/generator/useStandardBanner';
import { useLiveSession } from '@/components/app/renewSession';

/** "My banner": the generator on the account's profile, open on its saved setup. */
export default function SetupEditor({ username, saved, setup }) {
  const router = useRouter();
  const [options, set] = useOptions(() => toForm(setup));
  const [open, setOpen] = useState(true);
  const maker = useStandardBanner({
    username,
    options,
    live: true,
    savedAtFirst: saved,
    // The generator may be in this tab's cache with the previous setup
    onSaved: () => router.refresh(),
    onDrawing: () => setOpen(false),
  });
  useLiveSession(true);
  return (
    <StandardWorkspace
      maker={maker}
      username={username}
      options={options}
      set={set}
      open={open}
      onOpenChange={setOpen}
      live
      signedIn
    />
  );
}
