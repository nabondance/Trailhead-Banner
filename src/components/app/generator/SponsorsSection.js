import Image from 'next/image';
import { Heart } from 'lucide-react';
import PoweredByCard from '@/components/app/PoweredByCard';
import sponsors from '@/data/sponsors.json';

const PILL =
  'flex items-center gap-2 rounded-full border py-1 pr-3 text-sm outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-ring max-sm:min-h-11 max-sm:pr-4';

export default function SponsorsSection() {
  return (
    <section className='mx-auto mt-20 w-full max-w-3xl px-4 text-center'>
      <h2 className='text-xl font-semibold'>Sponsors</h2>
      {sponsors
        .filter((s) => s.tier === 'powered_by')
        .map((s) => (
          <PoweredByCard key={s.name} sponsor={s} className='mt-6 text-left' />
        ))}
      <div className='mt-6 flex flex-wrap justify-center gap-2'>
        {['hall_of_fame', 'sponsor', 'supporter']
          .flatMap((tier) => sponsors.filter((s) => s.tier === tier && s.url && s.image))
          .map((s) => (
            <a
              key={s.url}
              href={s.url}
              target='_blank'
              rel='noopener noreferrer'
              className={`${PILL} bg-card pl-1 max-sm:pl-2.5`}
            >
              <Image src={s.image} alt='' width={24} height={24} className='rounded-full' unoptimized />
              {s.name ?? `@${s.username}`}
            </a>
          ))}
        <a
          href='https://github.com/sponsors/nabondance'
          target='_blank'
          rel='noopener noreferrer'
          className={`${PILL} border-dashed border-input pl-3 text-muted-foreground hover:text-foreground`}
        >
          <Heart className='size-3.5' /> Your name here
        </a>
      </div>
    </section>
  );
}
