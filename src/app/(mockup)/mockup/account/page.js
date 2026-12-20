'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Check, LogOut, Star, Trash2 } from 'lucide-react';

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
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useMockAuth } from '@/components/mockup/mock-auth';
import { MONTHLY_BANNERS, backgroundName } from '@/components/mockup/mock-data';

const chartConfig = { banners: { label: 'Banners', color: 'var(--chart-1)' } };

const SAVED_CONFIG = [
  ['Preset', 'Classic'],
  ['Background', 'NYC Dreamforce 1'],
  ['Counters', 'Badges · Superbadges · Certifications · Trails · Points'],
  ['Certifications', 'Newest first · centered'],
];

function Stat({ label, value }) {
  return (
    <div className='rounded-lg border bg-background p-3'>
      <p className='text-xs text-muted-foreground'>{label}</p>
      <p className='mt-1 text-2xl font-semibold tabular-nums'>{value}</p>
    </div>
  );
}

export default function AccountPage() {
  const { user, ready, signOut, favorites, toggleFavorite } = useMockAuth();
  const router = useRouter();
  const [onboarding, setOnboarding] = useState(false);
  const [trailheadUsername, setTrailheadUsername] = useState('nabondance');

  useEffect(() => {
    if (sessionStorage.getItem('thb-mock-onboarding') === '1') {
      sessionStorage.removeItem('thb-mock-onboarding');
      setOnboarding(true);
    }
  }, []);

  if (!ready) return null;

  if (!user) {
    return (
      <div className='mx-auto max-w-md px-4 py-20 text-center'>
        <h1 className='text-2xl font-semibold'>You're signed out</h1>
        <p className='mt-2 text-muted-foreground'>Sign in to see your stats, saved config and favorites.</p>
        <Link href='/mockup/login' className={`${buttonVariants()} mt-6`}>
          Sign in
        </Link>
      </div>
    );
  }

  const leave = () => {
    signOut();
    router.push('/mockup');
  };

  return (
    <div className='mx-auto max-w-5xl px-4 py-8'>
      <h1 className='text-2xl font-bold tracking-tight'>Account</h1>
      <p className='text-sm text-muted-foreground'>Everything Trailhead Banner remembers about you.</p>

      <div className='mt-6 grid gap-4 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <CardTitle>Identity</CardTitle>
            <CardDescription>From your sign-in provider.</CardDescription>
          </CardHeader>
          <CardContent className='flex flex-col gap-4'>
            <div className='flex items-center gap-3'>
              <Avatar size='lg'>
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.initials}</AvatarFallback>
              </Avatar>
              <div>
                <p className='font-medium'>{user.name}</p>
                <p className='text-sm text-muted-foreground'>{user.email}</p>
              </div>
            </div>
            <Separator />
            <div className='flex items-center justify-between text-sm'>
              <span>GitHub</span>
              <Badge variant='secondary'>
                <Check /> Connected
              </Badge>
            </div>
            <div className='flex items-center justify-between text-sm'>
              <span>Google</span>
              <Button variant='outline' size='sm' onClick={() => toast('Google connected')}>
                Connect
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Trailhead username</CardTitle>
            <CardDescription>
              Prefills the generator. Trailhead has no login, so it stays self-declared.
            </CardDescription>
          </CardHeader>
          <CardContent className='flex flex-col gap-3'>
            <div className='flex gap-2'>
              <Input
                value={trailheadUsername}
                onChange={(e) => setTrailheadUsername(e.target.value)}
                aria-label='Trailhead username'
              />
              <Button onClick={() => toast.success('Username updated')}>Save</Button>
            </div>
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <Badge variant='outline'>Unverified</Badge>
              Ranger · 12 certifications · profile is public
            </div>
          </CardContent>
        </Card>

        <Card className='md:col-span-2'>
          <CardHeader>
            <CardTitle>My stats</CardTitle>
            <CardDescription>Banners you generated while signed in.</CardDescription>
          </CardHeader>
          <CardContent className='grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]'>
            <div className='grid grid-cols-3 gap-2 md:grid-cols-1'>
              <Stat label='Banners generated' value='42' />
              <Stat label='Last generation' value='2 days ago' />
              <Stat label='Favorite backgrounds' value={favorites.length} />
            </div>
            <ChartContainer config={chartConfig} className='h-56 w-full'>
              <BarChart data={MONTHLY_BANNERS} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey='month' tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey='banners' fill='var(--color-banners)' radius={6} isAnimationActive={false} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Saved config</CardTitle>
            <CardDescription>Applied automatically when you open the generator.</CardDescription>
          </CardHeader>
          <CardContent className='flex flex-col gap-3'>
            <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm'>
              {SAVED_CONFIG.map(([key, value]) => (
                <div key={key} className='contents'>
                  <dt className='text-muted-foreground'>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className='flex gap-2'>
              <Link href='/mockup' className={buttonVariants({ size: 'sm' })}>
                Open in generator
              </Link>
              <Button variant='ghost' size='sm' onClick={() => toast('Saved config cleared')}>
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Favorite backgrounds</CardTitle>
            <CardDescription>
              <Link href='/mockup/backgrounds' className='underline underline-offset-2'>
                Browse the library
              </Link>{' '}
              to add more.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {favorites.length === 0 ? (
              <p className='text-sm text-muted-foreground'>No favorites yet.</p>
            ) : (
              <div className='grid grid-cols-2 gap-2'>
                {favorites.map((src) => (
                  <button
                    key={src}
                    type='button'
                    onClick={() => toggleFavorite(src)}
                    title='Remove from favorites'
                    className='overflow-hidden rounded-md border outline-none hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50'
                  >
                    <Image src={src} alt={backgroundName(src)} width={396} height={99} className='h-auto w-full' />
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Perks</CardTitle>
            <CardDescription>Thanks for supporting the project.</CardDescription>
          </CardHeader>
          <CardContent className='flex flex-col gap-3 text-sm'>
            <div className='flex items-center gap-2'>
              <Star className='size-4 fill-warning text-warning' />
              <span className='flex-1'>You starred the GitHub repo</span>
              <Badge>Unlocked</Badge>
            </div>
            <ul className='flex flex-col gap-1.5 text-muted-foreground'>
              <li className='flex items-center gap-2'>
                <Check className='size-4 text-success' /> Banner without watermark
              </li>
              <li className='flex items-center gap-2'>
                <Check className='size-4 text-success' /> Extra fresh data (skip the 15-minute cache)
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent className='flex flex-col gap-4'>
            <div className='flex items-center justify-between gap-4'>
              <div>
                <Label htmlFor='emails'>Email notifications</Label>
                <p className='text-xs text-muted-foreground'>Coming soon — new certification alerts.</p>
              </div>
              <Switch id='emails' disabled />
            </div>
            <Separator />
            <div className='flex flex-wrap gap-2'>
              <Button variant='outline' size='sm' onClick={leave}>
                <LogOut /> Sign out
              </Button>
              <AlertDialog>
                <AlertDialogTrigger render={<Button variant='destructive' size='sm' />}>
                  <Trash2 /> Delete account
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Your profile, saved config and favorites are removed permanently. Banners you already downloaded
                      are not affected.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep my account</AlertDialogCancel>
                    <AlertDialogAction variant='destructive' onClick={leave}>
                      Delete account
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={onboarding} onOpenChange={setOnboarding}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Welcome, {user.name.split(' ')[0]}!</DialogTitle>
            <DialogDescription>
              One optional step: tell us your Trailhead username so the generator is ready when you come back.
            </DialogDescription>
          </DialogHeader>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='claim'>Trailhead username</Label>
              <Input id='claim' value={trailheadUsername} onChange={(e) => setTrailheadUsername(e.target.value)} />
              <p className='text-xs text-muted-foreground'>Prefilled from the banner you just generated.</p>
            </div>
            <div className='flex items-start gap-2'>
              <Checkbox id='consent' />
              <Label htmlFor='consent' className='leading-snug font-normal'>
                Email me when a new certification means my banner can be refreshed
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant='ghost' onClick={() => setOnboarding(false)}>
              Skip
            </Button>
            <Button
              onClick={() => {
                setOnboarding(false);
                toast.success('You are all set');
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
