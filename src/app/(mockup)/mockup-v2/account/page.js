'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useMockAuth } from '@/components/mockup/mock-auth';
import { MONTHLY_BANNERS, backgroundName } from '@/components/mockup/mock-data';

const chartConfig = { banners: { label: 'Banners', color: 'var(--chart-1)' } };

// Settings-page row: what it is on the left, the controls on the right
function Row({ title, description, children }) {
  return (
    <section className='grid gap-x-12 gap-y-4 border-t py-8 md:grid-cols-12'>
      <div className='md:col-span-4'>
        <h2 className='font-heading text-[1.3125rem] font-semibold'>{title}</h2>
        {description && <p className='mt-1 text-sm text-muted-foreground'>{description}</p>}
      </div>
      <div className='md:col-span-8'>{children}</div>
    </section>
  );
}

export default function AccountPageV2() {
  const { user, ready, signOut, favorites, toggleFavorite } = useMockAuth();
  const router = useRouter();
  const [trailheadUsername, setTrailheadUsername] = useState('nabondance');

  if (!ready) return null;

  if (!user) {
    return (
      <div className='mx-auto max-w-6xl px-6 py-16'>
        <h1 className='font-heading text-[2.375rem] font-bold'>You are signed out</h1>
        <p className='mt-2 text-muted-foreground'>Sign in to see your saved setup and favourite backgrounds.</p>
        <Link href='/mockup-v2/login' className={`${buttonVariants()} mt-6`}>
          Sign in
        </Link>
      </div>
    );
  }

  const leave = () => {
    signOut();
    router.push('/mockup-v2');
  };

  const total = MONTHLY_BANNERS.reduce((sum, m) => sum + m.banners, 0);

  return (
    <div className='mx-auto max-w-6xl px-6 pb-8'>
      <div className='flex flex-wrap items-center gap-4 py-10'>
        <Avatar size='lg'>
          <AvatarImage src={user.avatar} alt='' />
          <AvatarFallback>{user.initials}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className='font-heading text-[2.375rem] leading-none font-bold'>{user.name}</h1>
          <p className='mt-1 text-muted-foreground'>{user.email} · signed in with GitHub</p>
        </div>
        <Button variant='outline' className='ml-auto' onClick={leave}>
          Sign out
        </Button>
      </div>

      <Row
        title='Trailhead username'
        description='Filled in for you on the banner page. Trailhead has no sign-in we can use, so we take your word for it.'
      >
        <Label htmlFor='th-username' className='sr-only'>
          Trailhead username
        </Label>
        <div className='flex max-w-md gap-2'>
          <Input
            id='th-username'
            value={trailheadUsername}
            onChange={(e) => setTrailheadUsername(e.target.value)}
            className='h-10 bg-card'
          />
          <Button className='h-10' onClick={() => toast('Trailhead username saved')}>
            Save
          </Button>
        </div>
        <p className='mt-2 text-sm text-muted-foreground'>Public profile found: Ranger, 12 certifications.</p>
      </Row>

      <Row title='Banners you made' description='Only banners made while signed in are counted.'>
        <p>
          <span className='font-heading text-[3.125rem] leading-none font-bold tabular-nums'>{total}</span>{' '}
          <span className='text-muted-foreground'>banners since May. The last one was 2 days ago.</span>
        </p>
        <ChartContainer config={chartConfig} className='mt-4 h-40 w-full max-w-xl'>
          <BarChart data={MONTHLY_BANNERS} accessibilityLayer margin={{ left: -24 }}>
            <XAxis dataKey='month' tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} allowDecimals={false} tickCount={4} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey='banners' fill='var(--color-banners)' radius={2} maxBarSize={36} isAnimationActive={false} />
          </BarChart>
        </ChartContainer>
      </Row>

      <Row title='Saved setup' description='Applied when you open the banner page.'>
        <dl className='max-w-xl divide-y border-y'>
          {[
            ['Layout', 'Classic'],
            ['Background', 'Dreamforce 1'],
            ['Counters', 'Badges, Superbadges, Certifications, Trails, Points'],
            ['Certifications', 'Salesforce and Accredited Professional, newest first'],
          ].map(([term, detail]) => (
            <div key={term} className='grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr] sm:gap-6'>
              <dt className='text-muted-foreground'>{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
        <div className='mt-4 flex gap-2'>
          <Link href='/mockup-v2' className={buttonVariants({ variant: 'outline' })}>
            Open the banner page
          </Link>
          <Button variant='ghost' onClick={() => toast('Saved setup removed')}>
            Remove
          </Button>
        </div>
      </Row>

      <Row title='Favourite backgrounds' description={`${favorites.length} saved. Click one to remove it.`}>
        {favorites.length === 0 ? (
          <p className='text-muted-foreground'>None yet. Use the heart in the background library to add some.</p>
        ) : (
          <div className='grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3'>
            {favorites.map((src) => (
              <button
                key={src}
                type='button'
                onClick={() => toggleFavorite(src)}
                aria-label={`Remove ${backgroundName(src)} from favourites`}
                className='rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
              >
                <Image
                  src={src}
                  alt=''
                  width={396}
                  height={99}
                  className='aspect-4/1 w-full rounded-md border object-cover'
                />
                <span className='mt-1 block truncate text-sm text-muted-foreground'>{backgroundName(src)}</span>
              </button>
            ))}
          </div>
        )}
      </Row>

      <Row
        title='GitHub star perks'
        description='A thank-you for starring the repository. Checked through your connected GitHub account.'
      >
        <p>You starred nabondance/Trailhead-Banner, so these are on:</p>
        <ul className='mt-2 list-disc pl-5 text-muted-foreground'>
          <li>Banners without the watermark</li>
          <li>Fresh Trailhead data on every banner, instead of data up to 15 minutes old</li>
        </ul>
      </Row>

      <Row title='Email' description='Not available yet.'>
        <div className='flex items-start gap-3'>
          <Checkbox id='emails' disabled className='mt-0.5' />
          <Label htmlFor='emails' className='text-base font-normal text-muted-foreground'>
            Email me when I earn a new certification, so I can update my banner
          </Label>
        </div>
      </Row>

      <Row
        title='Delete account'
        description='Removes your profile, saved setup and favourites. Banners you downloaded are yours to keep.'
      >
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant='destructive' />}>Delete my account</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription>
                Your profile, saved setup and favourite backgrounds are deleted for good. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my account</AlertDialogCancel>
              <AlertDialogAction variant='destructive' onClick={leave}>
                Delete my account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Row>
    </div>
  );
}
