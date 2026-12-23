import { SideDots } from '@/components/app/Dots';
import { getCurrentProfile } from '@/utils/account/profile';
import { FavoritesProvider } from './FavoritesContext';

/** Frame of the banner generator pages: the tool alone on the first screen, `after` (sponsors) below the fold. */
export default async function GeneratorPage({ title, subtitle, before, after, children }) {
  return (
    <>
      <SideDots content={768} />
      {before}
      <main className='mx-auto min-h-[calc(100svh-9rem)] w-full max-w-3xl px-4 pt-8 text-center sm:pt-20'>
        <h1 className='font-brand text-4xl sm:text-5xl'>{title}</h1>
        <p className='mt-3 text-lg text-balance text-muted-foreground'>{subtitle}</p>
        <FavoritesProvider favorites={(await getCurrentProfile())?.favorites}>{children}</FavoritesProvider>
      </main>
      {after}
    </>
  );
}
