'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import StandardWorkspace from '@/components/app/generator/StandardWorkspace';
import { toForm } from '@/components/app/generator/standardOptions';
import useOptions from '@/components/app/generator/useOptions';
import useStandardBanner from '@/components/app/generator/useStandardBanner';
import { useLiveSession } from '@/components/app/renewSession';
import { KEPT_AFTER_MS } from './OutdatedNotice';

/** "My banner": the generator on the account's profile, open on its saved setup. */
export default function SetupEditor({ username, saved, setup, watermark }) {
  const router = useRouter();
  const [options, set] = useOptions(() => toForm(setup));
  const [open, setOpen] = useState(true);
  const maker = useStandardBanner({
    username,
    options,
    live: true,
    watermark,
    savedAtFirst: saved,
    // The generator may be in this tab's cache with the previous setup
    onSaved: () => router.refresh(),
    onDrawing: () => setOpen(false),
  });
  useLiveSession(true);

  // The account pages already loaded in this tab still hold the previous banner. Refreshed after leaving: a refresh that
  // fails or finds the session ended would close the editor, with a banner and options that are not saved
  const { result } = maker;
  const keptAt = useRef(null);
  useEffect(() => {
    if (result) keptAt.current = Date.now() + KEPT_AFTER_MS;
  }, [result]);
  useEffect(
    () => () => {
      if (keptAt.current) setTimeout(() => router.refresh(), keptAt.current - Date.now());
    },
    [router]
  );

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
      watermark={watermark}
    />
  );
}
