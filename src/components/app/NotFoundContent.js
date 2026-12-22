import { DotButton, DotNumber } from './NotFoundDots';

/** The 404's content, between the header and the footer. The page around it draws PageDots. */
export default function NotFoundContent() {
  return (
    <main className='flex min-h-[calc(100svh-4rem)] flex-1 flex-col items-center justify-center overflow-x-clip px-4 py-12'>
      <div data-dots-calm className='flex flex-col items-center'>
        <DotNumber />
        <h1 data-dots-avoid className='mt-4 font-brand text-3xl sm:text-4xl'>
          Page not found
        </h1>
        <div className='mt-10'>
          <DotButton href='/'>Make a banner</DotButton>
        </div>
      </div>
    </main>
  );
}
