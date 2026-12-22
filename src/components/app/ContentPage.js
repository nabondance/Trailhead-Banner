import { SideDots } from './Dots';

// Page title and frame of the content pages (How-To, Legal, Releases, Sponsors, Gallery). `children` of
// PageHeader is for a line that carries a fact ("Last updated ..."), never an intro sentence
export function PageHeader({ title, children }) {
  return (
    <header className='max-w-3xl'>
      <h1 className='font-brand text-4xl sm:text-5xl'>{title}</h1>
      {children}
    </header>
  );
}

export default function ContentPage({ children }) {
  return (
    <>
      <SideDots content={1024} />
      <main className='mx-auto w-full max-w-5xl px-4 pt-8 sm:pt-16'>{children}</main>
    </>
  );
}
