import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getTrailheadSnapshot } from '@/utils/account/accountData';
import Panel from './Panel';

const link = 'font-medium text-foreground underline decoration-primary underline-offset-4';

const PROBLEMS = {
  private: (
    <>
      This Trailhead profile is private, so its data can&apos;t be read.{' '}
      <a href='/how-to#make-profile-public' className={link}>
        Make it public
      </a>
    </>
  ),
  missing: (
    <>
      This Trailhead profile no longer exists. If you changed your username,{' '}
      <a href='/account/trailhead' className={link}>
        add the new one
      </a>
      .
    </>
  ),
  unavailable: 'Trailhead is not answering right now. Try again in a few minutes.',
};

function ProfileLink({ username }) {
  return (
    <a
      href={`https://www.salesforce.com/trailblazer/${username}`}
      target='_blank'
      rel='noopener noreferrer'
      className='relative flex min-w-0 items-center gap-1 text-xs text-muted-foreground after:absolute after:-inset-3.5 hover:text-foreground'
    >
      <span className='truncate'>{username}</span> <ExternalLink className='size-3 shrink-0' />
      <span className='sr-only'>(Trailhead profile, opens in a new tab)</span>
    </a>
  );
}

function Figures({ snapshot }) {
  const { rank, agentblazer, badges, superbadges, certifications, newCertifications } = snapshot;
  return (
    <>
      <div className='flex items-center gap-3'>
        {rank.imageUrl && (
          <Image src={rank.imageUrl} alt='' width={56} height={44} className='h-11 w-14 shrink-0 object-contain' />
        )}
        <div>
          <p className='font-medium'>{rank.title}</p>
          {agentblazer && <p className='text-xs text-muted-foreground'>{agentblazer}</p>}
        </div>
      </div>
      <dl className='mt-4 grid grid-cols-3 gap-2 text-center'>
        {[
          ['Badges', badges],
          ['Superbadges', superbadges],
          ['Certifications', certifications],
        ].map(([label, value]) => (
          <div key={label} className='flex flex-col-reverse rounded-lg bg-muted/60 py-2'>
            <dt className='text-xs text-muted-foreground'>{label}</dt>
            <dd className='text-lg font-semibold tabular-nums'>{value.toLocaleString('en-US')}</dd>
          </div>
        ))}
      </dl>
      {newCertifications.length > 0 && (
        <div className='mt-4 rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm'>
          <p className='flex items-center gap-1.5 font-medium'>
            <Sparkles className='size-4 text-primary' /> New since your last banner
          </p>
          <ul className='mt-1 text-muted-foreground'>
            {newCertifications.map((title) => (
              <li key={title} className='text-pretty'>
                {title}
              </li>
            ))}
          </ul>
          <Button
            nativeButton={false}
            render={<Link href='/' />}
            className='mt-3 font-semibold max-sm:h-11 max-sm:px-4 sm:border-border sm:bg-card sm:text-foreground sm:hover:bg-muted'
          >
            Make a new banner
          </Button>
        </div>
      )}
    </>
  );
}

export function SnapshotSkeleton() {
  return (
    <Panel title='Your Trailhead'>
      <p role='status' className='sr-only'>
        Reading your Trailhead profile
      </p>
      <div aria-hidden className='space-y-4 motion-safe:animate-pulse'>
        <div className='h-9 w-44 rounded-md bg-muted' />
        <div className='h-9 w-32 rounded-md bg-muted' />
        <div className='h-14 rounded-lg bg-muted' />
      </div>
    </Panel>
  );
}

export function ProfileUnavailable() {
  return (
    <Panel title='Your Trailhead'>
      <p className='text-sm text-muted-foreground'>Your account can&apos;t be read right now. Try again later.</p>
    </Panel>
  );
}

export default async function TrailheadSnapshot({ userId, profile }) {
  const snapshot = await getTrailheadSnapshot({ userId, ...profile });
  return (
    <Panel title='Your Trailhead' action={<ProfileLink username={profile.username} />}>
      {snapshot.state === 'ok' ? (
        <Figures snapshot={snapshot} />
      ) : (
        <p className='text-sm text-pretty text-muted-foreground'>{PROBLEMS[snapshot.state]}</p>
      )}
    </Panel>
  );
}
