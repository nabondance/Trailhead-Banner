import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PrintButton from '@/components/app/PrintButton';

const title = 'Trailhead Banner - QR Code';
const description = 'Scan this QR code to access the Trailhead Banner generator';
const url = 'https://thb.nabondance.me/qrcode';

export const metadata = {
  title,
  description,
  alternates: { canonical: url },
  robots: { index: false, follow: true },
  openGraph: {
    title,
    description,
    url,
    siteName: 'Trailhead Banner',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Trailhead Banner' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

const FILES = [
  ['SVG', '/assets/logos/thb-qr-code.svg'],
  ['PNG', '/assets/logos/thb-qr-code.png'],
];

// Event mode, outside (shell): shown on a booth screen or printed. Everything around the QR is sized in svh too,
// so the page fits on one screen. `print-sheet` turns the paper white (app.css)
export default function QRCodePage() {
  return (
    <div className='print-sheet relative flex min-h-svh flex-col print:min-h-0 print:text-black'>
      <Link
        href='/'
        className='flex min-h-11 w-fit items-center gap-1.5 rounded-lg px-4 text-sm outline-none hover:underline hover:decoration-primary hover:underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset lg:absolute lg:top-2 lg:left-2 print:hidden'
      >
        <ArrowLeft className='size-4' /> Trailhead Banner
      </Link>
      <main className='flex flex-1 flex-col items-center justify-center px-3 pb-3 text-center lg:py-3 print:p-0'>
        <div className='rounded-3xl border bg-card px-[min(2rem,4vw)] py-[2.2svh] shadow-sm print:border-0 print:bg-white print:p-0 print:shadow-none'>
          <Image
            src='/assets/logos/trailhead-banner-logo.svg'
            alt=''
            width={56}
            height={56}
            priority
            className='mx-auto size-[clamp(2.25rem,6svh,4rem)] drop-shadow-[0_0_8px_var(--logo)] print:size-16 print:drop-shadow-none'
          />
          <h1 className='mt-1 font-brand text-[clamp(1.5rem,3.6svh,2.5rem)] leading-tight print:text-4xl'>
            Trailhead Banner
          </h1>
          <p className='text-[clamp(0.9375rem,2.3svh,1.5rem)] leading-normal text-muted-foreground print:text-xl print:text-black'>
            Scan to make your LinkedIn banner
          </p>
          <div className='mx-auto mt-[1.4svh] w-fit rounded-2xl bg-white p-2 print:mt-2 print:p-0'>
            <Image
              src='/assets/logos/thb-qr-code.svg'
              alt='QR code to thb.nabondance.me'
              width={640}
              height={640}
              priority
              className='size-[max(12rem,min(58svh,100svh-17.75rem,80vw,640px))] print:size-[12cm]'
            />
          </div>
          <p className='mt-[1svh] font-mono text-[clamp(0.9375rem,2.3svh,1.5rem)] leading-normal print:mt-2 print:text-xl'>
            thb.nabondance.me
          </p>
        </div>
        <div className='mt-3 flex justify-center gap-2 print:hidden'>
          {FILES.map(([label, href]) => (
            <Button
              key={label}
              variant='outline'
              nativeButton={false}
              render={<a href={href} download />}
              className='max-sm:h-11 max-sm:px-4'
            >
              <Download /> <span className='sr-only'>Download</span> {label}
            </Button>
          ))}
          <PrintButton className='max-sm:h-11 max-sm:px-4' />
        </div>
      </main>
    </div>
  );
}
