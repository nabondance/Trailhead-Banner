import Image from 'next/image';

// Inverted corner so the tab looks cut out of the card
const notch =
  'pointer-events-none absolute size-4 bg-[radial-gradient(circle_at_100%_100%,transparent_15.5px,var(--background)_16px)]';

/**
 * The sponsor image fills the card; "Powered by" is a tab in the page background color.
 * `aboveFold`: the card is the page's LCP element, so load it eagerly at high priority.
 */
export default function PoweredByCard({ sponsor, aboveFold = false, className = '' }) {
  return (
    <a
      href={sponsor.url}
      target='_blank'
      rel='noopener noreferrer'
      className={`relative block aspect-[3/1] overflow-hidden rounded-2xl rounded-tl-none bg-white outline-none hover:ring-2 hover:ring-primary focus-visible:ring-2 focus-visible:ring-ring sm:aspect-[4/1] ${className}`}
    >
      <Image
        src={sponsor.image}
        alt={sponsor.name}
        fill
        className='object-cover'
        unoptimized
        loading={aboveFold ? 'eager' : undefined}
        fetchPriority={aboveFold ? 'high' : undefined}
      />
      <span className='absolute -top-px -left-px rounded-br-2xl bg-background pt-[7px] pr-4 pb-1.5 pl-[5px] text-[11px] font-medium tracking-widest text-muted-foreground uppercase'>
        Powered by
        <span className={`${notch} top-0 -right-4`} />
        <span className={`${notch} -bottom-4 left-0`} />
      </span>
    </a>
  );
}
