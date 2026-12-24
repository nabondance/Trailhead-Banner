import Image from 'next/image';
import { Snowflake } from 'lucide-react';

/** Eyebrow, title and line on the left, a still globe with its caption on the right. */
export default function RewindIntro({ eyebrow, title, text, caption, tilted = false, children }) {
  return (
    <div className='grid grid-cols-[minmax(0,1fr)] items-center gap-12 md:grid-cols-[minmax(0,1fr)_min(420px,42%)]'>
      <div>
        <p className='flex items-center gap-2 text-sm font-medium text-rewind'>
          <Snowflake className='size-4' /> {eyebrow}
        </p>
        <h1 className='mt-3 font-brand text-4xl sm:text-5xl'>{title}</h1>
        <p className='mt-4 text-lg text-pretty text-muted-foreground'>{text}</p>
        {children}
      </div>
      <figure className={`relative mx-auto w-full max-w-[420px] ${tilted ? '-rotate-2' : 'opacity-80 grayscale-30'}`}>
        <Image
          src='/assets/rewind-globe-example.webp'
          alt='A snow globe with certifications, stamps and a rank badge in the snow, a username engraved on its wooden base'
          width={560}
          height={700}
          preload
          fetchPriority='high'
          className='w-full rounded-2xl shadow-2xl shadow-black/40'
        />
        <figcaption className='absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-card px-3 py-1 text-xs whitespace-nowrap text-muted-foreground shadow'>
          {caption}
        </figcaption>
      </figure>
    </div>
  );
}
