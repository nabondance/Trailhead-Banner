import Image from 'next/image';
import { Heart, Rocket, Server, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import JsonLd from '@/components/JsonLd';
import ContentPage, { PageHeader } from '@/components/app/ContentPage';
import PoweredByCard from '@/components/app/PoweredByCard';
import sponsors from '@/data/sponsors.json';
import { breadcrumbJsonLd } from '@/utils/seoUtils';

export const metadata = {
  title: 'Sponsors – Trailhead Banner',
  description:
    'Trailhead Banner is free and open source. Meet the sponsors and supporters who help keep the project running.',
  alternates: { canonical: 'https://thb.nabondance.me/sponsors' },
  openGraph: {
    title: 'Sponsors – Trailhead Banner',
    description:
      'Trailhead Banner is free and open source. Meet the sponsors and supporters who help keep the project running.',
    url: 'https://thb.nabondance.me/sponsors',
    siteName: 'Trailhead Banner',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Trailhead Banner – LinkedIn Banner for Salesforce Trailblazers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sponsors – Trailhead Banner',
    description:
      'Trailhead Banner is free and open source. Meet the sponsors and supporters who help keep the project running.',
    images: ['/og-image.png'],
  },
};

const SPONSOR_URL = 'https://github.com/sponsors/nabondance';

const COVERS = [
  [Server, 'Hosting and data'],
  [Rocket, 'New features'],
  [Sparkles, 'Free for everyone'],
];

const inTier = (tier) => sponsors.filter((s) => s.tier === tier);

function SponsorCard({ sponsor }) {
  const handle = sponsor.username && `@${sponsor.username}`;
  return (
    <a
      href={sponsor.url}
      target='_blank'
      rel='noopener noreferrer'
      className='flex items-center gap-3 rounded-xl border bg-card p-4 outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-ring'
    >
      <Image src={sponsor.image} alt='' width={44} height={44} className='size-11 shrink-0 rounded-full' unoptimized />
      <span className='min-w-0 wrap-anywhere'>
        <span className='block font-medium'>{sponsor.name ?? handle}</span>
        {sponsor.name && handle && <span className='block text-xs text-muted-foreground'>{handle}</span>}
      </span>
    </a>
  );
}

/** One tier of sponsors; `children` are extra cards after them. Nothing when there is neither */
function Tier({ title, tier, children }) {
  const members = inTier(tier);
  if (!members.length && !children) return null;
  return (
    <section className='mt-12'>
      <h2 className='text-xl font-semibold'>{title}</h2>
      <div className='mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        {members.map((s) => (
          <SponsorCard key={s.username ?? s.name} sponsor={s} />
        ))}
        {children}
      </div>
    </section>
  );
}

export default function SponsorsPage() {
  return (
    <ContentPage>
      <JsonLd data={breadcrumbJsonLd('Sponsors', '/sponsors')} />
      <PageHeader title='Free and open source, thanks to them' />

      {inTier('powered_by').map((s, i) => (
        <PoweredByCard key={s.name} sponsor={s} aboveFold={i === 0} className='mt-8 sm:mt-12' />
      ))}

      <Tier title='Hall of Fame' tier='hall_of_fame' />
      <Tier title='Sponsors' tier='sponsor'>
        <a
          href={SPONSOR_URL}
          target='_blank'
          rel='noopener noreferrer'
          className='flex items-center gap-3 rounded-xl border border-dashed border-input p-4 text-muted-foreground outline-none hover:border-primary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
        >
          <span className='flex size-11 shrink-0 items-center justify-center rounded-full border border-dashed border-input'>
            <Heart className='size-4' />
          </span>
          Your name here
        </a>
      </Tier>
      <Tier title='Supporters' tier='supporter' />

      <section className='mt-16 grid gap-8 rounded-2xl border bg-card p-6 md:p-8 lg:grid-cols-[1fr_auto] lg:items-center'>
        <div>
          <h2 className='font-brand text-2xl'>Love Trailhead Banner? Put your name on it.</h2>
          <ul className='mt-6 grid gap-3 sm:grid-cols-3'>
            {COVERS.map(([Icon, label]) => (
              <li key={label} className='flex items-center gap-2 font-medium'>
                <Icon className='size-5 shrink-0 text-brand' />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <Button
          size='lg'
          className='h-11 px-6 text-base font-semibold sm:justify-self-start'
          nativeButton={false}
          render={<a href={SPONSOR_URL} target='_blank' rel='noopener noreferrer' />}
        >
          <Heart /> Become a sponsor
        </Button>
      </section>
    </ContentPage>
  );
}
